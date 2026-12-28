import { getSettings, type Pack } from "@/lib/db";
import { isPaperPack } from "@/lib/address";

export const dynamic = "force-dynamic";

const HTML = `
<style>
  :root{
    --blue:#1c6b8c;--blue-deep:#124f68;--blue-ink:#0e3f53;
    --mauve:#9c6b91;--mauve-deep:#7d5074;--mauve-soft:#f4ecf2;
    --ink:#243138;--muted:#6a7d83;--gray:#e9eef0;--card:#fff;--line:#e5e9ea;
  }
  *{box-sizing:border-box}
  html{scroll-behavior:smooth}
  body{margin:0;background:var(--card);color:var(--ink);
    font-family:"Poppins",system-ui,sans-serif;line-height:1.6;-webkit-font-smoothing:antialiased}
  .wrap{max-width:1140px;margin:0 auto;padding-inline:30px}
  @media(max-width:620px){.wrap{padding-inline:18px}}
  a{color:inherit;text-decoration:none}
  @keyframes fade{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
  @keyframes floatCover{0%,100%{transform:rotate(-4deg) translateY(0)}50%{transform:rotate(-4deg) translateY(-10px)}}
  @keyframes shine{0%{background-position:-140% 0}60%,100%{background-position:240% 0}}
  .fade{animation:fade .7s ease both}
  .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;font-family:inherit;font-weight:600;font-size:15px;
    border:0;border-radius:6px;padding:14px 26px;cursor:pointer;position:relative;overflow:hidden;z-index:0;transition:transform .18s,box-shadow .18s}
  .btn:hover{transform:translateY(-2px)}

  /* header */
  header{position:sticky;top:0;z-index:20;background:rgba(255,255,255,.92);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
  .head{display:flex;align-items:center;justify-content:space-between;padding-block:15px}
  .head img{height:42px}
  .head .btn-login{background:linear-gradient(135deg,var(--blue) 0%,var(--blue-ink) 100%);color:#fff;border-radius:999px;
    padding:11px 24px 11px 18px;font-size:14.5px;box-shadow:0 10px 22px -10px rgba(14,63,83,.75)}
  .head .btn-login{white-space:nowrap;flex:0 0 auto}
  .head .btn-login svg{flex:0 0 auto}
  .head img{min-width:0;flex:0 1 auto}
  @media(max-width:420px){.head{gap:12px}.head img{height:34px}.head .btn-login{padding:9px 15px 9px 12px;font-size:13.5px;gap:6px}}
  .head .btn-login:hover{box-shadow:0 16px 28px -10px rgba(14,63,83,.85)}

  /* hero */
  .hero{position:relative;overflow:hidden;background:
    radial-gradient(120% 120% at 85% 10%,#1b6f92 0%,var(--blue-deep) 45%,var(--blue-ink) 100%);color:#eef5f7}
  .marks{position:absolute;inset:0;pointer-events:none;overflow:hidden;opacity:.13}
  .marks span{position:absolute;white-space:nowrap;font-weight:700;color:#fff;
    -webkit-text-stroke:1px rgba(255,255,255,.55);color:transparent;letter-spacing:.02em}
  .hero-in{position:relative;display:grid;grid-template-columns:1.08fr .92fr;gap:40px;align-items:center;padding-block:70px 78px}
  @media(max-width:880px){.hero-in{grid-template-columns:1fr;text-align:center;padding-block:48px 54px;gap:30px}}
  .hero .eye{display:inline-block;text-transform:uppercase;letter-spacing:.22em;font-size:11.5px;font-weight:600;
    color:#d8ecf2;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);
    padding:6px 14px;border-radius:999px;margin:0 0 20px}
  .hero h1{font-weight:700;font-size:clamp(32px,5vw,50px);line-height:1.08;margin:0 0 18px}
  .hero h1 b{color:#fff;font-weight:800}
  .hero p{color:#c8dde3;font-size:clamp(15.5px,1.8vw,18.5px);max-width:44ch;margin:0}
  @media(max-width:880px){.hero p{margin-inline:auto}}
  .cover-side{display:flex;justify-content:center}
  .stage{position:relative;width:min(360px,86%)}
  .stage .mag{width:100%;border-radius:6px;display:block;
    box-shadow:0 40px 70px -24px rgba(0,0,0,.65),0 0 0 1px rgba(255,255,255,.08);
    transform:rotate(-4deg);animation:floatCover 7s ease-in-out infinite}
  /* phone mockup- le magazine dans la poche */
  .phone{position:absolute;right:-38px;bottom:-34px;width:34%;aspect-ratio:9/19;
    background:#0e1418;border-radius:22px;padding:7px;
    box-shadow:0 26px 48px -18px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.12);
    transform:rotate(5deg);animation:floatPhone 7s ease-in-out infinite;z-index:2}
  .phone::before{content:"";position:absolute;top:9px;left:50%;transform:translateX(-50%);
    width:34%;height:5px;border-radius:6px;background:#2a343a;z-index:2}
  .phone .scr{width:100%;height:100%;border-radius:15px;overflow:hidden;background:#fff}
  .phone .scr img{width:100%;height:100%;object-fit:cover;object-position:top}
  /* badge flottant */
  .pill{position:absolute;left:-26px;top:22px;z-index:3;display:flex;align-items:center;gap:9px;
    background:rgba(255,255,255,.96);color:var(--blue-ink);border-radius:999px;padding:9px 15px 9px 11px;
    font-size:13px;font-weight:600;box-shadow:0 16px 30px -12px rgba(0,0,0,.5);
    animation:floatPill 6s ease-in-out infinite}
  .pill svg{flex:0 0 auto;color:var(--mauve)}
  @keyframes floatPhone{0%,100%{transform:rotate(5deg) translateY(0)}50%{transform:rotate(5deg) translateY(-12px)}}
  @keyframes floatPill{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
  @keyframes pulse{0%{transform:scale(.6);opacity:.9}100%{transform:scale(1.6);opacity:0}}
  @media(max-width:880px){.phone{right:-14px;bottom:-24px}.pill{left:-8px}.cover-side{margin-top:48px}}
  .hero{margin-bottom:-1px}
  .wave{display:block;width:100%;height:clamp(28px,6vw,48px);margin-top:-1px;margin-bottom:-2px}

  /* offres */
  .offres{background:var(--gray);padding:74px 30px 84px;position:relative}
  @media(max-width:620px){.offres{padding:56px 20px 64px}}
  .offres .kick{text-align:center;text-transform:uppercase;letter-spacing:.2em;font-size:12px;font-weight:600;color:var(--mauve);margin:0 0 10px}
  .offres h2{text-align:center;font-weight:700;font-size:clamp(26px,3.6vw,36px);color:var(--blue-ink);margin:0 0 8px}
  .offres .sub{text-align:center;color:var(--muted);margin:0 auto 46px;font-size:15.5px;max-width:46ch}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:26px;max-width:var(--gmax,820px);margin:0 auto;align-items:stretch}
  @media(max-width:680px){.grid{grid-template-columns:1fr;max-width:420px}}

  .card{background:var(--card);border-radius:18px;padding:36px 32px 34px;position:relative;
    border:1px solid #d3dce0;box-shadow:0 12px 30px -14px rgba(14,63,83,.28),0 2px 8px rgba(14,63,83,.08);
    display:flex;flex-direction:column;
    transition:transform .28s cubic-bezier(.2,.7,.2,1),box-shadow .28s,border-color .28s}
  .card:hover{transform:translateY(-10px);box-shadow:0 30px 55px -28px rgba(14,63,83,.4);border-color:transparent}
  .card .plan{font-weight:600;font-size:14px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin:0 0 14px}
  .card .price{display:flex;align-items:flex-end;gap:8px;margin:0 0 4px}
  .card .price .amt{font-weight:800;font-size:46px;line-height:1;color:var(--blue-ink)}
  .card .price .cur{font-weight:600;font-size:16px;color:var(--muted);margin-bottom:7px}
  .card .per{color:var(--muted);font-size:14px;margin:0 0 24px}
  .feats{list-style:none;margin:0 0 28px;padding:22px 0 0;border-top:1px solid var(--line);display:grid;gap:12px}
  .feats li{display:flex;align-items:center;gap:11px;font-size:14.8px;color:var(--ink)}
  .feats svg{flex:0 0 auto}
  .card .btn{width:100%;margin-top:auto}
  .btn-blue{background:var(--blue);color:#fff;box-shadow:0 10px 22px -12px rgba(28,107,140,.8)}
  .btn-blue::after{content:"";position:absolute;inset:0;z-index:-1;background:var(--blue-deep);transform:translateY(101%);transition:transform .25s}
  .btn-blue:hover::after{transform:translateY(0)}
  .btn-mauve{background:var(--mauve);color:#fff;box-shadow:0 10px 22px -12px rgba(156,107,145,.85)}
  .btn-mauve::after{content:"";position:absolute;inset:0;z-index:-1;background:var(--mauve-deep);transform:translateY(101%);transition:transform .25s}
  .btn-mauve:hover::after{transform:translateY(0)}

  /* illustration devices dans les formules */
  .illus{height:132px;display:flex;align-items:flex-end;justify-content:center;position:relative;margin:-4px 0 20px}
  .card:hover .dv-mon,.card:hover .dv-phone{transform:translateY(-6px)}
  .dv-mon,.dv-phone{transition:transform .3s cubic-bezier(.2,.7,.2,1)}
  .dv-mon{width:158px}
  .dv-mon .screen{border:6px solid #263036;border-radius:9px;overflow:hidden;aspect-ratio:16/10;background:#fff;
    box-shadow:0 14px 26px -14px rgba(14,63,83,.45)}
  .dv-mon .screen img{width:100%;height:100%;object-fit:cover;object-position:center}
  .dv-mon .stand{width:32px;height:13px;margin:0 auto;background:linear-gradient(#c3cbce,#98a2a6)}
  .dv-mon .base{width:74px;height:5px;margin:2px auto 0;background:#98a2a6;border-radius:3px}
  .dv-phone{width:58px;aspect-ratio:9/19;background:#0e1418;border-radius:11px;padding:3px;
    box-shadow:0 14px 24px -12px rgba(14,63,83,.55)}
  .dv-phone .s{width:100%;height:100%;border-radius:8px;overflow:hidden;background:#fff}
  .dv-phone .s img{width:100%;height:100%;object-fit:cover;object-position:center}
  .illus.duo .dv-phone{position:absolute;left:calc(50% + 32px);bottom:0;width:52px;z-index:2}
  .illus.duo .dv-mon{transform:translateX(-14px)}
  .card:hover .illus.duo .dv-mon{transform:translateX(-14px) translateY(-6px)}
  .illus .plus{position:absolute;left:calc(50% - 96px);bottom:34px;width:30px;height:30px;border-radius:50%;
    background:var(--mauve);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:19px;
    box-shadow:0 10px 20px -8px rgba(156,107,145,.9);z-index:3}

  /* formules groupées (modèle Riviera Chablais) : lignes durée / prix + un seul bouton */
  .card form{display:flex;flex-direction:column;flex:1;margin:0}
  .opts{list-style:none;margin:0 0 22px;padding:0;display:grid;gap:10px}
  .opt{display:flex;align-items:center;gap:12px;border:1px solid var(--line);border-radius:12px;padding:12px 14px;cursor:pointer;transition:border-color .2s,background .2s}
  .opt:hover{border-color:#b9c7cc}
  .opt input{accent-color:var(--blue);width:17px;height:17px;margin:0;flex:0 0 auto}
  .opt .d{flex:1;font-size:15px;color:var(--ink)}
  .opt .d small{display:block;color:var(--muted);font-size:12.5px}
  .opt .p{font-weight:700;font-size:17px;color:var(--blue-ink);white-space:nowrap}
  .opt:has(input:checked){border-color:var(--blue);background:#f2f8fa}
  .card.feat .opt:has(input:checked){border-color:var(--mauve);background:#faf4f8}
  .card.feat .opt input{accent-color:var(--mauve)}
  .card.feat .opt .p{color:var(--mauve-deep)}

  /* recommended */
  .card.feat{border:1.5px solid var(--mauve);box-shadow:0 24px 50px -30px rgba(125,80,116,.55)}
  .card.feat .amt{color:var(--mauve-deep)}
  .ribbon{position:absolute;top:-13px;left:50%;transform:translateX(-50%);
    background:linear-gradient(90deg,var(--mauve),var(--mauve-deep));color:#fff;font-weight:600;font-size:11.5px;
    letter-spacing:.08em;text-transform:uppercase;padding:7px 18px;border-radius:999px;
    box-shadow:0 8px 18px -8px rgba(125,80,116,.9);overflow:hidden}
  .ribbon::before{content:"";position:absolute;inset:0;
    background:linear-gradient(100deg,transparent 20%,rgba(255,255,255,.5) 50%,transparent 80%);
    background-size:220% 100%;animation:shine 3.6s ease-in-out infinite}

  /* footer */
  footer{background:#fff;border-top:1px solid var(--line);color:var(--muted)}
   .foot{display:flex;align-items:center;justify-content:space-between;gap:22px;flex-wrap:wrap;padding-block:26px}
  .foot .brand{display:flex;align-items:center;gap:14px}
  .foot .brand img{height:36px}
  .foot .brand span{font-size:13px;color:var(--muted)}
  .pays{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  .pay{background:#fff;border:1px solid var(--line);color:#4a5b61;font-size:11px;font-weight:600;letter-spacing:.02em;
    border-radius:6px;padding:6px 9px;height:32px;display:inline-flex;align-items:center;gap:6px}
  .pay img{height:20px;width:auto;display:block}
  .foot-bottom{border-top:1px solid var(--line);text-align:center;padding-block:15px;font-size:12.5px}
  .foot-bottom a:hover{color:var(--blue)}
  .foot-bottom .sep{color:var(--line);margin:0 4px}
  .foot-right{display:flex;align-items:center;gap:20px;flex-wrap:wrap}
  .socials{display:flex;align-items:center;gap:14px}
  .socials a{color:var(--muted);display:inline-flex;transition:color .2s}
  .socials a:hover{color:var(--blue)}
  @media(max-width:620px){.foot-right{flex-direction:column;gap:14px}}
  @media(max-width:620px){
    .foot{flex-direction:column;justify-content:center;text-align:center;gap:16px;padding-block:28px 22px}
    .foot .brand{flex-direction:column;gap:8px}
    .foot .pays{justify-content:center}
    .foot-bottom{line-height:1.9;padding-block:16px 20px}
  }
  @media(min-width:621px) and (max-width:900px){
    .foot{justify-content:center;gap:30px}
  }
  @media(prefers-reduced-motion:reduce){*{animation:none!important}.stage .mag{transform:rotate(-4deg)}.phone{transform:rotate(5deg)}}
</style>

<header>
  <div class="wrap head">
        <a href="/" aria-label="Accueil" style="display:flex"><img src="/logo.png" alt="Le Point Chablais"></a>
    <a class="btn btn-login" href="/connexion"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="2"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Se connecter</a>
  </div>
</header>

<section class="hero">
  <div class="marks">
    <span style="top:6%;left:-3%;font-size:70px;transform:rotate(-8deg)">Aigle</span>
    <span style="top:20%;left:60%;font-size:56px;transform:rotate(6deg)">Bex</span>
    <span style="top:38%;left:2%;font-size:60px;transform:rotate(-5deg)">Ollon</span>
    <span style="top:60%;left:34%;font-size:64px;transform:rotate(7deg)">Villeneuve</span>
    <span style="top:80%;left:-2%;font-size:54px;transform:rotate(-6deg)">Yvorne</span>
    <span style="top:12%;left:30%;font-size:48px;transform:rotate(4deg)">Leysin</span>
    <span style="top:52%;left:70%;font-size:50px;transform:rotate(-7deg)">Gryon</span>
    <span style="top:74%;left:62%;font-size:58px;transform:rotate(5deg)">Villars</span>
    <span style="top:30%;left:82%;font-size:44px;transform:rotate(-4deg)">Roche</span>
    <span style="top:88%;left:36%;font-size:46px;transform:rotate(6deg)">Corbeyrier</span>
  </div>
  <div class="wrap hero-in">
    <div class="fade">
      <span class="eye">Journal mensuel · Abonnement numérique</span>
      <h1>__HERO__</h1>
      <p>Votre journal régional paraît <b>chaque mois</b>- toute l'actualité d'Aigle, Bex et environs, en version numérique, à lire dès sa parution sur tous vos écrans.</p>
    </div>
    <div class="cover-side fade" style="animation-delay:.15s">
      <div class="stage">
        <img class="mag" src="/site.jpg" alt="Couverture du Point Chablais">
        <div class="phone"><div class="scr"><img src="/mobile.jpg" alt=""></div></div>
        <div class="pill">Nouveau numéro en ligne</div>
      </div>
    </div>
  </div>
  <svg class="wave" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true">
    <path fill="#e9eef0" d="M0,40 C240,72 480,72 720,48 C960,24 1200,24 1440,44 L1440,70 L0,70 Z"></path>
  </svg>
</section>

<section class="offres" id="offres">
  <p class="kick">Nos formules</p>
  <h2>Choisissez votre abonnement</h2>
  <p class="sub">Un nouveau numéro chaque mois, en version numérique. Sans engagement, résiliable à tout moment.</p>
  <div class="grid" style="--gmax:__GRID_MAX__px">
__OFFRES__
  </div>
</section>

<footer>
  <div class="wrap foot">
    <div class="brand"><img src="/logo.png" alt="Le Point Chablais"><span>Aigle, Bex et environs</span></div>
    <div class="foot-right">
      __SOCIAL__
      <div class="pays">
        <span class="pay"><img src="/pay/visa.svg" alt="Visa"></span><span class="pay"><img src="/pay/mastercard.webp" alt="Mastercard"></span><span class="pay"><img src="/pay/twint.png" alt="TWINT"></span>
      </div>
    </div>
  </div>
  <div class="wrap foot-bottom">
    © 2026 Le Point Chablais<span class="sep">·</span><a href="/conditions-vente">Conditions de vente</a><span class="sep">·</span><a href="/conditions-abonnement">Conditions d'abonnement</a><span class="sep">·</span><a href="/confidentialite">Politique de confidentialité</a><span class="sep">·</span><a href="/mentions-legales">Mentions légales</a><span class="sep">·</span><a href="mailto:info@pointchablais.ch">info@pointchablais.ch</a>
  </div>
</footer>

`;

