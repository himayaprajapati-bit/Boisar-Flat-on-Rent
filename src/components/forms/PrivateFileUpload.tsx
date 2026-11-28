"use client";

import { useState, ChangeEvent } from "react";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Loader2,
  Lock,
  UploadCloud,
} from "lucide-react";

interface PrivateFileUploadProps {
  label: string;
  helperText: string;
  bucket:
    | "profile-images"
    | "identity-documents"
    | "ownership-documents"
    | "owner-private"
    | "tenant-private"
    | "broker-private";
  folder: string;
  accept?: string;
  value?: string | null;
  onChange: (storagePath: string) => void;
}

export function PrivateFileUpload({
  label,
  helperText,
  bucket,
  folder,
  accept = "image/jpeg,image/png,image/webp,application/pdf",
  value,
  onChange,
}: PrivateFileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bucket", bucket);
      fd.append("folder", folder);

      const res = await fetch("/api/storage/upload", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Upload failed");
        return;
      }

      onChange(json.path);
      if (json.signedUrl) {
        setPreviewUrl(json.signedUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload error");
    } finally {
      setUploading(false);
    }
  }

  async function openPrivatePreview() {
    if (previewUrl) {
      window.open(previewUrl, "_blank", "noopener,noreferrer");
      return;
    }
    if (!value) return;
    const res = await fetch(
      `/api/storage/signed-url?bucket=${encodeURIComponent(
        bucket
      )}&path=${encodeURIComponent(value)}`
    );
    const json = await res.json();
    if (res.ok && json.signedUrl) {
      setPreviewUrl(json.signedUrl);
      window.open(json.signedUrl, "_blank", "noopener,noreferrer");
    } else {
      setError(json.error || "Could not load signed preview.");
    }
  }

  return (
    <div className="p-4 rounded-xl border border-[#DCE5F2] bg-[#F7F9FC] space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <label className="text-xs font-bold text-[#10243E] flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#16A36A]" />
            <span>{label}</span>
          </label>
          <p className="text-[11px] text-[#5B6B82] mt-0.5">{helperText}</p>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white border border-[#E6ECF5] text-[#5B6B82]">
          {bucket}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#DCE5F2] hover:border-[#2563EB] text-xs font-semibold text-[#10243E] cursor-pointer transition-colors">
          {uploading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#2563EB]" />
          ) : (
            <UploadCloud className="w-4 h-4 text-[#2563EB]" />
          )}
          <span>
            {uploading ? "Uploading..." : value ? "Replace File" : "Choose File"}
          </span>
          <input
            type="file"
            accept={accept}
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
        </label>

        {value && (
          <div className="flex items-center gap-2 text-xs text-[#16A36A] font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#10243E] truncate max-w-[180px]">
              <FileText className="w-3.5 h-3.5 text-[#2563EB]" />
              {value.split("/").pop()}
            </span>
            <button
              type="button"
              onClick={openPrivatePreview}
              className="inline-flex items-center gap-1 text-[#2563EB] hover:underline cursor-pointer"
            >
              <span>Signed View</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
