"use client";

import { useCallback, useEffect, useState } from "react";

import type { Alerta, Leitura, Painel } from "@/lib/tipos";

const ERRO_PADRAO = "Não foi possível carregar os dados agora. Tente novamente.";

function moeda(valor: number): string {
  return valor.toFixed(2).replace(".", ",");
}

function dataHora(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR");
}

async function buscarJson<T>(url: string, opcoes?: RequestInit): Promise<T> {
  const resposta = await fetch(url, opcoes);
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new Error(dados?.erro ?? ERRO_PADRAO);
  }
  return dados as T;
}

function Cartao({ children }: { children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      {children}
    </section>
  );
}

function TituloSecao({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
      {children}
    </h2>
  );
}

function Aviso({ children }: { children: React.ReactNode }) {
  return <p className="mt-3 text-sm text-slate-500">{children}</p>;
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

  const carregarPainel = useCallback(async () => {
    setCarregandoPainel(true);
    setErroPainel(null);
    try {
      setPainel(await buscarJson<Painel>("/api/painel"));
    } catch (erro) {
      setErroPainel(erro instanceof Error ? erro.message : ERRO_PADRAO);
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
      setErroAlertas(erro instanceof Error ? erro.message : ERRO_PADRAO);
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
      setErroLeituras(erro instanceof Error ? erro.message : ERRO_PADRAO);
    } finally {
      setCarregandoLeituras(false);
    }
  }, []);

  useEffect(() => {
    carregarPainel();
    carregarAlertas();
    carregarLeituras();
  }, [carregarPainel, carregarAlertas, carregarLeituras]);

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
      setErroSalvar(erro instanceof Error ? erro.message : ERRO_PADRAO);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-5 py-10">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Central de Monitoramento — Horizonte Log
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Clima em São Paulo e cotações do dólar e do euro em uma única tela, com
          alertas automáticos para a operação de entregas e importação.
        </p>
      </header>

      <div className="grid gap-6 sm:grid-cols-2">
        <Cartao>
          <TituloSecao>Clima agora</TituloSecao>
          {carregandoPainel && <Aviso>Carregando...</Aviso>}
          {!carregandoPainel && erroPainel && <Aviso>{erroPainel}</Aviso>}
          {!carregandoPainel && !erroPainel && painel && (
            <>
              <p className="mt-3 text-4xl font-semibold text-slate-900">
                {moeda(painel.clima.temperatura)} °C
              </p>
              <p className="mt-1 text-base text-slate-700">{painel.clima.condicao}</p>
              <p className="mt-3 text-sm text-slate-500">
                Chance de chuva hoje: {painel.clima.chuvaProb}%
              </p>
            </>
          )}
        </Cartao>

        <Cartao>
          <TituloSecao>Câmbio agora</TituloSecao>
          {carregandoPainel && <Aviso>Carregando...</Aviso>}
          {!carregandoPainel && erroPainel && <Aviso>{erroPainel}</Aviso>}
          {!carregandoPainel && !erroPainel && painel && (
            <dl className="mt-3 space-y-3">
              <div className="flex items-baseline justify-between">
                <dt className="text-sm text-slate-600">Dólar (USD)</dt>
                <dd className="text-2xl font-semibold text-slate-900">
                  R$ {moeda(painel.cambio.usd)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between">
                <dt className="text-sm text-slate-600">Euro (EUR)</dt>
                <dd className="text-2xl font-semibold text-slate-900">
                  R$ {moeda(painel.cambio.eur)}
                </dd>
              </div>
            </dl>
          )}
        </Cartao>
      </div>

      <Cartao>
        <TituloSecao>Registrar leitura</TituloSecao>
        <p className="mt-3 text-sm text-slate-600">
          Salva a leitura atual no banco e executa as regras de alerta sobre os
          dados integrados.
        </p>
        <button
          type="button"
          onClick={salvarLeitura}
          disabled={salvando}
          className="mt-4 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
        >
          {salvando ? "Salvando..." : "Salvar leitura"}
        </button>

        {confirmacao && (
          <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {confirmacao}
          </p>
        )}
        {erroSalvar && (
          <p className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {erroSalvar}
          </p>
        )}

        {disparados.length > 0 && (
          <div className="mt-4 space-y-2">
            {disparados.map((alerta) => (
              <div
                key={alerta.id}
                className={
                  alerta.tipo === "Cambio"
                    ? "rounded-lg border-l-4 border-rose-500 bg-rose-50 px-4 py-3 text-sm text-rose-900"
                    : "rounded-lg border-l-4 border-amber-500 bg-amber-50 px-4 py-3 text-sm text-amber-900"
                }
              >
                <strong className="font-semibold">Alerta de {alerta.tipo}:</strong>{" "}
                {alerta.mensagem}
              </div>
            ))}
          </div>
        )}
      </Cartao>

      <Cartao>
        <TituloSecao>Alertas recentes</TituloSecao>
        {carregandoAlertas && <Aviso>Carregando...</Aviso>}
        {!carregandoAlertas && erroAlertas && <Aviso>{erroAlertas}</Aviso>}
        {!carregandoAlertas && !erroAlertas && alertas.length === 0 && (
          <Aviso>Nenhum alerta registrado até agora.</Aviso>
        )}
        {!carregandoAlertas && !erroAlertas && alertas.length > 0 && (
          <ul className="mt-3 divide-y divide-slate-100">
            {alertas.map((alerta) => (
              <li key={alerta.id} className="py-3">
                <p className="text-sm text-slate-800">{alerta.mensagem}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {alerta.tipo} · {dataHora(alerta.created_at)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Cartao>

      <Cartao>
        <TituloSecao>Histórico</TituloSecao>
        {carregandoLeituras && <Aviso>Carregando...</Aviso>}
        {!carregandoLeituras && erroLeituras && <Aviso>{erroLeituras}</Aviso>}
        {!carregandoLeituras && !erroLeituras && leituras.length === 0 && (
          <Aviso>Nenhuma leitura salva até agora.</Aviso>
        )}
        {!carregandoLeituras && !erroLeituras && leituras.length > 0 && (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <th className="py-2 pr-4 font-medium">Data</th>
                  <th className="py-2 pr-4 font-medium">Temp.</th>
                  <th className="py-2 pr-4 font-medium">Condição</th>
                  <th className="py-2 pr-4 font-medium">Chuva</th>
                  <th className="py-2 pr-4 font-medium">USD</th>
                  <th className="py-2 font-medium">EUR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {leituras.map((leitura) => (
                  <tr key={leitura.id}>
                    <td className="whitespace-nowrap py-2 pr-4">
                      {dataHora(leitura.created_at)}
                    </td>
                    <td className="py-2 pr-4">{moeda(Number(leitura.temperatura))} °C</td>
                    <td className="py-2 pr-4">{leitura.condicao}</td>
                    <td className="py-2 pr-4">{leitura.chuva_prob}%</td>
                    <td className="py-2 pr-4">R$ {moeda(Number(leitura.usd))}</td>
                    <td className="py-2">R$ {moeda(Number(leitura.eur))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Cartao>

      <footer className="pt-2 text-center text-xs text-slate-500">
        Projeto acadêmico · UniFECAF · Carla Figueiredo
      </footer>
    </main>
  );
}
