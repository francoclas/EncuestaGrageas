"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  registrationFormSchema,
  RegistrationFormInput,
} from "@/lib/validation";

// Estilo "línea" compartido por todos los inputs de texto del form: sin caja,
// solo un borde inferior dorado tenue que se ilumina al enfocar — consistente
// con el resto de la identidad visual (landing-grageas.html).
const fieldClasses =
  "w-full border-0 bg-transparent px-0.5 py-2 text-paper placeholder:text-placeholder outline-none";

// El selector de canal (Email / WhatsApp) y el teléfono están ocultos por
// ahora: el form público solo pide email. `contactChannel` queda fijo en
// "email" — el schema (compartido con el modal de alta manual del admin, que
// sí sigue soportando WhatsApp) no se tocó, solo se dejó de mostrar acá.
export function RegistrationForm() {
  const [result, setResult] = useState<
    | { status: "idle" }
    | { status: "success"; googleCalendarUrl: string | null }
    | { status: "error"; message: string }
  >({ status: "idle" });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormInput>({
    resolver: zodResolver(registrationFormSchema),
    defaultValues: {
      name: "",
      contactChannel: "email",
      email: "",
      phoneCountryCode: "",
      phoneNumber: "",
      wantsCalendar: false,
    },
  });

  async function onSubmit(values: RegistrationFormInput) {
    setResult({ status: "idle" });

    const phone =
      values.contactChannel === "whatsapp"
        ? `${values.phoneCountryCode}${values.phoneNumber}`
        : "";

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          contactChannel: values.contactChannel,
          email: values.email ?? "",
          phone,
          wantsCalendar: values.wantsCalendar,
        }),
      });

      if (!res.ok) {
        throw new Error("No pudimos guardar tu registro. Probá de nuevo en un momento.");
      }

      const data = await res.json();
      setResult({ status: "success", googleCalendarUrl: data.googleCalendarUrl ?? null });
    } catch (err) {
      setResult({
        status: "error",
        message: err instanceof Error ? err.message : "Algo salió mal.",
      });
    }
  }

  if (result.status === "success") {
    return (
      <div className="text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-blue/40 bg-blue/10 text-blue">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </span>
        <h2 className="mt-4 font-serif text-2xl text-paper">¡Listo, ya estás anotado!</h2>
        <p className="mt-3 text-paper-muted">
          Te vamos a avisar por el canal que elegiste a medida que se acerque la fecha.
        </p>
        <p className="mt-3 text-paper-muted">
          Si asistís en vehículo propio, te sugerimos notificarlo directamente al hotel con
          anticipación: contás con lugar de estacionamiento reservado y una tarifa preferencial
          para los invitados del evento.
        </p>
        {result.googleCalendarUrl && (
          <a
            href={result.googleCalendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-block rounded-full bg-gold px-6 py-3 text-sm font-medium text-ink transition hover:bg-gold-light"
          >
            Agregar a Google Calendar
          </a>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-paper">
          Nombre
        </label>
        <div className="mt-1 border-b border-gold/30 transition-colors duration-200 focus-within:border-gold-active">
          <input
            id="name"
            type="text"
            autoComplete="name"
            maxLength={120}
            {...register("name")}
            className={fieldClasses}
          />
        </div>
        {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>}
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-paper">
          Email
        </label>
        <div className="group mt-1 flex items-center gap-2 border-b border-gold/30 transition-colors duration-200 focus-within:border-gold-active">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            className="h-4 w-4 shrink-0 text-gold/50 transition-colors duration-200 group-focus-within:text-gold-active"
          >
            <rect x="3" y="5" width="18" height="14" rx="1" />
            <path d="M3 7l9 6 9-6" />
          </svg>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="tunombre@correo.com"
            {...register("email")}
            className={fieldClasses}
          />
        </div>
        {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>}
      </div>

      <label
        htmlFor="wantsCalendar"
        className="group flex w-full cursor-pointer items-center gap-2.5 border border-gold/30 bg-transparent px-3 py-3 text-[13px] tracking-wide text-paper-muted transition-all duration-200 has-[:checked]:border-gold-active has-[:checked]:bg-gold/[0.08] has-[:checked]:text-gold-active has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-active"
      >
        <input
          id="wantsCalendar"
          type="checkbox"
          {...register("wantsCalendar")}
          className="sr-only"
        />
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          className="h-4 w-4 shrink-0 text-gold/50 transition-colors duration-200 group-has-[:checked]:text-gold-active"
        >
          <rect x="3" y="4" width="18" height="18" rx="1" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
        <span className="flex-1 text-left">Agregar a mi calendario</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4 shrink-0 text-gold-active opacity-0 transition-opacity duration-200 group-has-[:checked]:opacity-100"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </label>

      {result.status === "error" && <p className="text-sm text-red-400">{result.message}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-full bg-gold px-6 py-3 text-sm font-medium text-ink transition hover:bg-gold-light disabled:opacity-60"
      >
        {isSubmitting ? "Enviando..." : "Confirmar mi lugar"}
      </button>
    </form>
  );
}
