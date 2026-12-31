"use client";

import Image from "next/image";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useCallback, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { uploadImageFile } from "@/hooks/use-upload";
import { cn } from "@/lib/utils";
import type { UploadedImageResult, UploadScope } from "@/types/domain";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export type ImageUploadAspect = "square" | "video" | "banner";

const ASPECT_CLASSES: Record<ImageUploadAspect, string> = {
  square: "aspect-square",
  video: "aspect-video",
  banner: "aspect-[3/1]",
};

export interface ImageUploadProps {
  /** Label displayed above the uploader */
  label?: string;
  /** Helper description displayed under the label */
  description?: string;
  /** Backend authorization scope sent with the upload */
  scope?: UploadScope;
  /** Required for Store Manager store-scoped uploads */
  storeId?: string;
  /** Aspect ratio for the image preview container */
  aspect?: ImageUploadAspect;
  /** Current image URL (single-image mode) */
  value?: string;
  /** Called when a single image is uploaded or removed */
  onChange?: (url: string, meta?: UploadedImageResult) => void;
  /** Multiple-image mode */
  multiple?: boolean;
  /** Current list of uploaded images (multiple-image mode) */
  values?: UploadedImageResult[];
  /** Called when images change in multiple-image mode */
  onChangeMultiple?: (items: UploadedImageResult[]) => void;
  /** Max number of images in multiple-image mode */
  maxFiles?: number;
  disabled?: boolean;
  className?: string;
}

function validateFileClientSide(file: File): string | null {
  if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
    return "Unsupported format. Please select a JPEG, PNG, or WebP image.";
  }
  if (file.size <= 0) {
    return "The selected file is empty.";
  }
  if (file.size > MAX_SIZE_BYTES) {
    return "File size exceeds the 5 MB limit.";
  }
  return null;
}

