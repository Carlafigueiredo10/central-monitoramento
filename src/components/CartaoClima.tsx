"use client";

import { Aviso, Cartao, Esqueleto, RotuloSecao } from "@/components/Base";
import { IconeGota, IconeNuvem } from "@/components/Icones";
import { IlustracaoClima } from "@/components/IlustracaoClima";
import { numeroBr } from "@/lib/formato";
import type { Clima } from "@/lib/tipos";

/** Faixa de risco derivada da probabilidade de chuva, para colorir a barra. */
function risco(chuvaProb: number) {
  if (chuvaProb >= 70) return { cor: "#FF982F", texto: "Risco alto para as entregas" };
  if (chuvaProb >= 40) return { cor: "#4F7CFF", texto: "Atenção moderada" };
  return { cor: "#39E69D", texto: "Condição favorável" };
}

export function CartaoClima({
  clima,
  carregando,
  erro,
}: {
  clima: Clima | null;
  carregando: boolean;
  erro: string | null;
}) {
  return (
    <Cartao id="clima" atraso={80} className="p-6 lg:col-span-7 lg:p-8">
      {/* Cena atmosférica: acompanha a condição vinda da API. */}
      {clima && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-[62%] max-w-[420px] opacity-90 sm:block"
        >
          <IlustracaoClima condicao={clima.condicao} />
        </div>
      )}

      <div className="relative">
        <RotuloSecao icone={<IconeNuvem className="h-3.5 w-3.5" />}>
          Clima agora
        </RotuloSecao>

        {carregando && (
          <div className="mt-6 space-y-3">
            <Esqueleto className="h-16 w-56" />
            <Esqueleto className="h-4 w-40" />
            <Esqueleto className="h-2 w-full max-w-sm" />
          </div>
        )}

        {!carregando && erro && <Aviso>{erro}</Aviso>}

        {!carregando && !erro && clima && (
          <>
            <p className="tabular mt-5 text-[58px] font-medium leading-none tracking-tight text-tinta lg:text-[68px]">
              {numeroBr(clima.temperatura, 1)}
              <span className="ml-1 align-top text-2xl text-neutra lg:text-3xl">°C</span>
            </p>

            <p className="mt-3 text-lg text-neutra">{clima.condicao}</p>

            <div className="mt-7 max-w-md">
              <div className="flex items-end justify-between gap-4">
                <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-rotulo text-apagada">
                  <IconeGota className="h-3.5 w-3.5" />
                  Chance de chuva hoje
                </span>
                <span
                  className="tabular text-2xl font-semibold leading-none"
                  style={{ color: risco(clima.chuvaProb).cor }}
                >
                  {clima.chuvaProb}%
                </span>
              </div>

              <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className="relative h-full rounded-full transition-[width] duration-700"
                  style={{
                    width: `${clima.chuvaProb}%`,
                    background: `linear-gradient(90deg, ${risco(clima.chuvaProb).cor}66, ${risco(clima.chuvaProb).cor})`,
                  }}
                >
                  <span className="varrer absolute inset-y-0 w-8 bg-white/25 blur-[3px]" />
                </div>
              </div>

              <p className="mt-2.5 text-xs text-apagada">{risco(clima.chuvaProb).texto}</p>
            </div>
          </>
        )}
      </div>
    </Cartao>
  );
}
