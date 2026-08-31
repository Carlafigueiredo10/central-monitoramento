import type { Cambio, Clima, NovoAlerta } from "@/lib/tipos";

export const LIMITE_USD_PADRAO = 5.5;
export const LIMITE_CHUVA = 70;

/** Limite do dólar, configurável por variável de ambiente. */
export function limiteUsd(): number {
  const configurado = parseFloat(process.env.ALERTA_USD ?? "");
  return Number.isFinite(configurado) ? configurado : LIMITE_USD_PADRAO;
}

/** Formata um número no padrão monetário brasileiro (vírgula decimal). */
export function formatarReal(valor: number): string {
  return valor.toFixed(2).replace(".", ",");
}

/** Automação: aplica as regras de negócio sobre os dados já integrados. */
export function avaliarAlertas(clima: Clima, cambio: Cambio): NovoAlerta[] {
  const disparados: NovoAlerta[] = [];

  if (cambio.usd >= limiteUsd()) {
    disparados.push({
      tipo: "Cambio",
      mensagem: `Dólar acima do limite definido: R$ ${formatarReal(cambio.usd)}`,
    });
  }

  if (clima.chuvaProb >= LIMITE_CHUVA) {
    disparados.push({
      tipo: "Clima",
      mensagem: `Alta probabilidade de chuva hoje (${clima.chuvaProb}%) — risco para as entregas`,
    });
  }

  return disparados;
}
