import { NextResponse } from "next/server";
import { requireAdmin, safe } from "@/lib/admin";
import { updateUser, deleteUser, getUserById, getPack, createInvoice, addLog } from "@/lib/db";

export const runtime = "nodejs";

export const PATCH = safe(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Interdit" }, { status: 403 });
  const { id } = await ctx.params;
  const target = await getUserById(id);
  if (!target) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  // Un admin ne peut pas se retirer lui-même les droits (pour ne pas se bloquer hors du back-office).
  if (id === admin.id && body.role === "user") {
    return NextResponse.json({ error: "Vous ne pouvez pas retirer vos propres droits d'administrateur." }, { status: 400 });
  }
  // Activation « bénévole » : accès 12 mois offert, sans facture. Se déclenche uniquement
  // avec un passage à l'état actif ; l'activation payante normale reste inchangée.
  const benevole = body.benevole === true;

  const patch: Record<string, unknown> = {};
  if (body.status === "active" || body.status === "inactive") patch.status = body.status;
  if (body.plan === "mensuel" || body.plan === "annuel" || body.plan === null) patch.plan = body.plan;
  if (body.role === "admin" || body.role === "user") patch.role = body.role;
  if (typeof body.name === "string") patch.name = body.name;
  if (typeof body.blocked === "boolean") patch.blocked = body.blocked;

  const willActivate = patch.status === "active" && target.status !== "active";
  if (willActivate) {
    const d = new Date();
    patch.currentPeriodEnd = new Date(d.getFullYear() + 1, d.getMonth(), d.getDate()).toISOString();
    patch.paymentMethod = benevole ? "Bénévole" : "Activé par l'admin";
  }
  const u = await updateUser(id, patch);
  // Pas de facture pour un bénévole : accès offert.
  if (u && willActivate && !benevole) {
    const pack = await getPack(u.plan || "annuel");
    await createInvoice(u, pack?.price ?? 0, u.plan || "annuel", "paye");
  }
  await addLog(admin.email, benevole && willActivate ? "Membre activé (bénévole)" : "Membre modifié", `${target.email} → ${JSON.stringify(patch)}`);
  return NextResponse.json({ ok: true });
});

export const DELETE = safe(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Interdit" }, { status: 403 });
  const { id } = await ctx.params;
  if (id === admin.id) return NextResponse.json({ error: "Impossible de se supprimer soi-même." }, { status: 400 });
  const target = await getUserById(id);
  await deleteUser(id);
  await addLog(admin.email, "Membre supprimé", target?.email || id);
  return NextResponse.json({ ok: true });
});