// ---------------------------------------------------------------------------
// Cartes de formules, générées depuis les packs « Actifs » de l'administration
// ---------------------------------------------------------------------------
const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Titre d'accroche par défaut, utilisé si le champ est vide dans Admin → Paramètres.
const DEFAULT_HERO = "Le journal qui réunit <b>Aigle</b>,<br><b>Bex</b> et le Chablais.";

// 4900 -> "49" ; 450 -> "4.50"
const amount = (centimes: number) => (centimes % 100 === 0 ? String(centimes / 100) : (centimes / 100).toFixed(2));

const check = (mauve: boolean) =>
  `<svg width="20" height="20" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="${mauve ? "#f2e6ef" : "#e6f0f4"}"/><path d="M7 12.5l3 3 7-7" fill="none" stroke="${mauve ? "#9c6b91" : "#1c6b8c"}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const ILLUS_PHONE = `<div class="illus">
        <div class="dv-phone"><div class="s"><img src="/mobile.jpg" alt=""></div></div>
      </div>`;
const ILLUS_DUO = `<div class="illus duo">
        <div class="dv-mon"><div class="screen"><img src="/site.jpg" alt=""></div><div class="stand"></div><div class="base"></div></div>
        <div class="dv-phone"><div class="s"><img src="/mobile.jpg" alt=""></div></div>
        <span class="plus">+</span>
      </div>`;

// Regroupement en 2 offres, comme Riviera Chablais : « Papier + numérique » puis « Numérique uniquement ».
// Chaque offre liste ses durées (packs actifs) avec un seul bouton « Commander » (formulaire GET, sans JavaScript).
const FEATS_NUM = ["Le journal complet en numérique", "Lecture sur tous vos écrans", "Accès aux éditions précédentes"];
const FEATS_PAPIER = ["Le journal livré chez vous chaque mois", "Accès numérique inclus", "Lecture sur tous vos écrans"];

function groupCard(title: string, packs: Pack[], paper: boolean, feat: boolean): string {
  const sorted = [...packs].sort((a, b) => (a.interval === b.interval ? a.price - b.price : a.interval === "month" ? -1 : 1));
  const checked = sorted.find((p) => p.recommended) || sorted[sorted.length - 1];
  const rows = sorted
    .map((p) => {
      const year = p.interval === "year";
      const label = year ? "12 mois" : "1 mois";
      const hint = year
        ? p.key === "annuel"
          ? "Deux mois offerts"
          : `Soit environ ${(p.price / 1200).toFixed(2)} CHF par mois`
        : "Sans engagement";
      return `<li><label class="opt">
            <input type="radio" name="plan" value="${esc(p.key)}"${p === checked ? " checked" : ""}>
            <span class="d">${label}<small>${hint}</small></span>
            <span class="p">CHF ${amount(p.price)}${Number.isInteger(p.price / 100) ? ".-" : ""}</span>
          </label></li>`;
    })
    .join("\n          ");
  const feats = paper ? FEATS_PAPIER : FEATS_NUM;
  return `
    <div class="card${feat ? " feat" : ""}">
      ${feat ? '<span class="ribbon">Recommandé</span>' : ""}
      ${paper ? ILLUS_DUO : ILLUS_PHONE}
      <p class="plan">${esc(title)}</p>
      <form action="/inscription" method="get">
        <ul class="opts">
          ${rows}
        </ul>
        <ul class="feats">
          ${feats.map((f) => `<li>${check(feat)}${esc(f)}</li>`).join("\n          ")}
        </ul>
        <button type="submit" class="btn ${feat ? "btn-mauve" : "btn-blue"}">Commander</button>
      </form>
    </div>`;
}

// Filet de sécurité si la table des packs est vide (comme avant : 5.– / 49.–).
const FALLBACK: Pack[] = [
  { key: "mensuel", name: "Mensuel", interval: "month", price: 500, active: true, recommended: false },
  { key: "annuel", name: "Annuel", interval: "year", price: 4900, active: true, recommended: true },
];

export default async function Home() {
  const { packs, site } = await getSettings();
  const list = packs.length ? packs : FALLBACK;
  const active = list.filter((p) => p.active);
  const numerique = active.filter((p) => !isPaperPack(p.key));
  const papier = active.filter((p) => isPaperPack(p.key));
  const groups = [
    papier.length ? groupCard("Papier + numérique", papier, true, papier.some((p) => p.recommended)) : "",
    numerique.length ? groupCard("Numérique uniquement", numerique, false, numerique.some((p) => p.recommended)) : "",
  ].filter(Boolean);
  const n = groups.length;
  const gridMax = n <= 1 ? 420 : 820;
  const offres = n
    ? groups.join("\n")
    : '<p style="grid-column:1/-1;text-align:center;color:var(--muted)">Aucune formule disponible pour le moment.</p>';
  // Titre d'accroche : celui des Paramètres (échappé), sinon le titre par défaut.
  const hero = String(site?.heroTitle ?? "").trim();
  const heroHtml = hero ? esc(hero) : DEFAULT_HERO;
  // Réseaux sociaux : affichés seulement si renseignés dans Admin → Paramètres.
  const FB = `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#1877F2"/><path fill="#fff" d="M15.12 12.75l.44-2.86h-2.74V8.03c0-.78.38-1.55 1.61-1.55h1.25V4.05s-1.13-.19-2.22-.19c-2.26 0-3.74 1.37-3.74 3.85v2.18H7.46v2.86h2.51V21h3.09v-8.25h2.06z"/></svg>`;
  const IG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none"/></svg>`;
  const LI = `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M6.94 5.5a1.94 1.94 0 11-3.88 0 1.94 1.94 0 013.88 0zM3.56 8.5h3V21h-3V8.5zM9 8.5h2.88v1.71h.04c.4-.76 1.38-1.56 2.84-1.56 3.04 0 3.6 2 3.6 4.59V21h-3v-5.37c0-1.28-.02-2.93-1.79-2.93-1.79 0-2.06 1.4-2.06 2.84V21H9V8.5z"/></svg>`;
  const socialLink = (url: string, lbl: string, svg: string) =>
    `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${lbl}">${svg}</a>`;
  const socialItems = [
    site?.facebook ? socialLink(site.facebook, "Facebook", FB) : "",
    site?.instagram ? socialLink(site.instagram, "Instagram", IG) : "",
    site?.linkedin ? socialLink(site.linkedin, "LinkedIn", LI) : "",
  ].filter(Boolean);
  const socialHtml = socialItems.length ? `<div class="socials">${socialItems.join("")}</div>` : "";

  const html = HTML.replace("__HERO__", () => heroHtml)
    .replace("__GRID_MAX__", String(gridMax))
    .replace("__OFFRES__", () => offres)
    .replace("__SOCIAL__", () => socialHtml);
  return <main dangerouslySetInnerHTML={{ __html: html }} />;
}