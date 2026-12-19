"use client";

import { useCallback, useState } from "react";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB

export function useImageUpload(_tenantId: string, folder: "items" | "logos") {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadFile = useCallback(
    async (file: File): Promise<string | null> => {
      setError(null);

      if (!ALLOWED_TYPES.has(file.type)) {
        setError("Envie apenas imagens JPG, PNG ou WebP.");
        return null;
      }

      if (file.size > MAX_SIZE_BYTES) {
        setError("A imagem deve ter no máximo 3 MB.");
        return null;
      }

      setUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", folder);

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const payload = (await response.json()) as {
          url?: string;
          error?: string;
        };

        if (!response.ok || !payload.url) {
          setError(
            payload.error ?? "Não foi possível enviar a imagem para o R2.",
          );
          return null;
        }

        return payload.url;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Erro inesperado ao enviar a imagem.",
        );
        return null;
      } finally {
        setUploading(false);
      }
    },
    [folder],
  );

  return { uploadFile, uploading, error, clearError: () => setError(null) };
}
