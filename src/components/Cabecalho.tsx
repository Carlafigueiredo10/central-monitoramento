"use client";

import { Marca } from "@/components/Icones";
import { dataHora } from "@/lib/formato";

export function Cabecalho({ ultimaLeitura }: { ultimaLeitura: string | null }) {
  return (
    <header
      id="painel"
      className="surgir flex flex-col gap-6 pt-10 lg:flex-row lg:items-start lg:justify-between"
    >
      <div className="max-w-2xl">
        <div className="flex items-center gap-2.5">
          <Marca className="h-5 w-5 lg:hidden" />
          <span className="text-[11px] font-semibold uppercase tracking-rotulo text-azul">
            Horizonte Log
          </span>
        </div>

        <h1 className="mt-3 text-[32px] font-medium leading-[1.1] tracking-tight text-tinta sm:text-[38px] lg:text-[42px]">
          Central de Monitoramento
        </h1>

        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-neutra">
          Clima em São Paulo e cotações do dólar e do euro em uma única tela, com
          alertas automáticos para a operação de entregas e importação.
        </p>
      </div>

      <div className="shrink-0 rounded-cartao border border-linha bg-superficie/60 px-5 py-4 backdrop-blur-[2px]">
        <p className="text-[10px] uppercase tracking-rotulo text-apagada">
          Última leitura salva
        </p>
        {ultimaLeitura ? (
          <p className="tabular mt-1.5 flex items-center gap-2 text-sm text-verde">
            <span className="respirar h-1.5 w-1.5 rounded-full bg-verde" />
            {dataHora(ultimaLeitura)}
          </p>
        ) : (
          <p className="mt-1.5 text-sm text-apagada">—</p>
        )}
      </div>
    </header>
  );
}
