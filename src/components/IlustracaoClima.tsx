/**
 * Ilustração atmosférica do cartão de clima.
 *
 * Desenhada à mão em SVG: gradientes radiais para o volume da lua, camadas de
 * nuvem com desfoque progressivo para dar profundidade, e uma máscara que
 * dissolve a arte na borda esquerda para ela se integrar ao cartão.
 *
 * Feita internamente de propósito — não depende de biblioteca de ícones nem de
 * arte de terceiros, então não há licença externa envolvida.
 */

type Cena = "limpo" | "nublado" | "nevoeiro" | "chuva" | "neve" | "tempestade";

/** Traduz a condição já em português para a cena correspondente. */
export function cenaDaCondicao(condicao: string): Cena {
  const texto = condicao.toLowerCase();
  if (texto.includes("limpo")) return "limpo";
  if (texto.includes("nevoeiro")) return "nevoeiro";
  if (texto.includes("tempestade")) return "tempestade";
  if (texto.includes("neve")) return "neve";
  if (texto.includes("chuva")) return "chuva";
  return "nublado";
}

/** Nuvem composta por círculos sobrepostos, com gradiente de cima para baixo. */
function Nuvem({
  x,
  y,
  escala,
  preenchimento,
  opacidade,
  filtro,
}: {
  x: number;
  y: number;
  escala: number;
  preenchimento: string;
  opacidade: number;
  filtro?: string;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${escala})`}
      opacity={opacidade}
      filter={filtro}
    >
      <path
        d="M12 44c-7 0-12-5.2-12-11.6 0-5.9 4.3-10.8 10-11.5 1.2-7.7 7.9-13.6 16-13.6 6.3 0 11.8 3.6 14.5 8.9 1.9-1.1 4.1-1.8 6.5-1.8 6.6 0 12.1 4.8 13.1 11 5.6 1 9.9 5.9 9.9 11.8C90 43.6 84.4 44 78 44H12Z"
        fill={preenchimento}
      />
      <ellipse cx="45" cy="42" rx="45" ry="4" fill={preenchimento} />
    </g>
  );
}

export function IlustracaoClima({ condicao }: { condicao: string }) {
  const cena = cenaDaCondicao(condicao);
  const mostraLua = cena === "limpo" || cena === "nublado";
  const mostraNuvens = cena !== "limpo";

  return (
    <svg
      viewBox="0 0 320 240"
      className="h-full w-full"
      aria-hidden
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        {/* Volume da lua: luz vindo do alto à esquerda. */}
        <radialGradient id="lua" cx="34%" cy="28%" r="76%">
          <stop offset="0%" stopColor="#F3F8FF" />
          <stop offset="38%" stopColor="#C8D9EC" />
          <stop offset="72%" stopColor="#7C93AD" />
          <stop offset="100%" stopColor="#33465C" />
        </radialGradient>

        {/* Halo em volta da lua. */}
        <radialGradient id="halo" cx="50%" cy="50%" r="50%">
          <stop offset="55%" stopColor="#BFD8F5" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#BFD8F5" stopOpacity="0" />
        </radialGradient>

        {/* Nuvem de trás: mais escura e fria. */}
        <linearGradient id="nuvemFundo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5A6E85" />
          <stop offset="100%" stopColor="#1B2836" />
        </linearGradient>

        {/* Nuvem do meio. */}
        <linearGradient id="nuvemMeio" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#93A8BF" />
          <stop offset="100%" stopColor="#2B3B4D" />
        </linearGradient>

        {/* Nuvem da frente: recebe a luz da lua na borda de cima. */}
        <linearGradient id="nuvemFrente" x1="0.2" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#DCE7F3" />
          <stop offset="45%" stopColor="#8DA2B8" />
          <stop offset="100%" stopColor="#3A4B5E" />
        </linearGradient>

        <filter id="desfoqueForte" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="desfoqueMedio" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id="desfoqueLeve" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.1" />
        </filter>

        {/* A arte desaparece na esquerda, onde ficam os números. */}
        <linearGradient id="dissolver" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000" />
          <stop offset="42%" stopColor="#777" />
          <stop offset="78%" stopColor="#fff" />
        </linearGradient>
        <mask id="mascara">
          <rect width="320" height="240" fill="url(#dissolver)" />
        </mask>
      </defs>

      <g mask="url(#mascara)">
        {mostraLua && (
          <g>
            <circle cx="232" cy="70" r="72" fill="url(#halo)" />
            <circle cx="232" cy="70" r="42" fill="url(#lua)" />
            {/* Crateras: sombras muito leves, só para quebrar a superfície lisa. */}
            <circle cx="219" cy="57" r="9" fill="#1F2E3E" opacity="0.13" />
            <circle cx="245" cy="80" r="12" fill="#1F2E3E" opacity="0.11" />
            <circle cx="222" cy="88" r="5.5" fill="#1F2E3E" opacity="0.1" />
            <circle cx="249" cy="55" r="4" fill="#1F2E3E" opacity="0.09" />
            <circle cx="234" cy="70" r="3" fill="#1F2E3E" opacity="0.08" />
            {/* Luz rasante na borda superior esquerda. */}
            <circle
              cx="232"
              cy="70"
              r="42"
              fill="none"
              stroke="#EAF3FF"
              strokeWidth="1"
              opacity="0.3"
            />
          </g>
        )}

        {mostraNuvens && (
          <>
            <Nuvem
              x={96}
              y={96}
              escala={1.5}
              preenchimento="url(#nuvemFundo)"
              opacidade={0.6}
              filtro="url(#desfoqueForte)"
            />
            <Nuvem
              x={172}
              y={112}
              escala={1.25}
              preenchimento="url(#nuvemMeio)"
              opacidade={0.85}
              filtro="url(#desfoqueMedio)"
            />
            <Nuvem
              x={118}
              y={140}
              escala={1.85}
              preenchimento="url(#nuvemFrente)"
              opacidade={0.95}
              filtro="url(#desfoqueLeve)"
            />
          </>
        )}

        {cena === "nevoeiro" && (
          <g opacity="0.4">
            {[150, 168, 186, 204].map((y, i) => (
              <rect
                key={y}
                x={110 + i * 8}
                y={y}
                width={190 - i * 14}
                height="3"
                rx="1.5"
                fill="#B9C9DA"
                opacity={0.5 - i * 0.08}
              />
            ))}
          </g>
        )}

        {(cena === "chuva" || cena === "tempestade") && (
          <g opacity="0.55">
            {[
              [150, 206],
              [176, 214],
              [202, 202],
              [228, 212],
              [254, 204],
            ].map(([x, y]) => (
              <line
                key={x}
                x1={x}
                y1={y}
                x2={x - 5}
                y2={y + 17}
                stroke="#8FB6DE"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ))}
          </g>
        )}

        {cena === "tempestade" && (
          <path
            d="M196 190l-16 26h13l-6 22 20-30h-13l8-18z"
            fill="#FFC04D"
            opacity="0.9"
          />
        )}

        {cena === "neve" && (
          <g opacity="0.7">
            {[
              [152, 208],
              [180, 219],
              [208, 205],
              [236, 216],
            ].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="2.6" fill="#DDEAF8" />
            ))}
          </g>
        )}
      </g>
    </svg>
  );
}
