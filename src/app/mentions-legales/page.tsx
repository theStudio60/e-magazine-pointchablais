import LegalLayout from "@/components/legal-layout";
import { getSettings } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mentions légales- Le Point Chablais" };

// Le texte est saisi dans Admin → Paramètres → Mentions légales.
// Une ligne vide sépare deux paragraphes. Une ligne courte seule (ex. « Éditeur ») devient un titre.
export default async function Page() {
  const { site } = await getSettings();
  const blocks = (site.legalNotice || "")
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <LegalLayout title="Mentions légales">
      {blocks.length === 0 ? (
        <p>Les mentions légales seront publiées prochainement.</p>
      ) : (
        blocks.map((block, i) => {
          const lines = block.split("\n");
          const [first, ...rest] = lines;
          const isTitle = rest.length > 0 && first.length <= 60 && !/[.:@]/.test(first);
          return isTitle ? (
            <div key={i}>
              <h2>{first}</h2>
              <p>
                {rest.map((l, j) => (
                  <span key={j}>
                    {l}
                    {j < rest.length - 1 && <br />}
                  </span>
                ))}
              </p>
            </div>
          ) : (
            <p key={i}>
              {lines.map((l, j) => (
                <span key={j}>
                  {l}
                  {j < lines.length - 1 && <br />}
                </span>
              ))}
            </p>
          );
        })
      )}
    </LegalLayout>
  );
}
