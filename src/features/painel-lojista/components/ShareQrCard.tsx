"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { Check, Copy, Download, ExternalLink } from "lucide-react";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";

interface ShareQrCardProps {
  storeName: string;
  slug: string;
  publicUrl: string;
}

export function ShareQrCard({ storeName, slug, publicUrl }: ShareQrCardProps) {
  const [pngDataUrl, setPngDataUrl] = useState<string>("");
  const [svgMarkup, setSvgMarkup] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    async function generate() {
      const [png, svg] = await Promise.all([
        QRCode.toDataURL(publicUrl, {
          width: 480,
          margin: 2,
          color: { dark: "#0F0D0B", light: "#FFFFFF" },
        }),
        QRCode.toString(publicUrl, {
          type: "svg",
          margin: 2,
          color: { dark: "#0F0D0B", light: "#FFFFFF" },
        }),
      ]);
      if (active) {
        setPngDataUrl(png);
        setSvgMarkup(svg);
      }
    }
    void generate();
    return () => {
      active = false;
    };
  }, [publicUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard indisponível
    }
  };

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qrcode-${slug}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          Link e QR Code
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Compartilhe o cardápio 3D da <strong>{storeName}</strong> na bio do
          Instagram, WhatsApp ou imprima nas mesas.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <Card className="md:col-span-7">
          <CardHeader>
            <CardTitle>Endereço público do cardápio</CardTitle>
            <CardDescription>
              Sempre atualizado assim que você altera itens, preços ou camadas
              3D.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                readOnly
                value={publicUrl}
                aria-label="Link público do cardápio"
                className="h-11 flex-1 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface-subtle)] px-3.5 text-sm text-[var(--text-primary)]"
              />
              <Button
                onClick={handleCopy}
                leftIcon={
                  copied ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )
                }
              >
                {copied ? "Copiado" : "Copiar link"}
              </Button>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Link
                href={`/${slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] px-4 text-sm font-semibold text-[var(--text-primary)] hover:bg-[rgba(247,241,232,0.06)]"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Abrir cardápio público
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-5">
          <CardHeader>
            <CardTitle>QR Code para mesas e balcão</CardTitle>
            <CardDescription>
              Alta resolução pronta para impressão.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <div className="flex h-52 w-52 items-center justify-center rounded-[var(--radius-lg)] bg-white p-3">
              {pngDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={pngDataUrl}
                  alt={`QR Code do cardápio ${storeName}`}
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="text-xs text-neutral-500">Gerando...</span>
              )}
            </div>

            <div className="flex w-full flex-wrap justify-center gap-2">
              {pngDataUrl ? (
                <a
                  href={pngDataUrl}
                  download={`qrcode-${slug}.png`}
                  className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-primary-fg)] hover:brightness-110"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Baixar PNG
                </a>
              ) : null}
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadSvg}
                disabled={!svgMarkup}
                leftIcon={<Download className="h-4 w-4" />}
              >
                Baixar SVG
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
