import Link from "next/link";
import { notFound } from "next/navigation";
import { hapNjoftimin } from "@/lib/kerkesat";

export const dynamic = "force-dynamic";

export default async function DetajetEKerkeses({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; kerkesaId: string }>;
  searchParams: Promise<{ njoftimi?: string }>;
}) {
  const [{ id, kerkesaId }, { njoftimi }] = await Promise.all([params, searchParams]);
  if (!njoftimi) notFound();

  let kerkesa;
  try {
    kerkesa = await hapNjoftimin(njoftimi, kerkesaId, id);
  } catch {
    return (
      <main>
        <h1>Njoftimi nuk u shënua si i lexuar</h1>
        <p role="alert">Nuk morëm konfirmim nga serveri. Njoftimi mbetet i palexuar; provo përsëri.</p>
        <Link href="/#njoftimet">Kthehu te njoftimet</Link>
      </main>
    );
  }
  if (!kerkesa) notFound();

  return (
    <main className="request-detail-page">
      <Link href="/#njoftimet">← Kthehu te njoftimet</Link>
      <section className="request-detail-card" aria-labelledby="request-detail-title">
        <p className="request-label">KËRKESA #{kerkesa.kerkesaId} · UDHËTIMI {kerkesa.udhetimId}</p>
        <h1 id="request-detail-title">Përgjigjja e shoferit</h1>
        <p>{kerkesa.udhetarEmri} · {kerkesa.nisja} → {kerkesa.destinacioni} · {kerkesa.ora}</p>
        <p className={`request-status ${kerkesa.status === "pranuar" ? "is-accepted" : "is-rejected"}`}>
          {kerkesa.status === "pranuar" ? "U pranua" : "U refuzua"}
        </p>
        <p>Vende të lira: {kerkesa.vende}</p>
        <p role="status">Njoftimi #{kerkesa.njoftimId} u konfirmua nga serveri dhe u shënua si i lexuar.</p>
      </section>
    </main>
  );
}
