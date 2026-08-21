import { z } from "zod";

// E.164-ish: código de país + número, con o sin "+", espacios y guiones tolerados en el input crudo.
const PHONE_REGEX = /^\+?[1-9]\d{7,14}$/;

export const registrationSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Ingresá tu nombre completo")
      .max(120, "El nombre es demasiado largo"),
    contactChannel: z.enum(["email", "whatsapp"], {
      message: "Elegí un canal de contacto",
    }),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Ingresá un email válido")
      .optional()
      .or(z.literal("")),
    phone: z
      .string()
      .trim()
      .transform((val) => val.replace(/[\s-]/g, ""))
      .optional()
      .or(z.literal("")),
    wantsCalendar: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.contactChannel === "email" && !data.email) {
      ctx.addIssue({
        code: "custom",
        path: ["email"],
        message: "El email es obligatorio para este canal",
      });
    }
    if (data.contactChannel === "whatsapp") {
      if (!data.phone) {
        ctx.addIssue({
          code: "custom",
          path: ["phone"],
          message: "El teléfono es obligatorio para este canal",
        });
      } else if (!PHONE_REGEX.test(data.phone)) {
        ctx.addIssue({
          code: "custom",
          path: ["phone"],
          message: "Incluí el código de país, ej: +54 9 11 1234-5678",
        });
      }
    }
  });

export type RegistrationInput = z.infer<typeof registrationSchema>;

// Schema del formulario en el cliente: el teléfono se captura como código de
// país + número por separado (mejor UX con el selector de país) y se
// concatenan en un solo string recién al mandarlo a /api/register, que sigue
// validando con `registrationSchema` de todas formas.
export const registrationFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Ingresá tu nombre completo")
      .max(120, "El nombre es demasiado largo"),
    contactChannel: z.enum(["email", "whatsapp"], {
      message: "Elegí un canal de contacto",
    }),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Ingresá un email válido")
      .optional()
      .or(z.literal("")),
    phoneCountryCode: z.string(),
    phoneNumber: z
      .string()
      .trim()
      .transform((val) => val.replace(/[\s-]/g, ""))
      .optional()
      .or(z.literal("")),
    wantsCalendar: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.contactChannel === "email" && !data.email) {
      ctx.addIssue({
        code: "custom",
        path: ["email"],
        message: "El email es obligatorio para este canal",
      });
    }
    if (data.contactChannel === "whatsapp") {
      if (!data.phoneNumber) {
        ctx.addIssue({
          code: "custom",
          path: ["phoneNumber"],
          message: "El teléfono es obligatorio para este canal",
        });
      } else if (!/^\d{6,13}$/.test(data.phoneNumber)) {
        ctx.addIssue({
          code: "custom",
          path: ["phoneNumber"],
          message: "Ingresá un número válido, sin el código de país",
        });
      }
    }
  });

export type RegistrationFormInput = z.infer<typeof registrationFormSchema>;

export const bulkDeleteSchema = z.object({
  ids: z.array(z.string().uuid()).min(1, "No se especificaron registros"),
});

export const emailConfigSchema = z.object({
  confirmationEmailBody: z.string().max(5000, "El mensaje es demasiado largo"),
});

export const reminderScheduleSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida"),
  enabled: z.boolean(),
});
