"use client";

import { MoveHorizontal, Pause, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { DEFAULT_BURGER_LAYERS } from "../catalog";
import { useBurgerScene } from "../hooks/useBurgerScene";
import type { BurgerViewer3DProps } from "../types";
import { BurgerFallback2D } from "./BurgerFallback2D";
import { ViewerErrorBoundary } from "./ViewerErrorBoundary";

function BurgerCanvasStage({
  layers,
  title,
  imageUrl,
  heightClassName = "h-72 sm:h-80",
  interactive = true,
  showControls = true,
  paused = false,
  forceFallback = false,
  className,
}: BurgerViewer3DProps) {
  const effectiveLayers = layers.length > 0 ? layers : DEFAULT_BURGER_LAYERS;

  const {
    containerRef,
    reducedMotion,
    autoRotate,
    webglFailed,
    toggleAutoRotate,
    replayDrop,
  } = useBurgerScene({
    layers: effectiveLayers,
    interactive,
    paused,
    disabled: forceFallback,
  });

  const showFallback = forceFallback || webglFailed;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)]",
        "bg-[radial-gradient(circle_at_50%_40%,rgba(232,93,42,0.18),rgba(20,17,14,0.96)_72%)]",
        heightClassName,
        className,
      )}
    >
      {showFallback ? (
        <BurgerFallback2D
          layers={effectiveLayers}
          title={title}
          imageUrl={imageUrl}
          reason={
            webglFailed
              ? "Modo 3D indisponível neste dispositivo — o cardápio segue funcionando normalmente."
              : undefined
          }
        />
      ) : (
        <>
          <div
            ref={containerRef}
            role="img"
            aria-label={
              title
                ? `Modelo 3D interativo do lanche ${title}`
                : "Modelo 3D interativo do hambúrguer"
            }
            className="h-full w-full"
          />

          {interactive ? (
            <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--border-subtle)] bg-[rgba(15,13,11,0.72)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] backdrop-blur-xs">
              <MoveHorizontal className="h-3.5 w-3.5 text-[var(--brand-accent)]" aria-hidden="true" />
              Arraste para girar
            </div>
          ) : null}

          {showControls ? (
            <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
              {!reducedMotion ? (
                <>
                  <button
                    type="button"
                    onClick={toggleAutoRotate}
                    aria-label={autoRotate ? "Pausar giro automático" : "Ativar giro automático"}
                    title={autoRotate ? "Pausar giro" : "Girar automaticamente"}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[rgba(15,13,11,0.78)] text-[var(--text-primary)] backdrop-blur-xs hover:bg-[var(--bg-surface-elevated)] cursor-pointer"
                  >
                    {autoRotate ? (
                      <Pause className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Play className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={replayDrop}
                    aria-label="Remontar camadas do lanche"
                    title="Remontar camadas"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[rgba(15,13,11,0.78)] text-[var(--text-primary)] backdrop-blur-xs hover:bg-[var(--bg-surface-elevated)] cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  </button>
                </>
              ) : (
                <span className="rounded-[var(--radius-full)] border border-[var(--border-subtle)] bg-[rgba(15,13,11,0.78)] px-2.5 py-1 text-[11px] text-[var(--text-muted)]">
                  Movimento reduzido
                </span>
              )}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

export function BurgerViewer3D(props: BurgerViewer3DProps) {
  const effectiveLayers =
    props.layers.length > 0 ? props.layers : DEFAULT_BURGER_LAYERS;

  return (
    <ViewerErrorBoundary
      fallback={
        <div
          className={cn(
            "relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]",
            props.heightClassName ?? "h-72 sm:h-80",
            props.className,
          )}
        >
          <BurgerFallback2D
            layers={effectiveLayers}
            title={props.title}
            imageUrl={props.imageUrl}
            reason="Visualizador 3D pausado por segurança — você pode pedir normalmente."
          />
        </div>
      }
    >
      <BurgerCanvasStage {...props} />
    </ViewerErrorBoundary>
  );
}
