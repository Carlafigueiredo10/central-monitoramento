"use client";

import type { ReactNode } from "react";

/** Cartão padrão da central. Toda superfície de conteúdo usa este componente. */
export function Cartao({
  children,
  className = "",
  atraso = 0,
  id,
  plano = "primario",
}: {
  children: ReactNode;
  className?: string;
  atraso?: number;
  id?: string;
  /** Primário recebe mais luz; secundário recua para o fundo. */
  plano?: "primario" | "secundario";
}) {
  const luz =
    plano === "primario"
      ? "border-linha bg-superficie/[0.78]"
      : "border-linha/70 bg-superficie/[0.5]";

  return (
    <section
      id={id}
      style={{ "--atraso": `${atraso}ms` } as React.CSSProperties}
      className={`surgir group relative overflow-hidden rounded-cartao border shadow-cartao backdrop-blur-[2px] transition duration-300 hover:-translate-y-px hover:border-linhaForte ${luz} ${className}`}
    >
      {/* Fio de luz no topo: a borda superior recebe o brilho, as laterais não. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.13] to-transparent"
      />
      {children}
    </section>
  );
}

/** Rótulo de seção: maiúsculas, espaçado, com um ícone à esquerda. */
export function RotuloSecao({
  children,
  icone,
  cor = "text-azul",
  acao,
}: {
  children: ReactNode;
  icone?: ReactNode;
  cor?: string;
  acao?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <h2
        className={`flex items-center gap-2 text-[11px] font-semibold uppercase tracking-rotulo ${cor}`}
      >
        {icone && <span className="opacity-80">{icone}</span>}
        {children}
      </h2>
      {acao}
    </div>
  );
}

/** Mensagem de estado — carregando, erro ou lista vazia. */
export function Aviso({ children }: { children: ReactNode }) {
  return <p className="mt-4 text-sm text-neutra">{children}</p>;
}

/** Esqueleto de carregamento, para a tela não pular ao chegar o dado. */
export function Esqueleto({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-white/[0.055] ${className}`}
      aria-hidden
    />
  );
}

/**
 * Minigráfico de linha construído a partir de valores reais do histórico.
 * Não é desenhado quando há menos de três leituras — sem dado suficiente,
 * um traço decorativo apenas sugeriria uma tendência que não existe.
 */
export function Minigrafico({
  valores,
  cor,
  rotulo,
}: {
  valores: number[];
  cor: string;
  rotulo: string;
}) {
  if (valores.length < 3) return null;

  const largura = 96;
  const altura = 28;
  const minimo = Math.min(...valores);
  const maximo = Math.max(...valores);
  const amplitude = maximo - minimo || 1;

  const pontos = valores.map((valor, indice) => {
    const x = (indice / (valores.length - 1)) * largura;
    const y = altura - ((valor - minimo) / amplitude) * (altura - 4) - 2;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const [ultimoX, ultimoY] = pontos[pontos.length - 1].split(",");
  const idArea = `area-${rotulo.replace(/\W/g, "")}`;

  return (
    <svg
      viewBox={`0 0 ${largura} ${altura}`}
      className="h-7 w-24 overflow-visible"
      role="img"
      aria-label={`Variação das últimas ${valores.length} leituras de ${rotulo}`}
    >
      <defs>
        <linearGradient id={idArea} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={cor} stopOpacity="0.22" />
          <stop offset="100%" stopColor={cor} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points={`0,${altura} ${pontos.join(" ")} ${largura},${altura}`}
        fill={`url(#${idArea})`}
      />
      <polyline
        points={pontos.join(" ")}
        fill="none"
        stroke={cor}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.9"
      />
      <circle cx={ultimoX} cy={ultimoY} r="1.9" fill={cor} />
    </svg>
  );
}
