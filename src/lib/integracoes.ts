import { ErroAmigavel } from "@/lib/erros";
import type { Cambio, Clima, Painel } from "@/lib/tipos";

const URL_CLIMA =
  "https://api.open-meteo.com/v1/forecast?latitude=-23.55&longitude=-46.63" +
  "&current=temperature_2m,weather_code&daily=precipitation_probability_max" +
  "&timezone=America/Sao_Paulo&forecast_days=1";

const URL_CAMBIO = "https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL";

const URL_CAMBIO_CONTINGENCIA = "https://api.frankfurter.dev/v1/latest";

export const FONTE_PRINCIPAL = "AwesomeAPI";
export const FONTE_CONTINGENCIA = "Frankfurter";

/** Erro de integração com mensagem já pronta para o usuário final. */
export class ErroIntegracao extends ErroAmigavel {
  constructor(public servico: string) {
    super(`Não foi possível obter os dados de ${servico} agora.`);
    this.name = "ErroIntegracao";
  }
}

/** Cabeçalhos enviados às APIs públicas, identificando a aplicação. */
const CABECALHOS = {
  "User-Agent": "CentralDeMonitoramento/1.0 (projeto academico UniFECAF)",
  Accept: "application/json",
};

/**
 * Faz a requisição e devolve o JSON, registrando no log do servidor a causa
 * real de qualquer falha — o usuário recebe apenas a mensagem tratada.
 */
async function obterJson(url: string, servico: string): Promise<any> {
  try {
    const resposta = await fetch(url, { cache: "no-store", headers: CABECALHOS });
    if (!resposta.ok) {
      const corpo = await resposta.text().catch(() => "");
      console.error(
        `[integracao:${servico}] HTTP ${resposta.status} ${resposta.statusText} — ${corpo.slice(0, 300)}`,
      );
      throw new ErroIntegracao(servico);
    }
    return await resposta.json();
  } catch (causa) {
    if (causa instanceof ErroIntegracao) throw causa;
    console.error(`[integracao:${servico}] falha na requisição`, causa);
    throw new ErroIntegracao(servico);
  }
}

function arredondar(valor: number, casas: number): number {
  const fator = 10 ** casas;
  return Math.round(valor * fator) / fator;
}

/** Traduz o código WMO da Open-Meteo para uma descrição em português. */
export function descreverTempo(codigo: number): string {
  if (codigo === 0) return "Céu limpo";
  if (codigo >= 1 && codigo <= 3) return "Parcialmente nublado";
  if (codigo === 45 || codigo === 48) return "Nevoeiro";
  if (codigo >= 51 && codigo <= 67) return "Chuva";
  if (codigo >= 71 && codigo <= 77) return "Neve";
  if (codigo >= 80 && codigo <= 82) return "Pancadas de chuva";
  if (codigo >= 85 && codigo <= 86) return "Neve";
  if (codigo >= 95 && codigo <= 99) return "Tempestade";
  return "Indefinido";
}

/** Clima atual em São Paulo (Open-Meteo, API pública sem chave). */
export async function buscarClima(): Promise<Clima> {
  const dados = await obterJson(URL_CLIMA, "clima");

  const temperatura = Number(dados?.current?.temperature_2m);
  const codigo = Number(dados?.current?.weather_code);
  const probabilidade = Number(dados?.daily?.precipitation_probability_max?.[0] ?? 0);

  if (!Number.isFinite(temperatura)) throw new ErroIntegracao("clima");

  // A Open-Meteo pode devolver null na probabilidade de chuva: tratamos como 0%.
  const chuvaProb = Number.isFinite(probabilidade)
    ? Math.min(100, Math.max(0, Math.round(probabilidade)))
    : 0;

  return {
    temperatura: arredondar(temperatura, 1),
    condicao: descreverTempo(Number.isFinite(codigo) ? codigo : -1),
    chuvaProb,
  };
}

/**
 * Cotações pela fonte principal (AwesomeAPI).
 * Os valores chegam como texto e precisam ser convertidos.
 */
async function cambioPelaFontePrincipal(): Promise<Cambio> {
  const dados = await obterJson(URL_CAMBIO, "câmbio");

  // A AwesomeAPI devolve os valores como string: convertemos e arredondamos.
  const usd = parseFloat(dados?.USDBRL?.bid);
  const eur = parseFloat(dados?.EURBRL?.bid);

  if (!Number.isFinite(usd) || !Number.isFinite(eur)) throw new ErroIntegracao("câmbio");

  return { usd: arredondar(usd, 2), eur: arredondar(eur, 2), fonte: FONTE_PRINCIPAL };
}

/**
 * Cotações pela fonte de contingência (Frankfurter), consultada quando a fonte
 * principal está indisponível. Cada moeda é uma consulta, feitas em paralelo.
 */
async function cambioPelaContingencia(): Promise<Cambio> {
  const [dolar, euro] = await Promise.all([
    obterJson(`${URL_CAMBIO_CONTINGENCIA}?base=USD&symbols=BRL`, "câmbio (contingência)"),
    obterJson(`${URL_CAMBIO_CONTINGENCIA}?base=EUR&symbols=BRL`, "câmbio (contingência)"),
  ]);

  const usd = Number(dolar?.rates?.BRL);
  const eur = Number(euro?.rates?.BRL);

  if (!Number.isFinite(usd) || !Number.isFinite(eur)) throw new ErroIntegracao("câmbio");

  return { usd: arredondar(usd, 2), eur: arredondar(eur, 2), fonte: FONTE_CONTINGENCIA };
}

/**
 * Cotações do dólar e do euro em reais.
 *
 * A fonte principal é a AwesomeAPI. O plano gratuito dela é limitado por IP, e
 * em produção o IP de saída é compartilhado — a cota pode chegar esgotada por
 * terceiros. Nesse caso a aplicação recorre a uma fonte de contingência em vez
 * de exibir erro, e registra qual das duas respondeu.
 */
export async function buscarCambio(): Promise<Cambio> {
  try {
    return await cambioPelaFontePrincipal();
  } catch {
    console.warn("[integracao:câmbio] fonte principal indisponível, usando contingência");
    return await cambioPelaContingencia();
  }
}

/** Consulta as duas APIs externas em paralelo e devolve o painel já tratado. */
export async function buscarPainel(): Promise<Painel> {
  const [clima, cambio] = await Promise.all([buscarClima(), buscarCambio()]);
  return { clima, cambio };
}
