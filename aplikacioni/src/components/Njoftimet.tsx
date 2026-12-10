"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

export type Njoftim = {
  id: string;
  kerkesaId: string;
  pergjigjja: "pranuar" | "refuzuar";
  lexuar: boolean;
  udhetimId: string;
  nisja: string;
  destinacioni: string;
};

type Props = { fillimisht: Njoftim[]; aktiv: boolean };

export default function Njoftimet({ fillimisht, aktiv }: Props) {
  const [njoftimet, caktoNjoftimet] = useState(fillimisht);
  const [toast, caktoToast] = useState("");
  const knownIds = useRef(new Set(fillimisht.map((n) => n.id)));
  const pollAktiv = useRef(false);
  const fshehToast = useRef<ReturnType<typeof setTimeout> | null>(null);
  const radhaToast = useRef<string[]>([]);
  const toastAktiv = useRef(false);

  const rilexo = useCallback(async (njoftimeTeReja: boolean) => {
    if (pollAktiv.current) return;
    pollAktiv.current = true;
    try {
      const response = await fetch("/api/njoftimet", { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as { njoftimet?: Njoftim[] };
      const teGjitha = data.njoftimet ?? [];
      const teReja = teGjitha.filter((n) => !knownIds.current.has(n.id));
      teGjitha.forEach((n) => knownIds.current.add(n.id));
      caktoNjoftimet(teGjitha);

      if (njoftimeTeReja && teReja.length && typeof window !== "undefined") {
        let idsTeNjoftuara = new Set<string>();
        try {
          idsTeNjoftuara = new Set(
            (window.sessionStorage.getItem("rideshare-toast-ids") ?? "").split(",").filter(Boolean),
          );
        } catch { /* This tab still deduplicates with knownIds if storage is unavailable. */ }
        const perToast = teReja.filter((n) => !idsTeNjoftuara.has(n.id));
        if (perToast.length) {
          perToast.forEach((n) => {
            idsTeNjoftuara.add(n.id);
            radhaToast.current.push(n.pergjigjja === "pranuar"
              ? "Shoferi e pranoi kërkesën tënde."
              : "Shoferi e refuzoi kërkesën tënde.");
          });
          try {
            window.sessionStorage.setItem("rideshare-toast-ids", [...idsTeNjoftuara].join(","));
          } catch { /* Keep the in-memory deduplication for this open page. */ }
          const shfaqRadhazi = () => {
            const mesazhi = radhaToast.current.shift();
            if (!mesazhi) {
              toastAktiv.current = false;
              caktoToast("");
              return;
            }
            toastAktiv.current = true;
            caktoToast(mesazhi);
            fshehToast.current = setTimeout(shfaqRadhazi, 5000);
          };
          if (!toastAktiv.current) shfaqRadhazi();
        }
      }
    } catch {
      // Lista e fundit mbetet e dukshme kur serveri nuk përgjigjet.
    } finally {
      pollAktiv.current = false;
    }
  }, []);

  useEffect(() => {
    if (!aktiv) return;
    let mbyllur = false;
    const poll = () => { if (!mbyllur) void rilexo(true); };
    // Load notifications after the page has rendered instead of waiting for
    // the database read during the root layout's server render.
    void rilexo(false);
    const timer = window.setInterval(poll, 5000);
    window.addEventListener("online", poll);
    return () => {
      mbyllur = true;
      window.clearInterval(timer);
      window.removeEventListener("online", poll);
      if (fshehToast.current) clearTimeout(fshehToast.current);
    };
  }, [aktiv, rilexo]);

  if (!aktiv) return null;
  const tePalexuara = njoftimet.filter((n) => !n.lexuar).length;
  return (
    <section className="notification-list" id="njoftimet" aria-labelledby="notification-title">
      <div className="notification-heading">
        <h2 id="notification-title">Njoftimet</h2>
        <span className="notification-count" aria-live="polite">{tePalexuara} të palexuara</span>
      </div>
      {toast && <p className="notification-toast" role="status" aria-live="polite">{toast}</p>}
      {njoftimet.length === 0 ? (
        <p className="notification-empty">Ende pa njoftime.</p>
      ) : njoftimet.map((n) => (
        <Link
          className={`notification-item ${n.lexuar ? "is-read" : "is-unread"}`}
          key={n.id}
          href={`/udhetimi/${encodeURIComponent(n.udhetimId)}/kerkesa/${encodeURIComponent(n.kerkesaId)}?njoftimi=${encodeURIComponent(n.id)}`}
        >
          <strong>{n.pergjigjja === "pranuar" ? "Shoferi e pranoi kërkesën" : "Shoferi e refuzoi kërkesën"}</strong>
          <span>Kërkesa #{n.kerkesaId} · {n.nisja} → {n.destinacioni}</span>
          <span>{n.lexuar ? "E lexuar" : "E re · Hap kërkesën"}</span>
        </Link>
      ))}
    </section>
  );
}
