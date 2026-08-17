export type CountryCode = {
  dial: string;
  label: string;
  flag: string;
};

// Uruguay primero porque es el default del formulario. Agregar más países acá
// cuando haga falta — no requiere tocar nada más.
export const COUNTRY_CODES: CountryCode[] = [
  { dial: "+598", label: "Uruguay", flag: "🇺🇾" },
  { dial: "+54", label: "Argentina", flag: "🇦🇷" },
  { dial: "+55", label: "Brasil", flag: "🇧🇷" },
  { dial: "+56", label: "Chile", flag: "🇨🇱" },
  { dial: "+34", label: "España", flag: "🇪🇸" },
  { dial: "+1", label: "Estados Unidos", flag: "🇺🇸" },
];

export const DEFAULT_COUNTRY_CODE = COUNTRY_CODES[0].dial;
