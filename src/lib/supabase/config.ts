/**
 * Lee las variables de entorno y falla con un mensaje entendible si faltan.
 * Sin esto, Supabase tira "supabaseUrl is required", que no le dice a nadie
 * dónde está el problema.
 */
export function credenciales() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !clave) {
    throw new Error(
      "Faltan las variables de Supabase. Completá NEXT_PUBLIC_SUPABASE_URL y " +
        "NEXT_PUBLIC_SUPABASE_ANON_KEY en el archivo .env.local y reiniciá " +
        "`npm run dev`. Están explicadas en el paso 4 del README.",
    );
  }

  return { url, clave };
}
