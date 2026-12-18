"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BurgerSceneController } from "../engine/scene-controller";
import type { BurgerLayerId } from "../types";

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ??
      canvas.getContext("webgl") ??
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

export interface UseBurgerSceneOptions {
  layers: BurgerLayerId[];
  interactive: boolean;
  paused: boolean;
  disabled: boolean;
}

export function useBurgerScene({
  layers,
  interactive,
  paused,
  disabled,
}: UseBurgerSceneOptions) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<BurgerSceneController | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);

  const layersKey = layers.join("|");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => {
      setReducedMotion(media.matches);
      if (media.matches) {
        setAutoRotate(false);
      }
    };
    syncPreference();
    media.addEventListener("change", syncPreference);
    return () => media.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    if (disabled) return;
    const container = containerRef.current;
    if (!container) return;

    if (!detectWebGLSupport()) {
      setWebglFailed(true);
      return;
    }

    try {
      const controller = new BurgerSceneController({
        container,
        layers,
        reducedMotion,
        interactive,
        onContextLost: () => setWebglFailed(true),
      });
      controllerRef.current = controller;
      setWebglFailed(false);

      return () => {
        controller.dispose();
        controllerRef.current = null;
      };
    } catch {
      setWebglFailed(true);
      return undefined;
    }
    // Inicializa a cena quando muda modo reduzido, interatividade ou habilitação
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled, interactive, reducedMotion]);

  useEffect(() => {
    controllerRef.current?.setLayers(layers);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layersKey]);

  useEffect(() => {
    controllerRef.current?.setAutoRotate(autoRotate && !reducedMotion);
  }, [autoRotate, reducedMotion]);

  useEffect(() => {
    controllerRef.current?.setPaused(paused);
  }, [paused]);

  const toggleAutoRotate = useCallback(() => {
    setAutoRotate((prev) => !prev);
  }, []);

  const replayDrop = useCallback(() => {
    controllerRef.current?.replayDrop();
  }, []);

  return {
    containerRef,
    reducedMotion,
    autoRotate,
    webglFailed,
    toggleAutoRotate,
    replayDrop,
  };
}
