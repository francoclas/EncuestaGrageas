"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

const fieldClasses =
  "w-full border-0 bg-transparent px-0.5 py-2 text-paper placeholder:text-placeholder outline-none";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "No pudimos iniciar sesión.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("No pudimos conectar con el servidor. Probá de nuevo.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-page-bg px-6 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="text-sm tracking-[0.2em] text-ink-muted uppercase">Grageas</p>
          <h1 className="mt-2 font-serif text-3xl text-gold">Panel de admin</h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-lg bg-card-bg px-6 py-8 sm:px-8"
          noValidate
        >
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-paper">
              Email
            </label>
            <div className="mt-1 border-b border-gold/30 transition-colors duration-200 focus-within:border-gold-active">
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={fieldClasses}
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-paper">
              Contraseña
            </label>
            <div className="mt-1 border-b border-gold/30 transition-colors duration-200 focus-within:border-gold-active">
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={fieldClasses}
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-gold px-6 py-3 text-sm font-medium text-ink transition hover:bg-gold-light disabled:opacity-60"
          >
            {isSubmitting ? "Ingresando..." : "Ingresar"}
          </button>
        </form>
      </div>
    </main>
  );
}
