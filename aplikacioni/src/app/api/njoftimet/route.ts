import { lexoNjoftimet } from "@/lib/kerkesat";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const njoftimet = await lexoNjoftimet();
    return Response.json({ njoftimet }, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch {
    return Response.json({ error: "Njoftimet nuk mund të lexohen tani." }, {
      status: 503, headers: { "Cache-Control": "no-store, max-age=0" },
    });
  }
}
