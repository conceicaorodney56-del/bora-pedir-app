"use client";

import { useRef } from "react";
import Image from "next/image";
import { ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui";
import { useImageUpload } from "../hooks/useImageUpload";

interface ImageUploaderProps {
  tenantId: string;
  folder: "items" | "logos";
  label: string;
  value: string | null;
  onChange: (nextUrl: string | null) => void;
}

export function ImageUploader({
  tenantId,
  folder,
  label,
  value,
  onChange,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { uploadFile, uploading, error, clearError } = useImageUpload(
    tenantId,
    folder,
  );

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const url = await uploadFile(file);
    if (url) {
      onChange(url);
    }
    event.target.value = "";
  };

  return (
    <div className="space-y-2">
      <span className="block text-sm font-medium text-[var(--text-primary)]">
        {label}
      </span>

      <div className="flex flex-wrap items-center gap-4 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface-subtle)] p-3.5">
        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]">
          {value ? (
            <Image
              src={value}
              alt={label}
              fill
              sizes="80px"
              className="object-cover"
            />
          ) : (
            <ImagePlus
              className="h-6 w-6 text-[var(--text-muted)]"
              aria-hidden="true"
            />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-xs text-[var(--text-secondary)]">
            Formatos JPG, PNG ou WebP (máximo 3 MB).
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="sr-only"
              aria-label={`Selecionar arquivo para ${label}`}
            />
            <Button
              size="sm"
              variant="secondary"
              loading={uploading}
              onClick={() => {
                clearError();
                inputRef.current?.click();
              }}
            >
              {value ? "Trocar imagem" : "Enviar imagem"}
            </Button>

            {value ? (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onChange(null)}
                leftIcon={<Trash2 className="h-3.5 w-3.5" />}
              >
                Remover
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      {error ? (
        <p role="alert" className="text-xs text-[var(--status-danger)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
