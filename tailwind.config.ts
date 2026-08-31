import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        fundo: "#07111B",
        superficie: "#0B1622",
        elevado: "#0E1B29",
        tinta: "#F0F4F8",
        neutra: "#8C9BAB",
        apagada: "#7C8B9C",
        azul: "#4F7CFF",
        violeta: "#7257FF",
        verde: "#39E69D",
        laranja: "#FF982F",
        linha: "rgba(145,165,190,0.14)",
        linhaForte: "rgba(145,165,190,0.26)",
      },
      fontFamily: {
        sans: ["var(--fonte-inter)", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        rotulo: "0.14em",
      },
      boxShadow: {
        cartao: "0 20px 50px rgba(0,0,0,0.25)",
        halo: "0 0 0 1px rgba(114,87,255,0.18), 0 12px 40px rgba(79,124,255,0.14)",
      },
      borderRadius: {
        cartao: "18px",
      },
    },
  },
  plugins: [],
};

export default config;
