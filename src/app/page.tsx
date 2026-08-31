"use client";

import { useCallback, useEffect, useState } from "react";

import { BarraLateral, SECOES } from "@/components/BarraLateral";
import { Cabecalho } from "@/components/Cabecalho";
import { CartaoCambio } from "@/components/CartaoCambio";
import { CartaoClima } from "@/components/CartaoClima";
import { Orbitas } from "@/components/Icones";
import { PainelAlertas } from "@/components/PainelAlertas";
import { PainelRegistro } from "@/components/PainelRegistro";
import { TabelaHistorico } from "@/components/TabelaHistorico";
import { dataHora } from "@/lib/formato";
import type { Alerta, Leitura, Painel } from "@/lib/tipos";

const ERRO_PADRAO = "Não foi possível carregar os dados agora. Tente novamente.";

async function buscarJson<T>(url: string, opcoes?: RequestInit): Promise<T> {
  const resposta = await fetch(url, opcoes);
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new Error(dados?.erro ?? ERRO_PADRAO);
  }
  return dados as T;
}

function mensagem(erro: unknown): string {
  return erro instanceof Error ? erro.message : ERRO_PADRAO;
}

export default function Home() {
  const [painel, setPainel] = useState<Painel | null>(null);
  const [erroPainel, setErroPainel] = useState<string | null>(null);
  const [carregandoPainel, setCarregandoPainel] = useState(true);

  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [erroAlertas, setErroAlertas] = useState<string | null>(null);
  const [carregandoAlertas, setCarregandoAlertas] = useState(true);

  const [leituras, setLeituras] = useState<Leitura[]>([]);
  const [erroLeituras, setErroLeituras] = useState<string | null>(null);
  const [carregandoLeituras, setCarregandoLeituras] = useState(true);

  const [salvando, setSalvando] = useState(false);
  const [confirmacao, setConfirmacao] = useState<string | null>(null);
  const [erroSalvar, setErroSalvar] = useState<string | null>(null);
  const [disparados, setDisparados] = useState<Alerta[]>([]);

  const [secaoAtiva, setSecaoAtiva] = useState<string>("painel");

  const carregarPainel = useCallback(async () => {
    setCarregandoPainel(true);
    setErroPainel(null);
    try {
      setPainel(await buscarJson<Painel>("/api/painel"));
    } catch (erro) {
      setErroPainel(mensagem(erro));
    } finally {
      setCarregandoPainel(false);
    }
  }, []);

  const carregarAlertas = useCallback(async () => {
    setCarregandoAlertas(true);
    setErroAlertas(null);
    try {
      const dados = await buscarJson<{ alertas: Alerta[] }>("/api/alertas");
      setAlertas(dados.alertas);
    } catch (erro) {
      setErroAlertas(mensagem(erro));
    } finally {
      setCarregandoAlertas(false);
    }
  }, []);

  const carregarLeituras = useCallback(async () => {
    setCarregandoLeituras(true);
    setErroLeituras(null);
    try {
      const dados = await buscarJson<{ leituras: Leitura[] }>("/api/leituras");
      setLeituras(dados.leituras);
    } catch (erro) {
      setErroLeituras(mensagem(erro));
    } finally {
      setCarregandoLeituras(false);
    }
  }, []);

  useEffect(() => {
    carregarPainel();
    carregarAlertas();
    carregarLeituras();
  }, [carregarPainel, carregarAlertas, carregarLeituras]);

  // Destaca na navegação a seção que está visível na tela.
  useEffect(() => {
    const observador = new IntersectionObserver(
      (entradas) => {
        const visivel = entradas
          .filter((entrada) => entrada.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visivel) setSecaoAtiva(visivel.target.id);
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0.1, 0.5, 1] },
    );

    SECOES.forEach(({ id }) => {
      const elemento = document.getElementById(id);
      if (elemento) observador.observe(elemento);
    });

    return () => observador.disconnect();
  }, [carregandoPainel, carregandoLeituras]);

  async function salvarLeitura() {
    setSalvando(true);
    setConfirmacao(null);
    setErroSalvar(null);
    setDisparados([]);
    try {
      const dados = await buscarJson<{ leitura: Leitura; alertas: Alerta[] }>(
        "/api/leituras",
        { method: "POST" },
      );
      setConfirmacao(`Leitura salva em ${dataHora(dados.leitura.created_at)}.`);
      setDisparados(dados.alertas);
      await Promise.all([carregarLeituras(), carregarAlertas()]);
    } catch (erro) {
      setErroSalvar(mensagem(erro));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <div className="atmosfera" aria-hidden />
      <Orbitas className="orbitas hidden xl:block" />

      <BarraLateral ativo={secaoAtiva} fonteCambio={painel?.cambio.fonte ?? null} />

      <div className="relative z-10 lg:pl-[76px]">
        <div className="mx-auto w-full max-w-[1450px] px-5 pb-28 sm:px-8 lg:px-12 lg:pb-16">
          <Cabecalho ultimaLeitura={leituras[0]?.created_at ?? null} />

          <div className="mt-9 grid gap-6 lg:grid-cols-12">
            <CartaoClima
              clima={painel?.clima ?? null}
              carregando={carregandoPainel}
              erro={erroPainel}
            />
            <CartaoCambio
              cambio={painel?.cambio ?? null}
              leituras={leituras}
              carregando={carregandoPainel}
              erro={erroPainel}
            />
          </div>

          <div className="mt-6 space-y-6">
            <PainelRegistro
              salvando={salvando}
              confirmacao={confirmacao}
              erro={erroSalvar}
              disparados={disparados}
              aoSalvar={salvarLeitura}
            />

            <PainelAlertas
              alertas={alertas}
              carregando={carregandoAlertas}
              erro={erroAlertas}
            />

            <TabelaHistorico
              leituras={leituras}
              carregando={carregandoLeituras}
              erro={erroLeituras}
            />
          </div>

          <footer className="mt-12 border-t border-linha pt-6 text-center text-[11px] tracking-wide text-apagada">
            Projeto acadêmico · UniFECAF · Carla Figueiredo
          </footer>
        </div>
      </div>
    </>
  );
}
