import * as THREE from "three";
import { BURGER_LAYERS } from "../catalog";
import type { BurgerLayerId } from "../types";
import { buildLayerMesh, buildServingBoard } from "./layer-builders";

interface AnimatedLayer {
  mesh: THREE.Group;
  targetY: number;
  startY: number;
  delayMs: number;
  durationMs: number;
  settled: boolean;
}

export interface SceneControllerOptions {
  container: HTMLElement;
  layers: BurgerLayerId[];
  reducedMotion: boolean;
  interactive: boolean;
  onContextLost?: () => void;
}

function easeOutBack(t: number): number {
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const material of materials) {
        if ("map" in material && material.map instanceof THREE.Texture) {
          material.map.dispose();
        }
        material.dispose();
      }
    }
  });
}

export class BurgerSceneController {
  private readonly container: HTMLElement;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly burgerRoot = new THREE.Group();
  private readonly resizeObserver: ResizeObserver;

  private animatedLayers: AnimatedLayer[] = [];
  private animationStartTime = 0;
  private rafId: number | null = null;
  private reducedMotion: boolean;
  private autoRotate: boolean;
  private paused = false;
  private disposed = false;

  // Estado de arraste e inércia
  private isDragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private velocityY = 0;
  private targetRotX = 0.22;

  constructor(options: SceneControllerOptions) {
    this.container = options.container;
    this.reducedMotion = options.reducedMotion;
    this.autoRotate = !options.reducedMotion;

    const width = Math.max(options.container.clientWidth, 240);
    const height = Math.max(options.container.clientHeight, 240);

    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    this.camera.position.set(0, 1.35, 5.4);
    this.camera.lookAt(0, 0.25, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    const canvas = this.renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    if (options.interactive) {
      canvas.style.touchAction = "none";
      canvas.style.cursor = "grab";
    }

    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      options.onContextLost?.();
    });

    options.container.innerHTML = "";
    options.container.appendChild(canvas);

    this.setupLights();
    this.scene.add(this.burgerRoot);
    this.burgerRoot.rotation.x = this.targetRotX;

    if (options.interactive) {
      this.bindPointerEvents(canvas);
    }

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(options.container);

