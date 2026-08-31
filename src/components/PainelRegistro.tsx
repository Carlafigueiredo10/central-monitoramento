"use client";

import { Cartao, RotuloSecao } from "@/components/Base";
import { IconeAlerta, IconeCheque, IconePulso, IconeSeta } from "@/components/Icones";
import { dataHora } from "@/lib/formato";
import type { Alerta } from "@/lib/tipos";

export function PainelRegistro({
  salvando,
  confirmacao,
  erro,
  disparados,
  aoSalvar,
}: {
  salvando: boolean;
  confirmacao: string | null;
  erro: string | null;
  disparados: Alerta[];
  aoSalvar: () => void;
}) {
  return (
    <Cartao id="registrar" atraso={200} className="p-6 lg:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <RotuloSecao icone={<IconePulso className="h-3.5 w-3.5" />} cor="text-violeta">
            Registrar leitura
          </RotuloSecao>
          <p className="mt-3 text-sm leading-relaxed text-neutra">
            Salva a leitura atual no banco e executa as regras de alerta sobre os
            dados integrados.
          </p>
        </div>

        <button
          type="button"
          onClick={aoSalvar}
          disabled={salvando}
          className="group/botao inline-flex shrink-0 items-center justify-center gap-2.5 rounded-xl border border-violeta/45 bg-violeta/[0.14] px-6 py-3 text-sm font-semibold text-tinta transition duration-300 hover:border-violeta/70 hover:bg-violeta/[0.22] hover:shadow-halo disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:shadow-none"
        >
          {salvando ? "Salvando..." : "Salvar leitura"}
          <IconeSeta className="h-4 w-4 transition-transform duration-300 group-hover/botao:translate-x-1" />
        </button>
      </div>

      {(confirmacao || erro || disparados.length > 0) && (
        <div className="mt-6 space-y-2.5" aria-live="polite">
          {confirmacao && (
            <p className="flex items-center gap-2.5 rounded-xl border border-verde/25 bg-verde/[0.07] px-4 py-3 text-sm text-verde">
              <IconeCheque className="h-4 w-4 shrink-0" />
              {confirmacao}
            </p>
          )}

          {erro && (
            <p className="flex items-center gap-2.5 rounded-xl border border-laranja/30 bg-laranja/[0.07] px-4 py-3 text-sm text-laranja">
              <IconeAlerta className="h-4 w-4 shrink-0" />
              {erro}
            </p>
          )}

          {disparados.map((alerta) => (
            <div
              key={alerta.id}
              className="flex items-start gap-3 rounded-xl border-l-2 px-4 py-3.5"
              style={{
                borderLeftColor: alerta.tipo === "Cambio" ? "#FF6B6B" : "#FF982F",
                backgroundColor:
                  alerta.tipo === "Cambio"
                    ? "rgba(255,107,107,0.07)"
                    : "rgba(255,152,47,0.07)",
              }}
            >
              <IconeAlerta className="mt-0.5 h-4 w-4 shrink-0 text-laranja" />
              <p className="text-sm leading-relaxed text-tinta">
                <span className="font-semibold">Alerta de {alerta.tipo}:</span>{" "}
                <span className="text-neutra">{alerta.mensagem}</span>
                <span className="tabular mt-1 block text-[11px] text-apagada">
                  {dataHora(alerta.created_at)}
                </span>
              </p>
            </div>
          ))}
        </div>
      )}
    </Cartao>
  );
}
