import { NextResponse } from "next/server";

import { mensagemDeErro } from "@/lib/erros";
import { registrarLeitura } from "@/lib/persistencia";

export const dynamic = "force-dynamic";

/**
 * GET /api/cron — coleta diária automática, agendada pela Vercel (vercel.json).
 * Executa a mesma rotina do botão do painel: busca, trata, salva e avalia os
 * alertas. Protegida por CRON_SECRET, enviado pela Vercel como Bearer token.
 */
export async function GET(requisicao: Request) {
  const segredo = process.env.CRON_SECRET;
  const autorizacao = requisicao.headers.get("authorization");

  if (!segredo || autorizacao !== `Bearer ${segredo}`) {
    return NextResponse.json({ erro: "Acesso não autorizado." }, { status: 401 });
  }

  try {
    const { leitura, alertas } = await registrarLeitura();
    return NextResponse.json({
      executadoEm: new Date().toISOString(),
      leituraId: leitura.id,
      alertasGerados: alertas.length,
    });
  } catch (erro) {
    return NextResponse.json({ erro: mensagemDeErro(erro) }, { status: 500 });
  }
}
