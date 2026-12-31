"use client";

import { useCallback, useState } from "react";

import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { publicEnv } from "@/lib/env";
import type { ApiSuccessResponse } from "@/types/api";
import type { UploadedImageResult, UploadScope } from "@/types/domain";

export interface UploadImageOptions {
  scope?: UploadScope;
  storeId?: string;
  onProgress?: (percent: number) => void;
}

/**
 * Uploads an image file through the GreenBasket backend (`POST /api/uploads/image`).
 * Uses XMLHttpRequest with `withCredentials = true` to report live upload progress.
 * Never calls ImgBB directly and never exposes API keys to the browser.
 */
export function uploadImageFile(
  file: File,
  options: UploadImageOptions = {}
): Promise<UploadedImageResult> {
  const { scope, storeId, onProgress } = options;

  return new Promise<UploadedImageResult>((resolve, reject) => {
    const formData = new FormData();
    formData.append("image", file);
    if (scope) formData.append("scope", scope);
    if (storeId) formData.append("storeId", storeId);

    const xhr = new XMLHttpRequest();
    const url = `${publicEnv.NEXT_PUBLIC_API_URL}${API_ENDPOINTS.uploads.image}`;
    xhr.open("POST", url);
    xhr.withCredentials = true;
    xhr.setRequestHeader("Accept", "application/json");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      let payload: ApiSuccessResponse<UploadedImageResult> & {
        message?: string;
      };
      try {
        payload = JSON.parse(xhr.responseText);
      } catch {
        reject(new Error(`Upload failed with status ${xhr.status}`));
        return;
      }

      if (xhr.status >= 200 && xhr.status < 300 && payload?.data?.url) {
        onProgress?.(100);
        resolve(payload.data);
        return;
      }

      reject(
        new Error(
          typeof payload?.message === "string" && payload.message.trim()
            ? payload.message
            : `Upload failed with status ${xhr.status}`
        )
      );
    };

    xhr.onerror = () => {
      reject(new Error("Network error while uploading image. Please try again."));
    };

    xhr.onabort = () => {
      reject(new Error("Image upload was cancelled."));
    };

    xhr.send(formData);
  });
}

export function useImageUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(
    async (
      file: File,
      options: Omit<UploadImageOptions, "onProgress"> = {}
    ): Promise<UploadedImageResult> => {
      setIsUploading(true);
      setProgress(0);
      setError(null);

      try {
        const result = await uploadImageFile(file, {
          ...options,
          onProgress: setProgress,
        });
        return result;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to upload image";
        setError(message);
        throw err;
      } finally {
        setIsUploading(false);
      }
    },
    []
  );

  const reset = useCallback(() => {
    setProgress(0);
    setError(null);
  }, []);

  return { upload, isUploading, progress, error, reset };
}
