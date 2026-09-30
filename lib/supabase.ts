import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const cle = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !cle) {
  throw new Error(
    'Variables NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY manquantes. ' +
      'Ajoute-les dans .env.local (en local) et dans les réglages du projet Vercel.'
  );
}

export const supabase = createClient(url, cle);