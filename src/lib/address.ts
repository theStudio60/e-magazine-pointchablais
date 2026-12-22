// Adresse postale (livraison du journal papier).
// Stockée dans la colonne existante `users.address` au format « Rue, NPA Localité »
// (pas de migration). Les fonctions ci-dessous découpent / assemblent ce format.

export type PostalAddress = { street: string; zip: string; city: string };

/** Un pack contient le papier si sa clé contient « papier » (ex. papier-numerique). */
export function isPaperPack(key: string): boolean {
  return /papier/i.test(key || "");
}

/** « Rue du Bourg 1, 1880 Bex » → { street, zip, city }. Sinon tout va dans street. */
export function parseAddress(raw: string | null | undefined): PostalAddress {
  const s = (raw || "").trim();
  const m = s.match(/^(.*?),\s*(\d{4})\s+(.+)$/);
  if (m) return { street: m[1].trim(), zip: m[2], city: m[3].trim() };
  return { street: s, zip: "", city: "" };
}

export function formatAddress(a: PostalAddress): string {
  return `${a.street.trim()}, ${a.zip.trim()} ${a.city.trim()}`;
}

/** Retourne un message d'erreur, ou "" si l'adresse est complète (NPA suisse à 4 chiffres). */
export function validateAddress(a: Partial<PostalAddress> | null | undefined): string {
  const street = (a?.street || "").trim();
  const zip = (a?.zip || "").trim();
  const city = (a?.city || "").trim();
  if (!street || !zip || !city) return "Adresse de livraison incomplète (rue, NPA et localité).";
  if (!/^\d{4}$/.test(zip)) return "NPA invalide : 4 chiffres (ex. 1880).";
  if (street.length > 200 || city.length > 100) return "Adresse trop longue.";
  return "";
}
