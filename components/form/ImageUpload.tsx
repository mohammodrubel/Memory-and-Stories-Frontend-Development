"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useUploadImageMutation } from "@/app/redux/fetchers/upload/uploadApi";
import { clickFileInput } from "@/lib/fileDialogGuard";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"];
const MAX_BYTES = 10 * 1024 * 1024;

export interface ImageUploadProps {
  /** Current image URL (from the form state). Empty string = no image. */
  value: string;
  /** Called with the new public URL on successful upload, or "" on remove. */
  onChange: (url: string) => void;
  label?: string;
  required?: boolean;
  className?: string;
  /** Test seam: allow tests to inject a fake upload function. */
  uploadFn?: (formData: FormData) => Promise<{ data: { url: string } }>;
  /** Accept override (defaults to image/*). */
  accept?: string;
  /** Reports true while a file is being uploaded, so the parent form can block submit until it settles. */
  onUploadStateChange?: (uploading: boolean) => void;
}

export function ImageUpload({
  value,
  onChange,
  label = "Image",
  required,
  className,
  uploadFn,
  accept = "image/*",
  onUploadStateChange,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [uploadImage, { isLoading }] = useUploadImageMutation();

  useEffect(() => {
    onUploadStateChange?.(isLoading);
  }, [isLoading, onUploadStateChange]);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);

      if (!ALLOWED.includes(file.type)) {
        setError(`Unsupported file type. Use JPEG, PNG, WebP, GIF, or SVG.`);
        return;
      }
      if (file.size > MAX_BYTES) {
        setError(`File too large. Max ${MAX_BYTES / 1024 / 1024} MB.`);
        return;
      }

      const previewUrl = URL.createObjectURL(file);
      setLocalPreview(previewUrl);

      try {
        const fd = new FormData();
        fd.append("image", file);
        const res = await (uploadFn ?? uploadImage)(fd as any);
        // RTK Query mutation returns `{ data, error }`; raw injected fn returns `{ data }`.
        const payload: any = (res as any).data ?? res;
        const url = payload?.data?.url ?? payload?.url;
        if (!url) throw new Error((res as any)?.error?.data?.message || "Upload failed");
        onChange(url);
      } catch (e: any) {
        const message = e?.message || "Upload failed";
        setError(message);
        toast.error(message);
      } finally {
        URL.revokeObjectURL(previewUrl);
        setLocalPreview(null);
      }
    },
    [onChange, uploadFn, uploadImage]
  );

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void handleFile(file);
    e.target.value = "";
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const preview = localPreview || value;
  // A handful of older records were saved with a raw base64 data: URI instead
  // of an uploaded file URL (pre-dates this component). That's one giant
  // unbroken token with no spaces, which can force a flex/grid row wider than
  // its container even under `truncate` in some layouts — show a short label
  // for it instead of the raw string so the row can never be stretched by it.
  const displayValue =
    value.length > 120 ? `${value.slice(0, 30)}… (${Math.round(value.length / 1024)} KB)` : value;

  return (
    <div className={cn("min-w-0 space-y-2", className)}>
      {label && (
        <Label className="text-sm font-medium">
          {label} {required && <span className="text-destructive">*</span>}
        </Label>
      )}

      <div
        role="button"
        tabIndex={0}
        onClick={() => clickFileInput(inputRef.current)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && clickFileInput(inputRef.current)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        className={cn(
          "relative block h-48 w-full cursor-pointer overflow-hidden rounded-lg border-2 border-dashed border-border bg-muted/30 transition hover:bg-muted/50",
          isLoading && "pointer-events-none opacity-70"
        )}
        aria-label="Upload image"
      >
        {preview ? (
          // Absolutely-positioned + percentage-sized so the box can never grow past
          // its fixed h-48 no matter how large the source image is.
          <div className="absolute inset-0 p-2">
            {/* Use a plain <img> so we don't need next/image domain config for arbitrary backend hosts. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Preview"
              className="h-full w-full rounded object-contain"
            />
          </div>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-muted-foreground">
            <Upload className="h-8 w-8" />
            <div className="text-sm">
              <span className="font-medium text-foreground">Click to upload</span> or drag & drop
            </div>
            <div className="text-xs">JPEG, PNG, WebP, GIF, SVG • up to 10 MB</div>
          </div>
        )}

        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-background/60">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={onInputChange}
        data-testid="image-upload-input"
      />

      <div
        className={cn(
          "flex h-8 w-full min-w-0 items-center justify-between gap-2",
          (!preview || isLoading) && "invisible"
        )}
      >
        <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground" title={value}>
          {displayValue}
        </span>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => {
            onChange("");
            setError(null);
          }}
          aria-label="Remove image"
          className="shrink-0"
        >
          <X className="mr-1 h-3.5 w-3.5" /> Remove
        </Button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export default ImageUpload;
