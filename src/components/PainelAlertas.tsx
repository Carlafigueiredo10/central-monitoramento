"use client";

import { Aviso, Cartao, Esqueleto, RotuloSecao } from "@/components/Base";
import { IconeAlerta, IconeChevron } from "@/components/Icones";
import { dataHora } from "@/lib/formato";
import type { Alerta } from "@/lib/tipos";

export function PainelAlertas({
  alertas,
  carregando,
  erro,
}: {
  alertas: Alerta[];
  carregando: boolean;
  erro: string | null;
}) {
  return (
    <Cartao id="alertas" atraso={260} plano="secundario" className="p-6 lg:p-8">
      <RotuloSecao icone={<IconeAlerta className="h-3.5 w-3.5" />} cor="text-laranja">
        Alertas recentes
      </RotuloSecao>

      {carregando && (
        <div className="mt-6 space-y-4">
          <Esqueleto className="h-9 w-full" />
          <Esqueleto className="h-9 w-3/4" />
        </div>
      )}

      {!carregando && erro && <Aviso>{erro}</Aviso>}

      {!carregando && !erro && alertas.length === 0 && (
        <Aviso>Nenhum alerta registrado até agora.</Aviso>
      )}

      {!carregando && !erro && alertas.length > 0 && (
        <ul className="mt-4 divide-y divide-white/[0.045]">
          {alertas.map((alerta) => (
            <li
              key={alerta.id}
              className="group/linha -mx-3 flex items-center gap-4 rounded-lg px-3 py-3.5 transition duration-200 hover:bg-white/[0.028]"
            >
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: alerta.tipo === "Cambio" ? "#FF6B6B" : "#FF982F",
                }}
              />

              <div className="min-w-0 flex-1">
                <p className="text-sm leading-relaxed text-tinta">{alerta.mensagem}</p>
                <p className="tabular mt-1 text-[11px] text-apagada">
                  {alerta.tipo} • {dataHora(alerta.created_at)}
                </p>
              </div>

              <IconeChevron className="h-4 w-4 shrink-0 text-apagada/50 transition-transform duration-200 group-hover/linha:translate-x-[3px] group-hover/linha:text-neutra" />
            </li>
          ))}
        </ul>
      )}
    </Cartao>
  );
}
