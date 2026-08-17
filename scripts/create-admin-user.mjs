// Crea el único usuario admin del panel usando la service role key.
// Alternativa a hacerlo a mano desde el Dashboard de Supabase
// (Authentication > Users > Add user > Create new user).
//
// Uso (Node 20.6+, para que --env-file cargue .env.local):
//   node --env-file=.env.local scripts/create-admin-user.mjs admin@ejemplo.com "contraseñaSegura123"

import { createClient } from "@supabase/supabase-js";

const [, , email, password] = process.argv;

if (!email || !password) {
  console.error(
    'Uso: node --env-file=.env.local scripts/create-admin-user.mjs "email@ejemplo.com" "contraseña"'
  );
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  console.error(
    "Faltan NEXT_PUBLIC_SUPABASE_URL y/o SUPABASE_SERVICE_ROLE_KEY en el entorno. Corré con --env-file=.env.local o exportalas antes."
  );
  process.exit(1);
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data, error } = await supabase.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
});

if (error) {
  console.error("No se pudo crear el usuario:", error.message);
  process.exit(1);
}

console.log("Usuario admin creado:", data.user.id, data.user.email);
