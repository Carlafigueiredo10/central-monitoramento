import { avaliarAlertas } from "@/lib/alertas";
import { ErroAmigavel } from "@/lib/erros";
import { buscarPainel } from "@/lib/integracoes";
import { clienteServidor, TABELA_ALERTAS, TABELA_LEITURAS } from "@/lib/supabase";
import type { Alerta, Leitura } from "@/lib/tipos";

/**
 * Busca os dados nas duas APIs externas, aplica as regras de alerta e grava
 * tudo no banco. Usada tanto pelo botão do painel quanto pelo cron diário —
 * os dados nunca vêm do cliente, são sempre coletados aqui no servidor.
 */
export async function registrarLeitura(): Promise<{ leitura: Leitura; alertas: Alerta[] }> {
  const { clima, cambio } = await buscarPainel();
  const supabase = clienteServidor();

  const { data: leitura, error: erroLeitura } = await supabase
    .from(TABELA_LEITURAS)
    .insert({
      temperatura: clima.temperatura,
      condicao: clima.condicao,
      chuva_prob: clima.chuvaProb,
      usd: cambio.usd,
      eur: cambio.eur,
    })
    .select()
    .single();

  if (erroLeitura || !leitura) {
    throw new ErroAmigavel("Não foi possível salvar a leitura no banco de dados.");
  }

  const disparados = avaliarAlertas(clima, cambio);
  if (disparados.length === 0) {
    return { leitura: leitura as Leitura, alertas: [] };
  }

  const { data: alertas, error: erroAlertas } = await supabase
    .from(TABELA_ALERTAS)
    .insert(disparados)
    .select();

  if (erroAlertas) {
    throw new ErroAmigavel("A leitura foi salva, mas os alertas não puderam ser registrados.");
  }

  return { leitura: leitura as Leitura, alertas: (alertas ?? []) as Alerta[] };
}

export async function listarLeituras(limite = 10): Promise<Leitura[]> {
  const supabase = clienteServidor();
  const { data, error } = await supabase
    .from(TABELA_LEITURAS)
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limite);

  if (error) throw new ErroAmigavel("Não foi possível consultar o histórico de leituras.");
  return (data ?? []) as Leitura[];
}

export async function listarAlertas(limite = 5): Promise<Alerta[]> {
  const supabase = clienteServidor();
  const { data, error } = await supabase
    .from(TABELA_ALERTAS)
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limite);

  if (error) throw new ErroAmigavel("Não foi possível consultar os alertas.");
  return (data ?? []) as Alerta[];
}
