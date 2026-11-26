import { lexoGjendjenUdhetimit, refuzoKerkesen } from "@/lib/kerkesat";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string; kerkesaId: string }> },
) {
  const { id, kerkesaId } = await params;
  try {
    const rezultati = await refuzoKerkesen(id, kerkesaId);
    if (rezultati.rezultat === "hyr") return Response.json({ error: "Hyr në llogarinë e shoferit." }, { status: 401 });
    if (rezultati.rezultat === "ndaluar") return Response.json({ error: "Vetëm shoferi pronar mund ta refuzojë kërkesën." }, { status: 403 });
    if (rezultati.rezultat === "mungon") return Response.json({ error: "Kërkesa nuk u gjet." }, { status: 404 });
    const gjendja = await lexoGjendjenUdhetimit(id);
    return Response.json({ gjendja, message: rezultati.rezultat === "ishte_refuzuar" ? "Kërkesa ishte refuzuar më parë." : "Refuzimi u ruajt në server." }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch {
    return Response.json({ error: "Refuzimi nuk u ruajt. Provo përsëri." }, { status: 503 });
  }
}
