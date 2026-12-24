import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { getUserById, addLog } from "@/lib/db";
import { appUrl } from "@/lib/mailer";
import { stripe, stripeEnabled } from "@/lib/stripe";

export const runtime = "nodejs";

function siteOrigin(req: Request): string {
  const h = req.headers;
  const host = h.get("x-forwarded-host") || h.get("host");
  const proto = h.get("x-forwarded-proto") || (host && /^(localhost|127\.)/.test(host) ? "http" : "https");
  return host ? `${proto}://${host}` : new URL(req.url).origin;
}

// Portail client Stripe : l'abonné y résilie (fin de période), change de carte et voit ses factures Stripe.
// À activer une fois dans Stripe : Paramètres → Facturation → Portail client.
export async function POST(req: Request) {
  const uid = await getSessionUserId();
  if (!uid) return NextResponse.json({ error: "Non connecté." }, { status: 401 });
  const user = await getUserById(uid);
  if (!user) return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });
  if (!stripeEnabled || !stripe || !user.stripeCustomerId) {
    return NextResponse.json(
      { error: "Pour gérer ou résilier votre abonnement, écrivez-nous à abo@pointchablais.ch." },
      { status: 400 },
    );
  }
  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${appUrl(siteOrigin(req))}/espace`,
    });
    await addLog(user.email, "Portail Stripe", "Ouverture du portail client");
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[portal] erreur Stripe :", err);
    return NextResponse.json(
      { error: "Le portail de gestion est momentanément indisponible. Écrivez-nous à abo@pointchablais.ch." },
      { status: 502 },
    );
  }
}
