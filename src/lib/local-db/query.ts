import crypto from "node:crypto";
import {
  DbRow,
  LocalDbSchema,
  getLocalDb,
  getPublicPropertiesViewRows,
  persistLocalDb,
} from "./store";

type TableName = keyof LocalDbSchema | "public_properties_view";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRow = Record<string, any>;

export interface QueryError {
  message: string;
}

export interface QueryResult<T = AnyRow[]> {
  data: T;
  error: QueryError | null;
  count?: number | null;
}

interface FilterPredicate {
  (row: DbRow): boolean;
}

interface OrderSpec {
  column: string;
  ascending: boolean;
}

interface ParsedColumn {
  raw: string;
  name: string;
  relation?: {
    target: string;
    inner: boolean;
    fkey?: string;
    subSelect: string;
  };
}

function splitTopLevelCommas(input: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let cur = "";
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth = Math.max(0, depth - 1);
    if (ch === "," && depth === 0) {
      if (cur.trim()) parts.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function parseSelectColumns(selectStr: string): ParsedColumn[] {
  const tokens = splitTopLevelCommas(selectStr || "*");
  return tokens.map((raw) => {
    const parenIdx = raw.indexOf("(");
    if (parenIdx === -1) {
      return { raw, name: raw.trim() };
    }
    const header = raw.slice(0, parenIdx).trim();
    const subSelect = raw.slice(parenIdx + 1, raw.lastIndexOf(")")).trim();
    const [targetPart, modifier] = header.split("!");
    return {
      raw,
      name: targetPart.trim(),
      relation: {
        target: targetPart.trim(),
        inner: modifier === "inner",
        fkey: modifier && modifier !== "inner" ? modifier : undefined,
        subSelect,
      },
    };
  });
}

function resolveRelation(
  db: LocalDbSchema,
  fromTable: string,
  row: DbRow,
  rel: NonNullable<ParsedColumn["relation"]>
): { value: DbRow | DbRow[] | null; empty: boolean } {
  const target = rel.target as keyof LocalDbSchema;
  const targetRows = db[target] || [];

  // Many-to-one FK mappings
  const manyToOneKeyMap: Record<string, string> = {
    property_categories: "category_id",
    amenities: "amenity_id",
    properties: "property_id",
    tenant_profiles: "tenant_id",
    owner_profiles: "owner_id",
    broker_profiles: "broker_id",
    agent_profiles: "agent_id",
    enquiries: "enquiry_id",
    deals: "deal_id",
    locations: "location_id",
    brokerage_entries: "brokerage_entry_id",
    cash_collections: "cash_collection_id",
  };

  if (target === "profiles") {
    let fkCol = "user_id";
    if (rel.fkey?.includes("submitted_by")) fkCol = "submitted_by_user_id";
    else if (rel.fkey?.includes("actor")) fkCol = "actor_id";
    else if (rel.fkey?.includes("created_by")) fkCol = "created_by";
    else if (row.user_id !== undefined) fkCol = "user_id";
    const match = targetRows.find((t) => t.id === row[fkCol]) || null;
    if (!match) return { value: null, empty: true };
    return { value: projectRow(db, target, match, rel.subSelect), empty: false };
  }

  const fkCol = manyToOneKeyMap[target];
  if (fkCol && row[fkCol] !== undefined) {
    const match = targetRows.find((t) => t.id === row[fkCol]) || null;
    if (!match) return { value: null, empty: true };
    return { value: projectRow(db, target, match, rel.subSelect), empty: false };
  }

  // One-to-many reverse mappings
  let childFk = `${fromTable.replace(/s$/, "")}_id`;
  if (fromTable === "profiles") childFk = "user_id";
  else if (fromTable === "deals") childFk = "deal_id";
  else if (fromTable === "cash_collections") childFk = "cash_collection_id";
  else if (fromTable === "properties") childFk = "property_id";
  else if (fromTable === "enquiries") childFk = "enquiry_id";
  else if (fromTable === "tenant_requirements") childFk = "requirement_id";
  else if (fromTable === "owner_profiles") childFk = "owner_id";
  else if (fromTable === "tenant_profiles") childFk = "tenant_id";
  else if (fromTable === "broker_profiles") childFk = "broker_id";
  else if (fromTable === "agent_profiles") childFk = "agent_id";

  const matches = targetRows.filter((t) => t[childFk] === row.id);
  const projected = matches.map((m) => projectRow(db, target, m, rel.subSelect));
  return { value: projected, empty: projected.length === 0 };
}

function projectRow(
  db: LocalDbSchema,
  table: string,
  row: DbRow,
  selectStr: string
): DbRow {
  const cols = parseSelectColumns(selectStr);
  const hasStar = cols.some((c) => c.name === "*");
  const out: DbRow = hasStar ? { ...row } : {};

  for (const col of cols) {
    if (col.name === "*") continue;
    if (col.relation) {
      const { value } = resolveRelation(db, table, row, col.relation);
      out[col.name] = value;
    } else {
      out[col.name] = row[col.name] ?? null;
    }
  }
  return out;
}

function parseOrCondition(expr: string): FilterPredicate {
  const clauses = expr.split(",").map((s) => s.trim()).filter(Boolean);
  return (row) => {
    for (const clause of clauses) {
      const firstDot = clause.indexOf(".");
      if (firstDot === -1) continue;
      const col = clause.slice(0, firstDot);
      const rest = clause.slice(firstDot + 1);
      const secondDot = rest.indexOf(".");
      if (secondDot === -1) continue;
      const op = rest.slice(0, secondDot);
      const val = rest.slice(secondDot + 1);
      const cell = row[col];

      if (op === "eq" && String(cell ?? "") === val) return true;
      if (op === "neq" && String(cell ?? "") !== val) return true;
      if (op === "ilike") {
        const rx = new RegExp(
          "^" +
            val
              .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
              .replace(/%/g, ".*") +
            "$",
          "i"
        );
        if (rx.test(String(cell ?? ""))) return true;
      }
      if (op === "is" && val === "null" && (cell === null || cell === undefined)) {
        return true;
      }
    }
    return false;
  };
}

function applyDefaultsForInsert(table: keyof LocalDbSchema, raw: DbRow): DbRow {
  const now = new Date().toISOString();
  const row: DbRow = { ...raw };
  if (table !== "system_settings" && table !== "property_amenities" && table !== "tenant_requirement_locations" && !row.id) {
    row.id = crypto.randomUUID();
  }
  if (!row.created_at && table !== "system_settings" && table !== "property_amenities" && table !== "tenant_requirement_locations") {
    row.created_at = now;
  }
  if (table === "receipts" && !row.issued_at) {
    row.issued_at = now;
  }
  if (
    ["properties", "locations", "property_categories", "deals", "brokerage_entries", "blog_posts", "profiles", "owner_profiles", "tenant_profiles", "broker_profiles", "agent_profiles", "complaints"].includes(
      table
    ) &&
    !row.updated_at
  ) {
    row.updated_at = now;
  }
  if (table === "brokerage_entries") {
    const payable = Number(row.final_payable_amount ?? 0);
    const received = Number(row.amount_received ?? 0);
    row.balance_amount = Math.max(0, payable - received);
  }
  return row;
}

class LocalSelectBuilder<TData = AnyRow[]> implements PromiseLike<QueryResult<TData>> {
  private table: TableName;
  private selectStr: string;
  private headOnly: boolean;
  private countExact: boolean;
  private filters: FilterPredicate[] = [];
  private orders: OrderSpec[] = [];
  private limitVal: number | null = null;
  private singleMode: "none" | "single" | "maybeSingle" = "none";

  constructor(
    table: TableName,
    selectStr = "*",
    options?: { count?: "exact"; head?: boolean }
  ) {
    this.table = table;
    this.selectStr = selectStr;
    this.countExact = options?.count === "exact";
    this.headOnly = Boolean(options?.head);
  }

  eq(col: string, val: unknown) {
    this.filters.push((row) => row[col] === val);
    return this;
  }

  neq(col: string, val: unknown) {
    this.filters.push((row) => row[col] !== val);
    return this;
  }

  in(col: string, vals: unknown[]) {
    const set = new Set(vals);
    this.filters.push((row) => set.has(row[col]));
    return this;
  }

  is(col: string, val: null | boolean) {
    this.filters.push((row) =>
      val === null ? row[col] === null || row[col] === undefined : row[col] === val
    );
    return this;
  }

  gt(col: string, val: string | number) {
    this.filters.push((row) => {
      const v = row[col];
      if (v === null || v === undefined) return false;
      return (v as string | number) > val;
    });
    return this;
  }

  gte(col: string, val: string | number) {
    this.filters.push((row) => {
      const v = row[col];
      if (v === null || v === undefined) return false;
      return (v as string | number) >= val;
    });
    return this;
  }

  lt(col: string, val: string | number) {
    this.filters.push((row) => {
      const v = row[col];
      if (v === null || v === undefined) return false;
      return (v as string | number) < val;
    });
    return this;
  }

  lte(col: string, val: string | number) {
    this.filters.push((row) => {
      const v = row[col];
      if (v === null || v === undefined) return false;
      return (v as string | number) <= val;
    });
    return this;
  }

  ilike(col: string, pattern: string) {
    const rx = new RegExp(
      "^" +
        pattern
          .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
          .replace(/%/g, ".*") +
        "$",
      "i"
    );
    this.filters.push((row) => rx.test(String(row[col] ?? "")));
    return this;
  }

  or(expr: string) {
    this.filters.push(parseOrCondition(expr));
    return this;
  }

  order(column: string, opts?: { ascending?: boolean }) {
    this.orders.push({ column, ascending: opts?.ascending !== false });
    return this;
  }

  limit(n: number) {
    this.limitVal = n;
    return this;
  }

  single(): LocalSelectBuilder<AnyRow> {
    this.singleMode = "single";
    return this as unknown as LocalSelectBuilder<AnyRow>;
  }

  maybeSingle(): LocalSelectBuilder<AnyRow | null> {
    this.singleMode = "maybeSingle";
    return this as unknown as LocalSelectBuilder<AnyRow | null>;
  }

  private execute(): QueryResult<TData> {
    const db = getLocalDb();
    let rows =
      this.table === "public_properties_view"
        ? getPublicPropertiesViewRows(db)
        : [...(db[this.table] || [])];

    for (const fn of this.filters) {
      rows = rows.filter(fn);
    }

    // Apply !inner relation filters before sorting/limiting
    const parsedCols = parseSelectColumns(this.selectStr);
    const innerCols = parsedCols.filter((c) => c.relation?.inner);
    if (innerCols.length > 0) {
      rows = rows.filter((row) =>
        innerCols.every((c) => {
          const { empty } = resolveRelation(db, this.table, row, c.relation!);
          return !empty;
        })
      );
    }

    if (this.orders.length > 0) {
      rows.sort((a, b) => {
        for (const ord of this.orders) {
          const av = a[ord.column];
          const bv = b[ord.column];
          if (av === bv) continue;
          if (av === null || av === undefined) return ord.ascending ? -1 : 1;
          if (bv === null || bv === undefined) return ord.ascending ? 1 : -1;
          let cmp = 0;
          if (typeof av === "number" && typeof bv === "number") {
            cmp = av - bv;
          } else {
            cmp = String(av).localeCompare(String(bv));
          }
          if (cmp !== 0) return ord.ascending ? cmp : -cmp;
        }
        return 0;
      });
    }

    const totalCount = rows.length;
    if (this.headOnly) {
      return {
        data: null as unknown as TData,
        error: null,
        count: this.countExact ? totalCount : null,
      };
    }

    if (this.limitVal !== null) {
      rows = rows.slice(0, this.limitVal);
    }

    const projected = rows.map((r) => projectRow(db, this.table, r, this.selectStr));

    if (this.singleMode === "single") {
      if (projected.length === 0) {
        return {
          data: null as unknown as TData,
          error: { message: "Row not found" },
          count: null,
        };
      }
      return {
        data: projected[0] as unknown as TData,
        error: null,
        count: null,
      };
    }

    if (this.singleMode === "maybeSingle") {
      return {
        data: (projected[0] ?? null) as unknown as TData,
        error: null,
        count: null,
      };
    }

    return {
      data: projected as unknown as TData,
      error: null,
      count: this.countExact ? totalCount : null,
    };
  }

  then<TResult1 = QueryResult<TData>, TResult2 = never>(
    onfulfilled?: ((value: QueryResult<TData>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    try {
      const res = this.execute();
      return Promise.resolve(res).then(onfulfilled, onrejected);
    } catch (err) {
      return Promise.reject(err).then(onfulfilled, onrejected);
    }
  }
}

class LocalMutationBuilder<TData = AnyRow[] | null> implements PromiseLike<QueryResult<TData>> {
  private table: keyof LocalDbSchema;
  private mode: "insert" | "update" | "upsert" | "delete";
  private payload: DbRow | DbRow[];
  private onConflict?: string;
  private filters: FilterPredicate[] = [];
  private selectStr: string | null = null;
  private singleMode: "none" | "single" | "maybeSingle" = "none";

  constructor(
    table: keyof LocalDbSchema,
    mode: "insert" | "update" | "upsert" | "delete",
    payload: DbRow | DbRow[] = {},
    options?: { onConflict?: string }
  ) {
    this.table = table;
    this.mode = mode;
    this.payload = payload;
    this.onConflict = options?.onConflict;
  }

  eq(col: string, val: unknown) {
    this.filters.push((row) => row[col] === val);
    return this;
  }

  in(col: string, vals: unknown[]) {
    const set = new Set(vals);
    this.filters.push((row) => set.has(row[col]));
    return this;
  }

  select(selectStr = "*"): LocalMutationBuilder<AnyRow[]> {
    this.selectStr = selectStr;
    return this as unknown as LocalMutationBuilder<AnyRow[]>;
  }

  single(): LocalMutationBuilder<AnyRow> {
    this.singleMode = "single";
    return this as unknown as LocalMutationBuilder<AnyRow>;
  }

  maybeSingle(): LocalMutationBuilder<AnyRow | null> {
    this.singleMode = "maybeSingle";
    return this as unknown as LocalMutationBuilder<AnyRow | null>;
  }

  private execute(): QueryResult<TData> {
    if (
      (this.table === "financial_ledger" || this.table === "receipts") &&
      (this.mode === "update" || this.mode === "delete")
    ) {
      return {
        data: null as unknown as TData,
        error: {
          message: `Immutable records in ${this.table} cannot be modified or deleted.`,
        },
      };
    }

    const db = getLocalDb();
    const list = db[this.table];
    const affected: DbRow[] = [];

    if (this.mode === "insert") {
      const items = Array.isArray(this.payload) ? this.payload : [this.payload];
      for (const item of items) {
        const created = applyDefaultsForInsert(this.table, item);
        list.push(created);
        affected.push(created);
      }
      persistLocalDb();
    } else if (this.mode === "upsert") {
      const items = Array.isArray(this.payload) ? this.payload : [this.payload];
      const conflictCols = (this.onConflict || "id")
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);

      for (const item of items) {
        const idx = list.findIndex((existing) =>
          conflictCols.every((c) => existing[c] === item[c])
        );
        if (idx >= 0) {
          const updated = {
            ...list[idx],
            ...item,
            updated_at: new Date().toISOString(),
          };
          list[idx] = updated;
          affected.push(updated);
        } else {
          const created = applyDefaultsForInsert(this.table, item);
          list.push(created);
          affected.push(created);
        }
      }
      persistLocalDb();
    } else if (this.mode === "update") {
      const patch = this.payload as DbRow;
      for (let i = 0; i < list.length; i++) {
        if (this.filters.every((fn) => fn(list[i]))) {
          const merged: DbRow = {
            ...list[i],
            ...patch,
            updated_at: new Date().toISOString(),
          };
          if (this.table === "brokerage_entries") {
            const payable = Number(merged.final_payable_amount ?? 0);
            const received = Number(merged.amount_received ?? 0);
            merged.balance_amount = Math.max(0, payable - received);
          }
          list[i] = merged;
          affected.push(merged);
        }
      }
      persistLocalDb();
    } else if (this.mode === "delete") {
      const remaining: DbRow[] = [];
      for (const row of list) {
        if (this.filters.every((fn) => fn(row))) {
          affected.push(row);
        } else {
          remaining.push(row);
        }
      }
      db[this.table] = remaining;
      persistLocalDb();
    }

    if (!this.selectStr) {
      return { data: null as unknown as TData, error: null };
    }

    const projected = affected.map((r) =>
      projectRow(db, this.table, r, this.selectStr!)
    );

    if (this.singleMode === "single") {
      if (projected.length === 0) {
        return {
          data: null as unknown as TData,
          error: { message: "No row affected" },
        };
      }
      return { data: projected[0] as unknown as TData, error: null };
    }
    if (this.singleMode === "maybeSingle") {
      return { data: (projected[0] ?? null) as unknown as TData, error: null };
    }
    return { data: projected as unknown as TData, error: null };
  }

  then<TResult1 = QueryResult<TData>, TResult2 = never>(
    onfulfilled?: ((value: QueryResult<TData>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    try {
      const res = this.execute();
      return Promise.resolve(res).then(onfulfilled, onrejected);
    } catch (err) {
      return Promise.reject(err).then(onfulfilled, onrejected);
    }
  }
}

export function createTableQueryBuilder(table: TableName) {
  return {
    select(
      selectStr = "*",
      options?: { count?: "exact"; head?: boolean }
    ) {
      return new LocalSelectBuilder(table, selectStr, options);
    },
    insert(payload: DbRow | DbRow[]) {
      if (table === "public_properties_view") {
        throw new Error("Cannot insert into public_properties_view");
      }
      return new LocalMutationBuilder(table, "insert", payload);
    },
    update(payload: DbRow) {
      if (table === "public_properties_view") {
        throw new Error("Cannot update public_properties_view");
      }
      return new LocalMutationBuilder(table, "update", payload);
    },
    upsert(payload: DbRow | DbRow[], options?: { onConflict?: string }) {
      if (table === "public_properties_view") {
        throw new Error("Cannot upsert public_properties_view");
      }
      return new LocalMutationBuilder(table, "upsert", payload, options);
    },
    delete() {
      if (table === "public_properties_view") {
        throw new Error("Cannot delete from public_properties_view");
      }
      return new LocalMutationBuilder(table, "delete");
    },
  };
}
