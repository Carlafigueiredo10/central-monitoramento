"use client";

import {
  IconeAlerta,
  IconeMoeda,
  IconeNuvem,
  IconePainel,
  IconePulso,
  IconeRelogio,
  Marca,
} from "@/components/Icones";

/**
 * Navegação da central.
 *
 * Cada item aponta para uma seção real desta página e destaca aquela que está
 * visível. Não há item decorativo: tudo o que é clicável leva a algum lugar.
 */
export const SECOES = [
  { id: "painel", rotulo: "Painel", Icone: IconePainel },
  { id: "clima", rotulo: "Clima", Icone: IconeNuvem },
  { id: "cambio", rotulo: "Câmbio", Icone: IconeMoeda },
  { id: "registrar", rotulo: "Registrar leitura", Icone: IconePulso },
  { id: "alertas", rotulo: "Alertas", Icone: IconeAlerta },
  { id: "historico", rotulo: "Histórico", Icone: IconeRelogio },
] as const;

export function BarraLateral({
  ativo,
  fonteCambio,
}: {
  ativo: string;
  fonteCambio: string | null;
}) {
  return (
    <nav
      aria-label="Seções da central"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-linha bg-fundo/90 backdrop-blur-md lg:inset-y-0 lg:right-auto lg:w-[76px] lg:border-r lg:border-t-0 lg:bg-[#07101A]"
    >
      <div className="flex items-center justify-around gap-1 px-2 py-2 lg:h-full lg:flex-col lg:justify-start lg:gap-2 lg:px-0 lg:py-5">
        <a
          href="#painel"
          aria-label="Horizonte Log — início do painel"
          className="hidden lg:mb-4 lg:block"
        >
          <Marca className="h-8 w-8" />
        </a>

        {SECOES.map(({ id, rotulo, Icone }) => {
          const selecionado = ativo === id;
          return (
            <a
              key={id}
              href={`#${id}`}
              aria-label={rotulo}
              aria-current={selecionado ? "true" : undefined}
              title={rotulo}
              className={`relative flex h-11 w-11 items-center justify-center rounded-xl border transition duration-200 ${
                selecionado
                  ? "border-violeta/40 bg-violeta/[0.16] text-tinta shadow-halo"
                  : "border-transparent text-apagada hover:border-linha hover:bg-white/[0.04] hover:text-neutra"
              }`}
            >
              <Icone className="h-[18px] w-[18px]" />
              {selecionado && (
                <span className="absolute -left-[1px] top-1/2 hidden h-5 w-[2px] -translate-y-1/2 rounded-full bg-violeta lg:block" />
              )}
            </a>
          );
        })}

        <div className="mt-auto hidden flex-col items-center gap-2 pb-1 lg:flex">
          <div
            className="flex h-11 w-11 flex-col items-center justify-center rounded-xl border border-linha bg-white/[0.03]"
            title={
              fonteCambio
                ? `Monitoramento ativo — câmbio via ${fonteCambio}`
                : "Monitoramento ativo"
            }
          >
            <span className="respirar h-1.5 w-1.5 rounded-full bg-verde" />
            <span className="mt-1 text-[8px] uppercase tracking-[0.1em] text-apagada">
              ativo
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
}
