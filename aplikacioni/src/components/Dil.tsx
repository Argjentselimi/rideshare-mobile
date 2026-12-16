"use client";

import { useState } from "react";

export default function Dil() {
  const [dukeDale, caktoDukeDale] = useState(false);
  const [gabim, caktoGabim] = useState(false);

  async function dil() {
    caktoDukeDale(true);
    caktoGabim(false);
    try {
      const { signOut } = await import("next-auth/react");
      await signOut({ callbackUrl: "/panel" });
    } catch {
      caktoDukeDale(false);
      caktoGabim(true);
    }
  }

  return (
    <>
      <button type="button" onClick={dil} disabled={dukeDale}>
        {dukeDale ? "Duke dalë…" : "Dil"}
      </button>
      {gabim && <p role="alert">Dalja dështoi. Provo përsëri.</p>}
    </>
  );
}
