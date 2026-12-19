"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { setupFirstSuperAdminAction } from "@/lib/auth/actions";

export function FirstAdminSetupForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setFieldErrors({});
    setLoading(true);

    try {
      const result = await setupFirstSuperAdminAction({
        fullName,
        email,
        password,
      });
      if (result && !result.ok) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
      }
    } catch (err) {
      const digest =
        typeof err === "object" && err !== null && "digest" in err
          ? String((err as { digest?: unknown }).digest)
          : "";
      if (!digest.startsWith("NEXT_REDIRECT")) {
        setError("Não foi possível criar a conta inicial. Tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error ? (
        <div
          role="alert"
          className="rounded-[var(--radius-md)] border border-[rgba(224,82,82,0.35)] bg-[var(--status-danger-soft)] px-4 py-3 text-sm text-[#ffb3b3]"
        >
          {error}
        </div>
      ) : null}

      <Input
        label="Seu nome"
        required
        placeholder="Administrador Bora Pedir"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        error={fieldErrors.fullName?.[0]}
      />

      <Input
        label="E-mail do Super Admin"
        type="email"
        autoComplete="email"
        required
        placeholder="admin@suamarca.com.br"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={fieldErrors.email?.[0]}
      />

      <Input
        label="Senha"
        type="password"
        autoComplete="new-password"
        required
        placeholder="Mínimo 8 caracteres"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={fieldErrors.password?.[0]}
      />

      <Button
        type="submit"
        size="lg"
        loading={loading}
        leftIcon={<ShieldCheck className="h-4 w-4" />}
        className="w-full"
      >
        Criar conta Super Admin e entrar
      </Button>
    </form>
  );
}
