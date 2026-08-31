import { NextResponse } from "next/server";

import { mensagemDeErro } from "@/lib/erros";
import { listarAlertas } from "@/lib/persistencia";

export const dynamic = "force-dynamic";

/** GET /api/alertas — últimos 5 alertas gerados pela automação. */
export async function GET() {
  try {
    const alertas = await listarAlertas(5);
    return NextResponse.json({ alertas });
  } catch (erro) {
    return NextResponse.json({ erro: mensagemDeErro(erro) }, { status: 500 });
  }
}
