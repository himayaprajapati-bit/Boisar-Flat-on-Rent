export type BrokerageType =
  | "standard_one_month"
  | "free_offer"
  | "discount_10"
  | "discount_50"
  | "waiver_100"
  | "custom_percentage"
  | "custom_fixed";

export type BrokerageParty = "owner" | "tenant";

export type CollectionStatus =
  | "Pending"
  | "Partially Paid"
  | "Paid"
  | "Waived"
  | "Refunded"
  | "Adjusted";

export interface BrokerageCalculationInput {
  monthlyRent: number;
  brokerageType: BrokerageType;
  customPercentage?: number | null;
  customFixedAmount?: number | null;
  offerDiscountPercentage?: number | null;
  offerFixedDiscount?: number | null;
}

export interface BrokerageCalculationResult {
  originalAmount: number;
  discountAmount: number;
  waiverAmount: number;
  finalPayableAmount: number;
  initialCollectionStatus: CollectionStatus;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function calculatePartyBrokerage(
  input: BrokerageCalculationInput
): BrokerageCalculationResult {
  const baseRent = Math.max(0, round2(input.monthlyRent));
  const originalAmount = baseRent;
  let discountAmount = 0;
  let waiverAmount = 0;
  let finalPayableAmount = baseRent;

  switch (input.brokerageType) {
    case "standard_one_month":
      finalPayableAmount = baseRent;
      break;
    case "free_offer":
    case "waiver_100":
      waiverAmount = baseRent;
      finalPayableAmount = 0;
      break;
    case "discount_10":
      discountAmount = round2(baseRent * 0.1);
      finalPayableAmount = round2(baseRent - discountAmount);
      break;
    case "discount_50":
      discountAmount = round2(baseRent * 0.5);
      finalPayableAmount = round2(baseRent - discountAmount);
      break;
    case "custom_percentage": {
      const pct = Math.min(100, Math.max(0, Number(input.customPercentage ?? 100)));
      finalPayableAmount = round2(baseRent * (pct / 100));
      discountAmount = round2(Math.max(0, baseRent - finalPayableAmount));
      break;
    }
    case "custom_fixed": {
      const fixed = Math.max(0, round2(Number(input.customFixedAmount ?? 0)));
      finalPayableAmount = fixed;
      discountAmount = round2(Math.max(0, baseRent - fixed));
      break;
    }
  }

  // Apply optional promotional offer on remaining payable amount
  if (finalPayableAmount > 0 && input.offerDiscountPercentage) {
    const pct = Math.min(100, Math.max(0, input.offerDiscountPercentage));
    const extraDiscount = round2(finalPayableAmount * (pct / 100));
    discountAmount = round2(discountAmount + extraDiscount);
    finalPayableAmount = round2(Math.max(0, finalPayableAmount - extraDiscount));
  } else if (finalPayableAmount > 0 && input.offerFixedDiscount) {
    const extraDiscount = round2(
      Math.min(finalPayableAmount, Math.max(0, input.offerFixedDiscount))
    );
    discountAmount = round2(discountAmount + extraDiscount);
    finalPayableAmount = round2(Math.max(0, finalPayableAmount - extraDiscount));
  }

  return {
    originalAmount,
    discountAmount,
    waiverAmount,
    finalPayableAmount,
    initialCollectionStatus: finalPayableAmount === 0 ? "Waived" : "Pending",
  };
}

export function deriveCollectionStatusAfterPayment(
  finalPayable: number,
  totalReceived: number
): CollectionStatus {
  if (finalPayable <= 0) return "Waived";
  if (totalReceived <= 0) return "Pending";
  if (round2(totalReceived) >= round2(finalPayable)) return "Paid";
  return "Partially Paid";
}

export function generateReceiptNumber(): string {
  const now = new Date();
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}${String(now.getDate()).padStart(2, "0")}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `RCP-FOR-${ymd}-${rand}`;
}
