"use client";

import { useState } from "react";
import { LogIn } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { signInAction } from "@/lib/auth/actions";

interface LoginFormProps {
  nextPath?: string;
  initialError?: string;
}

export function LoginForm({ nextPath, initialError }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setFieldErrors({});
    setLoading(true);

    try {
      const result = await signInAction({
        email,
        password,
        next: nextPath,
      });

      if (result && !result.ok) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
      }
    } catch (err) {
      // Next.js redirect() lança erro interno controlado; apenas erros reais exibem mensagem
      const digest =
        typeof err === "object" && err !== null && "digest" in err
          ? String((err as { digest?: unknown }).digest)
          : "";
      if (!digest.startsWith("NEXT_REDIRECT")) {
        setError("Não foi possível entrar agora. Tente novamente em instantes.");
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
        label="E-mail"
        type="email"
        autoComplete="email"
        required
        placeholder="voce@suahamburgueria.com.br"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={fieldErrors.email?.[0]}
      />

      <Input
        label="Senha"
        type="password"
        autoComplete="current-password"
        required
        placeholder="••••••••"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={fieldErrors.password?.[0]}
      />

      <Button
        type="submit"
        size="lg"
        loading={loading}
        leftIcon={<LogIn className="h-4 w-4" />}
        className="w-full"
      >
        Entrar no painel
      </Button>
    </form>
  );
}