export function ImageUpload({
  label,
  description,
  scope,
  storeId,
  aspect = "square",
  value,
  onChange,
  multiple = false,
  values = [],
  onChangeMultiple,
  maxFiles = 10,
  disabled = false,
  className,
}: ImageUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadingRef = useRef(false);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});

  const openPicker = useCallback(() => {
    if (disabled || isUploading) return;
    inputRef.current?.click();
  }, [disabled, isUploading]);

  const processFiles = useCallback(
    async (fileList: FileList | File[]) => {
      if (disabled || uploadingRef.current) return;

      const files = Array.from(fileList);
      if (files.length === 0) return;

      setError(null);
      setSuccessMsg(null);

      if (multiple) {
        const remaining = maxFiles - values.length;
        if (remaining <= 0) {
          setError(`Maximum of ${maxFiles} images allowed.`);
          return;
        }
        const batch = files.slice(0, remaining);
        for (const f of batch) {
          const err = validateFileClientSide(f);
          if (err) {
            setError(err);
            return;
          }
        }

        uploadingRef.current = true;
        setIsUploading(true);
        setProgress(0);
        try {
          const uploaded: UploadedImageResult[] = [];
          for (let i = 0; i < batch.length; i++) {
            const result = await uploadImageFile(batch[i], {
              scope,
              storeId,
              onProgress: (pct) => {
                const overall = Math.round(
                  ((i + pct / 100) / batch.length) * 100
                );
                setProgress(overall);
              },
            });
            uploaded.push(result);
          }
          onChangeMultiple?.([...values, ...uploaded]);
          setSuccessMsg(
            uploaded.length === 1
              ? "Image uploaded successfully."
              : `${uploaded.length} images uploaded successfully.`
          );
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Failed to upload image."
          );
        } finally {
          uploadingRef.current = false;
          setIsUploading(false);
          setProgress(0);
          if (inputRef.current) inputRef.current.value = "";
        }
        return;
      }

      const file = files[0];
      const validationErr = validateFileClientSide(file);
      if (validationErr) {
        setError(validationErr);
        if (inputRef.current) inputRef.current.value = "";
        return;
      }

      uploadingRef.current = true;
      setIsUploading(true);
      setProgress(0);
      try {
        const result = await uploadImageFile(file, {
          scope,
          storeId,
          onProgress: setProgress,
        });
        onChange?.(result.displayUrl || result.url, result);
        setSuccessMsg("Image uploaded successfully.");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to upload image."
        );
      } finally {
        uploadingRef.current = false;
        setIsUploading(false);
        setProgress(0);
        if (inputRef.current) inputRef.current.value = "";
      }
    },
    [disabled, maxFiles, multiple, onChange, onChangeMultiple, scope, storeId, values]
  );

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setIsDragging(false);
      if (disabled || isUploading) return;
      if (event.dataTransfer.files?.length) {
        void processFiles(event.dataTransfer.files);
      }
    },
    [disabled, isUploading, processFiles]
  );

  const handleRemoveSingle = () => {
    if (disabled || isUploading) return;
    setError(null);
    setSuccessMsg(null);
    onChange?.("");
  };

  const handleRemoveAt = (index: number) => {
    if (disabled || isUploading) return;
    setError(null);
    setSuccessMsg(null);
    onChangeMultiple?.(values.filter((_, i) => i !== index));
  };

  const showDropzone = multiple ? values.length < maxFiles : !value;

  return (
    <div className={cn("space-y-2", className)}>
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-foreground"
        >
          {label}
        </label>
      ) : null}
      {description ? (
        <p className="text-xs text-muted-foreground">{description}</p>
      ) : null}

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={multiple}
        disabled={disabled || isUploading}
        className="sr-only"
        onChange={(e) => {
          if (e.target.files?.length) {
            void processFiles(e.target.files);
          }
        }}
      />

      {!multiple && value ? (
        <div className="space-y-2">
          <div
            className={cn(
              "relative overflow-hidden rounded-lg border bg-muted",
              ASPECT_CLASSES[aspect],
              aspect === "square" ? "max-w-[200px]" : "w-full max-w-md"
            )}
          >
            {brokenUrls[value] ? (
              <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                Image preview unavailable
              </div>
            ) : (
              <Image
                src={value}
                alt={label ?? "Uploaded preview"}
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 448px"
                className="object-cover"
                onError={() =>
                  setBrokenUrls((prev) => ({ ...prev, [value]: true }))
                }
              />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || isUploading}
              onClick={openPicker}
            >
              {isUploading ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              )}
              Replace image
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled || isUploading}
              onClick={handleRemoveSingle}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              Remove
            </Button>
          </div>
        </div>
      ) : null}

      {multiple && values.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {values.map((img, idx) => (
            <div
              key={`${img.id}-${idx}`}
              className="group relative overflow-hidden rounded-lg border bg-muted aspect-square"
            >
              {brokenUrls[img.url] ? (
                <div className="flex h-full w-full items-center justify-center p-2 text-center text-xs text-muted-foreground">
                  Preview unavailable
                </div>
              ) : (
                <Image
                  src={img.displayUrl || img.url}
                  alt={`Uploaded image ${idx + 1}`}
                  fill
                  unoptimized
                  sizes="160px"
                  className="object-cover"
                  onError={() =>
                    setBrokenUrls((prev) => ({ ...prev, [img.url]: true }))
                  }
                />
              )}
              <button
                type="button"
                aria-label={`Remove image ${idx + 1}`}
                disabled={disabled || isUploading}
                onClick={() => handleRemoveAt(idx)}
                className="absolute right-1.5 top-1.5 rounded-full bg-background/90 p-1 text-destructive shadow-sm transition hover:bg-background disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              {idx === 0 ? (
                <span className="absolute bottom-1.5 left-1.5 rounded bg-background/90 px-1.5 py-0.5 text-[10px] font-medium text-foreground">
                  Main
                </span>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      {showDropzone ? (
        <div
          role="button"
          tabIndex={disabled || isUploading ? -1 : 0}
          aria-disabled={disabled || isUploading}
          aria-label={
            multiple ? "Upload one or more images" : "Upload an image"
          }
          onClick={openPicker}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openPicker();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled && !isUploading) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-6 text-center transition",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border bg-muted/30 hover:border-primary/60 hover:bg-muted/50",
            (disabled || isUploading) && "cursor-not-allowed opacity-60"
          )}
        >
          {isUploading ? (
            <Loader2 className="mb-2 h-6 w-6 animate-spin text-primary" />
          ) : (
            <UploadCloud className="mb-2 h-6 w-6 text-muted-foreground" />
          )}
          <p className="text-sm font-medium text-foreground">
            {isUploading
              ? `Uploading… ${progress}%`
              : "Click to upload or drag and drop"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            JPEG, PNG, or WebP · Max 5 MB
            {multiple ? ` · ${values.length}/${maxFiles} uploaded` : ""}
          </p>
        </div>
      ) : null}

      {isUploading ? (
        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full bg-primary transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-xs text-destructive"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      ) : null}

      {successMsg && !error ? (
        <p
          role="status"
          className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400"
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          {successMsg}
        </p>
      ) : null}
    </div>
  );
}
