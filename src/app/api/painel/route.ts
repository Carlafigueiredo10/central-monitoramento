import { NextResponse } from "next/server";

import { mensagemDeErro } from "@/lib/erros";
import { buscarPainel } from "@/lib/integracoes";

// Dados de clima e câmbio mudam a todo momento: nunca servir de cache.
export const dynamic = "force-dynamic";

/** GET /api/painel — consulta as duas APIs externas em paralelo e trata os dados. */
export async function GET() {
  try {
    const painel = await buscarPainel();
    return NextResponse.json(painel);
  } catch (erro) {
    return NextResponse.json({ erro: mensagemDeErro(erro) }, { status: 502 });
  }
}
