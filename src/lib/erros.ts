/**
 * Erro cuja mensagem já foi escrita para ser lida pelo usuário final.
 * As rotas só repassam mensagens desta classe; qualquer outra falha vira uma
 * mensagem genérica, para que nenhum detalhe interno chegue ao navegador.
 */
export class ErroAmigavel extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "ErroAmigavel";
  }
}

export const MENSAGEM_GENERICA =
  "Não foi possível carregar os dados agora. Tente novamente.";

/** Converte qualquer falha em uma mensagem segura para exibição. */
export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof ErroAmigavel) return erro.message;
  console.error("[central-monitoramento]", erro);
  return MENSAGEM_GENERICA;
}
