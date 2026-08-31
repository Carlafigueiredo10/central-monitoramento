"use client";

import { Aviso, Cartao, Esqueleto, Minigrafico, RotuloSecao } from "@/components/Base";
import { IconeMoeda } from "@/components/Icones";
import { numeroBr } from "@/lib/formato";
import type { Cambio, Leitura } from "@/lib/tipos";

function Moeda({
  sigla,
  nome,
  valor,
  cor,
  serie,
}: {
  sigla: string;
  nome: string;
  valor: number;
  cor: string;
  serie: number[];
}) {
  return (
    <div className="flex items-center gap-4 py-4">
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold"
        style={{ borderColor: `${cor}44`, backgroundColor: `${cor}14`, color: cor }}
      >
        {sigla === "USD" ? "$" : "€"}
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-sm text-tinta">{nome}</p>
        <p className="text-[11px] uppercase tracking-rotulo text-apagada">{sigla}</p>
      </div>

      <div className="hidden sm:block">
        <Minigrafico valores={serie} cor={cor} rotulo={sigla} />
      </div>

      <p className="tabular w-[7.5rem] text-right text-[30px] font-semibold leading-none text-tinta">
        <span className="mr-1 text-base font-normal text-neutra">R$</span>
        {numeroBr(valor)}
      </p>
    </div>
  );
}

export function CartaoCambio({
  cambio,
  leituras,
  carregando,
  erro,
}: {
  cambio: Cambio | null;
  leituras: Leitura[];
  carregando: boolean;
  erro: string | null;
}) {
  // O histórico chega do mais recente para o mais antigo; a curva lê ao contrário.
  const cronologico = [...leituras].reverse();
  const serieUsd = cronologico.map((leitura) => Number(leitura.usd));
  const serieEur = cronologico.map((leitura) => Number(leitura.eur));

  return (
    <Cartao id="cambio" atraso={140} className="flex flex-col p-6 lg:col-span-5 lg:p-8">
      <RotuloSecao icone={<IconeMoeda className="h-3.5 w-3.5" />}>
        Câmbio agora
      </RotuloSecao>

      {carregando && (
        <div className="mt-6 space-y-5">
          <Esqueleto className="h-10 w-full" />
          <Esqueleto className="h-10 w-full" />
        </div>
      )}

      {!carregando && erro && <Aviso>{erro}</Aviso>}

      {!carregando && !erro && cambio && (
        <>
          <div className="mt-2 divide-y divide-white/[0.05]">
            <Moeda
              sigla="USD"
              nome="Dólar"
              valor={cambio.usd}
              cor="#39E69D"
              serie={serieUsd}
            />
            <Moeda
              sigla="EUR"
              nome="Euro"
              valor={cambio.eur}
              cor="#7257FF"
              serie={serieEur}
            />
          </div>

          <p className="mt-auto pt-5 text-[11px] text-apagada">
            Fonte: {cambio.fonte}
            {serieUsd.length >= 3 && (
              <span className="text-apagada/70">
                {" "}
                · curva das últimas {serieUsd.length} leituras registradas
              </span>
            )}
          </p>
        </>
      )}
    </Cartao>
  );
}
