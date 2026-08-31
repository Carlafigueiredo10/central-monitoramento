import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { ErroAmigavel } from "@/lib/erros";

export const TABELA_LEITURAS = "hl_leituras";
export const TABELA_ALERTAS = "hl_alertas";

/**
 * Cliente do Supabase para uso exclusivo no servidor.
 *
 * A service_role key nunca é exposta ao navegador: ela vive apenas em variável
 * de ambiente do servidor e é enviada pela biblioteca como Bearer token em
 * toda requisição à API do Supabase.
 */
export function clienteServidor(): SupabaseClient {
  const url = process.env.SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !chave) {
    throw new ErroAmigavel("O serviço está indisponível no momento. Tente novamente.");
  }

  return createClient(url, chave, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