    this.setLayers(options.layers);
    this.startLoop();
  }

  private setupLights(): void {
    const hemi = new THREE.HemisphereLight(0xfff4e2, 0x261a14, 1.05);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff2dc, 1.9);
    keyLight.position.set(3.5, 6.2, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.001;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf5a623, 0.95);
    rimLight.position.set(-4.0, 2.8, -3.5);
    this.scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xe85d2a, 0.45);
    fillLight.position.set(0, -2.5, 3.0);
    this.scene.add(fillLight);
  }

  private bindPointerEvents(canvas: HTMLCanvasElement): void {
    canvas.addEventListener("pointerdown", this.onPointerDown);
    canvas.addEventListener("pointermove", this.onPointerMove);
    canvas.addEventListener("pointerup", this.onPointerUp);
    canvas.addEventListener("pointercancel", this.onPointerUp);
    canvas.addEventListener("pointerleave", this.onPointerUp);
  }

  private onPointerDown = (event: PointerEvent): void => {
    this.isDragging = true;
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;
    this.velocityY = 0;
    this.renderer.domElement.style.cursor = "grabbing";
    this.renderer.domElement.setPointerCapture(event.pointerId);
  };

  private onPointerMove = (event: PointerEvent): void => {
    if (!this.isDragging) return;
    const dx = event.clientX - this.lastPointerX;
    const dy = event.clientY - this.lastPointerY;
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;

    this.burgerRoot.rotation.y += dx * 0.011;
    this.velocityY = dx * 0.006;
    this.targetRotX = Math.max(-0.28, Math.min(0.58, this.targetRotX + dy * 0.006));
  };

  private onPointerUp = (): void => {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.renderer.domElement.style.cursor = "grab";
  };

  public setLayers(layers: BurgerLayerId[]): void {
    while (this.burgerRoot.children.length > 0) {
      const child = this.burgerRoot.children[0];
      if (!child) break;
      this.burgerRoot.remove(child);
      disposeObject3D(child);
    }

    const totalHeight = layers.reduce(
      (sum, id) => sum + BURGER_LAYERS[id].height * 0.86,
      0,
    );
    const startOffsetY = -totalHeight * 0.45;

    const board = buildServingBoard();
    board.position.y = startOffsetY - 0.24;
    this.burgerRoot.add(board);

    let cursorY = startOffsetY;
    this.animatedLayers = layers.map((layerId, index) => {
      const spec = BURGER_LAYERS[layerId];
      const mesh = buildLayerMesh(layerId);
      const targetY = cursorY + spec.height * 0.5;
      cursorY += spec.height * 0.86;

      const startY = this.reducedMotion ? targetY : targetY + 2.8 + index * 0.42;
      mesh.position.y = startY;
      this.burgerRoot.add(mesh);

      return {
        mesh,
        targetY,
        startY,
        delayMs: index * 85,
        durationMs: 440,
        settled: this.reducedMotion,
      };
    });

    // Ajusta distância da câmera para lanches altos
    const zoomZ = Math.max(5.2, 4.2 + totalHeight * 0.95);
    this.camera.position.set(0, Math.min(1.85, 1.15 + totalHeight * 0.18), zoomZ);
    this.camera.lookAt(0, 0.15, 0);

    this.animationStartTime = performance.now();
    this.renderFrame(this.animationStartTime);
  }

  public replayDrop(): void {
    if (this.reducedMotion) return;
    this.animatedLayers.forEach((layer, index) => {
      layer.startY = layer.targetY + 2.8 + index * 0.42;
      layer.mesh.position.y = layer.startY;
      layer.settled = false;
    });
    this.animationStartTime = performance.now();
  }

  public setAutoRotate(enabled: boolean): void {
    this.autoRotate = enabled;
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
  }

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private startLoop(): void {
    const tick = (now: number) => {
      if (this.disposed) return;
      this.rafId = requestAnimationFrame(tick);
      if (this.paused) return;
      this.renderFrame(now);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private renderFrame(now: number): void {
    const elapsed = now - this.animationStartTime;

    for (const layer of this.animatedLayers) {
      if (layer.settled) continue;
      const localElapsed = elapsed - layer.delayMs;
      if (localElapsed <= 0) {
        layer.mesh.position.y = layer.startY;
        continue;
      }
      const progress = Math.min(1, localElapsed / layer.durationMs);
      const eased = easeOutBack(progress);
      layer.mesh.position.y =
        layer.startY + (layer.targetY - layer.startY) * eased;

      if (progress >= 1) {
        layer.mesh.position.y = layer.targetY;
        layer.settled = true;
      }
    }

    if (!this.isDragging) {
      if (Math.abs(this.velocityY) > 0.0005) {
        this.burgerRoot.rotation.y += this.velocityY;
        this.velocityY *= 0.92;
      } else if (this.autoRotate && !this.reducedMotion) {
        this.burgerRoot.rotation.y += 0.0065;
      }
    }

    this.burgerRoot.rotation.x += (this.targetRotX - this.burgerRoot.rotation.x) * 0.14;
    this.renderer.render(this.scene, this.camera);
  }

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    this.resizeObserver.disconnect();
    const canvas = this.renderer.domElement;
    canvas.removeEventListener("pointerdown", this.onPointerDown);
    canvas.removeEventListener("pointermove", this.onPointerMove);
    canvas.removeEventListener("pointerup", this.onPointerUp);
    canvas.removeEventListener("pointercancel", this.onPointerUp);
    canvas.removeEventListener("pointerleave", this.onPointerUp);

    disposeObject3D(this.scene);
    this.renderer.dispose();
    canvas.remove();
  }
}
