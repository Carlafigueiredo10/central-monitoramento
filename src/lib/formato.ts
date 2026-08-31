/** Formatação para exibição, no padrão brasileiro. */

export function numeroBr(valor: number, casas = 2): string {
  return valor.toFixed(casas).replace(".", ",");
}

export function dataHora(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR");
}

export function dataCurta(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
  });
}

export function horaCurta(iso: string): string {
  return new Date(iso).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
