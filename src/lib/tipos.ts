export type Clima = {
  temperatura: number;
  condicao: string;
  chuvaProb: number;
};

export type Cambio = {
  usd: number;
  eur: number;
  /** Qual fonte de câmbio respondeu: a principal ou a de contingência. */
  fonte: string;
};

export type Painel = {
  clima: Clima;
  cambio: Cambio;
};

export type TipoAlerta = "Cambio" | "Clima";

export type NovoAlerta = {
  tipo: TipoAlerta;
  mensagem: string;
};

export type Alerta = NovoAlerta & {
  id: number;
  created_at: string;
};

export type Leitura = {
  id: number;
  created_at: string;
  temperatura: number;
  condicao: string;
  chuva_prob: number;
  usd: number;
  eur: number;
};
