"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registrationFormSchema, RegistrationFormInput } from "@/lib/validation";
import { COUNTRY_CODES, DEFAULT_COUNTRY_CODE } from "@/lib/countryCodes";

const fieldClasses =
  "w-full border-0 bg-transparent px-0.5 py-2 text-paper placeholder:text-placeholder outline-none";

export function AddRegistrationModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormInput>({
    resolver: zodResolver(registrationFormSchema),
    defaultValues: {
      name: "",
      contactChannel: "email",
      email: "",
      phoneCountryCode: DEFAULT_COUNTRY_CODE,
      phoneNumber: "",
      wantsCalendar: false,
    },
  });

  const contactChannel = watch("contactChannel");

  if (!open) return null;

  async function onSubmit(values: RegistrationFormInput) {
    setSubmitError(null);

    const phone =
      values.contactChannel === "whatsapp"
        ? `${values.phoneCountryCode}${values.phoneNumber}`
        : "";

    try {
      const res = await fetch("/api/admin/registrations", {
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

      if (!res.ok) throw new Error("request failed");

      reset();
      onCreated();
      onClose();
    } catch {
      setSubmitError("No pudimos guardar el registro. Probá de nuevo.");
    }
  }

  function handleClose() {
    reset();
    setSubmitError(null);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md rounded-lg border border-gold/20 bg-card-bg p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <h3 className="font-serif text-lg text-paper">Agregar registro manual</h3>
        <p className="mt-1 text-sm text-paper-muted">
          Para cargar a alguien que confirmó por otro medio (llamada, mensaje directo, etc.). No
          se le envía ningún email ni WhatsApp.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-5" noValidate>
          <div>
            <label htmlFor="admin-reg-name" className="block text-sm font-medium text-paper">
              Nombre
            </label>
            <div className="mt-1 border-b border-gold/30 transition-colors duration-200 focus-within:border-gold-active">
              <input
                id="admin-reg-name"
                type="text"
                maxLength={120}
                {...register("name")}
                className={fieldClasses}
              />
            </div>
            {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>}
          </div>

          <fieldset>
            <legend className="block text-sm font-medium text-paper">Canal de contacto</legend>
            <div className="mt-2 flex gap-2.5" role="group" aria-label="Canal de contacto">
              {(
                [
                  { value: "email", label: "Email" },
                  { value: "whatsapp", label: "WhatsApp" },
                ] as const
              ).map((option) => {
                const active = contactChannel === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setValue("contactChannel", option.value, { shouldValidate: true })
                    }
                    className={`flex-1 cursor-pointer border px-3 py-2.5 text-center text-[13px] tracking-wide transition-all duration-200 ${
                      active
                        ? "border-gold-active bg-gold/[0.08] text-gold-active"
                        : "border-gold/30 bg-transparent text-paper-muted"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            {errors.contactChannel && (
              <p className="mt-1 text-sm text-red-400">{errors.contactChannel.message}</p>
            )}
          </fieldset>

          {contactChannel === "email" && (
            <div>
              <label htmlFor="admin-reg-email" className="block text-sm font-medium text-paper">
                Email
              </label>
              <div className="mt-1 border-b border-gold/30 transition-colors duration-200 focus-within:border-gold-active">
                <input
                  id="admin-reg-email"
                  type="email"
                  {...register("email")}
                  className={fieldClasses}
                />
              </div>
              {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>}
            </div>
          )}

          {contactChannel === "whatsapp" && (
            <div>
              <label htmlFor="admin-reg-phone" className="block text-sm font-medium text-paper">
                Teléfono
              </label>
              <div className="mt-1 flex items-stretch border-b border-gold/30 transition-colors duration-200 focus-within:border-gold-active">
                <select
                  {...register("phoneCountryCode")}
                  aria-label="Código de país"
                  className="shrink-0 border-r border-gold/30 bg-transparent py-2 pr-2 pl-0.5 text-paper outline-none [&>option]:bg-card-bg"
                >
                  {COUNTRY_CODES.map((country) => (
                    <option key={country.dial} value={country.dial}>
                      {country.flag} {country.dial}
                    </option>
                  ))}
                </select>
                <input
                  id="admin-reg-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={13}
                  {...register("phoneNumber")}
                  className={`${fieldClasses} pl-2`}
                />
              </div>
              {errors.phoneNumber && (
                <p className="mt-1 text-sm text-red-400">{errors.phoneNumber.message}</p>
              )}
            </div>
          )}

          <label
            htmlFor="admin-reg-wantsCalendar"
            className="group flex w-full cursor-pointer items-center gap-2.5 border border-gold/30 bg-transparent px-3 py-2.5 text-[13px] tracking-wide text-paper-muted transition-all duration-200 has-[:checked]:border-gold-active has-[:checked]:bg-gold/[0.08] has-[:checked]:text-gold-active"
          >
            <input
              id="admin-reg-wantsCalendar"
              type="checkbox"
              {...register("wantsCalendar")}
              className="sr-only"
            />
            <span className="flex-1 text-left">Quiere agregar a su calendario</span>
          </label>

          {submitError && <p className="text-sm text-red-400">{submitError}</p>}

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={handleClose}
              className="cursor-pointer rounded-full border border-gold/30 px-4 py-1.5 text-sm text-paper-muted transition-colors duration-200 hover:border-gold-active hover:text-gold-active"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer rounded-full bg-gold px-5 py-1.5 text-sm font-medium text-ink transition hover:bg-gold-light disabled:opacity-60"
            >
              {isSubmitting ? "Guardando..." : "Agregar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
