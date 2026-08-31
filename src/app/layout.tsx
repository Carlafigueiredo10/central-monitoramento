import type { Metadata } from "next";
import { Inter } from "next/font/google";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--fonte-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Central de Monitoramento — Horizonte Log",
  description:
    "Central de inteligência operacional: clima, câmbio e risco de entrega em uma única tela, com alertas automáticos.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className="min-h-screen bg-fundo font-sans text-tinta antialiased">
        {children}
      </body>
    </html>
  );
}
