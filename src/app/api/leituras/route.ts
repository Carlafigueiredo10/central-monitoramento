import { NextResponse } from "next/server";

import { mensagemDeErro } from "@/lib/erros";
import { listarLeituras, registrarLeitura } from "@/lib/persistencia";

export const dynamic = "force-dynamic";

/** GET /api/leituras — últimas 10 leituras registradas. */
export async function GET() {
  try {
    const leituras = await listarLeituras(10);
    return NextResponse.json({ leituras });
  } catch (erro) {
    return NextResponse.json({ erro: mensagemDeErro(erro) }, { status: 500 });
  }
}

/**
 * POST /api/leituras — registra uma nova leitura.
 * O corpo da requisição é ignorado de propósito: o servidor refaz a busca nas
 * APIs externas, para que nenhum dado enviado pelo cliente entre no banco.
 */
export async function POST() {
  try {
    const resultado = await registrarLeitura();
    return NextResponse.json(resultado, { status: 201 });
  } catch (erro) {
    return NextResponse.json({ erro: mensagemDeErro(erro) }, { status: 500 });
  }
}
