"use client";

import { useEffect, useState } from "react";
import type { PostalAddress } from "@/lib/address";

export default function PayButton({
  plan,
  needsAddress = false,
  initialAddress = { street: "", zip: "", city: "" },
}: {
  plan: string;
  needsAddress?: boolean;
  initialAddress?: PostalAddress;
}) {
  const [agree, setAgree] = useState(false);
  const [addr, setAddr] = useState<PostalAddress>(initialAddress);
  const addrOk = !needsAddress || (addr.street.trim() !== "" && /^\d{4}$/.test(addr.zip.trim()) && addr.city.trim() !== "");
  const canPay = agree && addrOk;
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // Retour avec la flèche du navigateur depuis Stripe : la page est restaurée depuis le cache
  // avec le bouton encore sur « Redirection… ». On remet l'état à zéro.
  useEffect(() => {
    function onShow(e: PageTransitionEvent) {
      if (e.persisted) setLoading(false);
    }
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  async function pay() {
    if (!canPay || loading) return;
    setErr("");
    setLoading(true);
    try {
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(needsAddress ? { plan, address: addr } : { plan }),
      });
      const d = await r.json();
      if (!r.ok || !d.url) {
        setErr(d.error || "Impossible de démarrer le paiement.");
        setLoading(false);
        return;
      }
      window.location.href = d.url;
    } catch {
      setErr("Erreur réseau, réessayez.");
      setLoading(false);
    }
  }

  return (
    <div>
      {err && (
        <p style={{ color: "#b3261e", background: "#fdeceb", border: "1px solid #f6c9c4", padding: "10px 12px", borderRadius: 8, fontSize: 13.5, margin: "16px 0 0" }}>{err}</p>
      )}
      {needsAddress && (
        <fieldset style={{ border: 0, padding: 0, margin: "22px 0 0" }}>
          <legend style={{ fontWeight: 600, fontSize: 15, color: "var(--blue-ink)", marginBottom: 10 }}>Adresse de livraison du journal</legend>
          <label style={{ display: "block", fontSize: 13.5, marginBottom: 4 }} htmlFor="adr-rue">Rue et numéro</label>
          <input id="adr-rue" autoComplete="address-line1" required value={addr.street} onChange={(e) => setAddr({ ...addr, street: e.target.value })} placeholder="Rue du Bourg 1" style={FIELD} />
          <div style={{ display: "grid", gridTemplateColumns: "110px 1fr", gap: 10, marginTop: 10 }}>
            <div>
              <label style={{ display: "block", fontSize: 13.5, marginBottom: 4 }} htmlFor="adr-npa">NPA</label>
              <input id="adr-npa" autoComplete="postal-code" inputMode="numeric" maxLength={4} required value={addr.zip} onChange={(e) => setAddr({ ...addr, zip: e.target.value.replace(/\D/g, "") })} placeholder="1880" style={FIELD} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13.5, marginBottom: 4 }} htmlFor="adr-ville">Localité</label>
              <input id="adr-ville" autoComplete="address-level2" required value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} placeholder="Bex" style={FIELD} />
            </div>
          </div>
        </fieldset>
      )}
      <label className="cgv">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span>J&apos;ai lu et j&apos;accepte les <a href="/conditions-abonnement" target="_blank" rel="noreferrer">conditions d&apos;abonnement</a> et la <a href="/confidentialite" target="_blank" rel="noreferrer">politique de confidentialité</a>.</span>
      </label>
      <button className="btn btn-blue" onClick={pay} disabled={!canPay || loading} style={{ width: "100%", marginTop: 14, opacity: canPay ? 1 : 0.55 }}>
        {loading ? "Redirection…" : "Payer avec Stripe"}
      </button>
      <p style={{ color: "var(--muted)", fontSize: 12.5, textAlign: "center", margin: "12px 0 0" }}>
        Paiement sécurisé via Stripe · Visa, Mastercard
      </p>
    </div>
  );
}
const FIELD: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  border: "1px solid var(--line)",
  borderRadius: 8,
  fontSize: 15,
  fontFamily: "inherit",
};
