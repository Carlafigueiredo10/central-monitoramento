import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Central de Monitoramento — Horizonte Log",
  description:
    "Painel que integra clima e câmbio em uma única tela, com alertas automáticos para a operação logística.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
