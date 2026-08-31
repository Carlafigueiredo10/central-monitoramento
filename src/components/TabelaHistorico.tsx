"use client";

import { Aviso, Cartao, Esqueleto, RotuloSecao } from "@/components/Base";
import { IconeGota, IconeNuvem, IconeRelogio } from "@/components/Icones";
import { dataHora, numeroBr } from "@/lib/formato";
import type { Leitura } from "@/lib/tipos";

export function TabelaHistorico({
  leituras,
  carregando,
  erro,
}: {
  leituras: Leitura[];
  carregando: boolean;
  erro: string | null;
}) {
  return (
    <Cartao id="historico" atraso={320} plano="secundario" className="p-6 lg:p-8">
      <RotuloSecao icone={<IconeRelogio className="h-3.5 w-3.5" />}>
        Histórico de leituras
      </RotuloSecao>

      {carregando && (
        <div className="mt-6 space-y-3">
          <Esqueleto className="h-8 w-full" />
          <Esqueleto className="h-8 w-full" />
          <Esqueleto className="h-8 w-5/6" />
        </div>
      )}

      {!carregando && erro && <Aviso>{erro}</Aviso>}

      {!carregando && !erro && leituras.length === 0 && (
        <Aviso>Nenhuma leitura salva até agora.</Aviso>
      )}

      {!carregando && !erro && leituras.length > 0 && (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[42rem] border-separate border-spacing-0 text-left">
            <thead>
              <tr className="text-[10px] uppercase tracking-rotulo text-apagada">
                <th className="border-b border-linha pb-3 pr-4 font-medium">Data</th>
                <th className="border-b border-linha pb-3 pr-4 text-right font-medium">
                  Temp.
                </th>
                <th className="border-b border-linha pb-3 pr-4 font-medium">Condição</th>
                <th className="border-b border-linha pb-3 pr-4 text-right font-medium">
                  Chuva
                </th>
                <th className="border-b border-linha pb-3 pr-4 text-right font-medium">
                  USD
                </th>
                <th className="border-b border-linha pb-3 text-right font-medium">EUR</th>
              </tr>
            </thead>

            <tbody className="text-sm">
              {leituras.map((leitura) => {
                const chuva = leitura.chuva_prob;
                return (
                  <tr
                    key={leitura.id}
                    className="transition-colors duration-200 hover:bg-white/[0.022]"
                  >
                    <td className="tabular whitespace-nowrap border-b border-white/[0.045] py-3.5 pr-4 text-neutra">
                      {dataHora(leitura.created_at)}
                    </td>

                    <td className="tabular border-b border-white/[0.045] py-3.5 pr-4 text-right font-medium text-tinta">
                      {numeroBr(Number(leitura.temperatura), 1)} °C
                    </td>

                    <td className="border-b border-white/[0.045] py-3.5 pr-4 text-neutra">
                      <span className="flex items-center gap-2">
                        <IconeNuvem className="h-3.5 w-3.5 shrink-0 text-apagada" />
                        {leitura.condicao}
                      </span>
                    </td>

                    <td className="tabular border-b border-white/[0.045] py-3.5 pr-4 text-right">
                      <span
                        className="inline-flex items-center gap-1.5"
                        style={{ color: chuva >= 70 ? "#FF982F" : "#8C9BAB" }}
                      >
                        <IconeGota className="h-3 w-3" />
                        {chuva}%
                      </span>
                    </td>

                    <td className="tabular border-b border-white/[0.045] py-3.5 pr-4 text-right text-verde/90">
                      {numeroBr(Number(leitura.usd))}
                    </td>

                    <td className="tabular border-b border-white/[0.045] py-3.5 text-right text-violeta/90">
                      {numeroBr(Number(leitura.eur))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Cartao>
  );
}
