"use client";

import { Component, type ReactNode } from "react";

interface ViewerErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ViewerErrorBoundaryState {
  hasError: boolean;
}

export class ViewerErrorBoundary extends Component<
  ViewerErrorBoundaryProps,
  ViewerErrorBoundaryState
> {
  public override state: ViewerErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ViewerErrorBoundaryState {
    return { hasError: true };
  }

  public override componentDidCatch(): void {
    // Falha isolada no motor 3D — fallback 2D assume sem interromper o cardápio.
  }

  public override render(): ReactNode {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
