"use client";

import { useState } from "react";

// Ouvre le portail client Stripe (résiliation à la fin de la période, carte, factures).
export default function ManageButton({ cancelScheduled = false }: { cancelScheduled?: boolean }) {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function open() {
    if (loading) return;
    setLoading(true);
    setErr("");
    try {
      const r = await fetch("/api/account/portal", { method: "POST" });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.url) {
        window.location.href = d.url;
        return;
      }
      setErr(d.error || "Une erreur est survenue.");
    } catch {
      setErr("Une erreur est survenue.");
    }
    setLoading(false);
  }

  return (
    <div style={{ marginTop: 18 }}>
      <button className="btn btn-blue" onClick={open} disabled={loading} style={{ width: "100%" }}>
        {loading ? "Ouverture…" : cancelScheduled ? "Gérer ou réactiver mon abonnement" : "Gérer ou résilier mon abonnement"}
      </button>
      <p style={{ color: "var(--muted)", fontSize: 12.5, margin: "8px 0 0", textAlign: "center" }}>
        {cancelScheduled
          ? "Vous pouvez annuler la résiliation à tout moment avant cette date."
          : "La résiliation prend effet à la fin de la période payée."}
      </p>
      {err && <p style={{ color: "#b3261e", fontSize: 13.5, margin: "8px 0 0", textAlign: "center" }}>{err}</p>}
    </div>
  );
}
