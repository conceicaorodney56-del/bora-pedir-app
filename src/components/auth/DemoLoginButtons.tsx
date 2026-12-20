"use client";

import { useState } from "react";
import { ShieldCheck, Store } from "lucide-react";
import { Button } from "@/components/ui";
import { enterDemoModeAction } from "@/lib/auth/actions";

export function DemoLoginButtons() {
  const [loadingRole, setLoadingRole] = useState<"owner" | "super_admin" | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  const handleEnter = async (role: "owner" | "super_admin") => {
    setError(null);
    setLoadingRole(role);
    try {
      const result = await enterDemoModeAction(role);
      if (result && !result.ok) {
        setError(result.error);
      }
    } catch (err) {
      const digest =
        typeof err === "object" && err !== null && "digest" in err
          ? String((err as { digest?: unknown }).digest)
          : "";
      if (!digest.startsWith("NEXT_REDIRECT")) {
        setError("Não foi possível abrir o modo demonstração.");
      }
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <div className="space-y-3">
      {error ? (
        <div
          role="alert"
          className="rounded-[var(--radius-md)] border border-[rgba(224,82,82,0.35)] bg-[var(--status-danger-soft)] px-4 py-3 text-sm text-[#ffb3b3]"
        >
          {error}
        </div>
      ) : null}

      <Button
        size="lg"
        className="w-full"
        loading={loadingRole === "owner"}
        disabled={loadingRole !== null}
        onClick={() => handleEnter("owner")}
        leftIcon={<Store className="h-4 w-4" />}
      >
        Testar Painel do Lojista (Brasa Blend)
      </Button>

      <Button
        size="lg"
        variant="secondary"
        className="w-full"
        loading={loadingRole === "super_admin"}
        disabled={loadingRole !== null}
        onClick={() => handleEnter("super_admin")}
        leftIcon={<ShieldCheck className="h-4 w-4" />}
      >
        Testar Painel Admin (Super Admin)
      </Button>
    </div>
  );
}
