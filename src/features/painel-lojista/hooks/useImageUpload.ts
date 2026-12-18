"use client";

import { useCallback, useState } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB

export function useImageUpload(tenantId: string, folder: "items" | "logos") {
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
        const supabase = createBrowserSupabaseClient();
        const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const filePath = `${tenantId}/${folder}/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("menu-assets")
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) {
          setError(`Não foi possível enviar a imagem: ${uploadError.message}`);
          return null;
        }

        const { data } = supabase.storage
          .from("menu-assets")
          .getPublicUrl(filePath);

        return data.publicUrl;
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
    [folder, tenantId],
  );

  return { uploadFile, uploading, error, clearError: () => setError(null) };
}
