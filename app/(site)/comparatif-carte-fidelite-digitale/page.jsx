import Link from "next/link";
import PageHero from "@/components/PageHero";
import PriceCards from "@/components/PriceCards";
import Icon from "@/components/Icon";
import Fork from "@/components/Fork";
import JsonLd from "@/components/JsonLd";
import { plans, trialDays, vatNotice } from "@/lib/offer";

const [essentiel, toutCompris] = plans;

/* Prix et fonctions lus sur les pages publiques de chaque service, à cette date.
   Loi (art. L122-1 du Code de la consommation) : comparer des points vérifiables, sans dénigrer.
   Avant de changer la date, relire les pages dans `sources`. */
const releve = "23 décembre 2026";
const sources = [
  { n: "KazUp", u: "https://kazup.fr/tarifs" },
  { n: "BonusQR", u: "https://bonusqr.com/fr/liste-de-prix" },
  { n: "Loopy Loyalty", u: "https://loopyloyalty.com/pricing/" },
];

export const metadata = {
  title: "Comparatif carte de fidélité digitale 2026",
  description: `Walty, KazUp, BonusQR, Loopy Loyalty : prix, notifications, avis Google et installation comparés pour un commerce de Guadeloupe. Relevé du ${releve}.`,
  alternates: { canonical: "/comparatif-carte-fidelite-digitale" },
};

const lignes = [
  ["Premier prix par mois", `${essentiel.monthly} €`, "39 € HT", "0 €, puis 19 €"],
  ["Formule avec notifications et avis Google", `${toutCompris.monthly} €`, "59 € HT (Pro)", "69 € (Premium)"],
  ["Apple Wallet et Google Wallet", "Oui", "Oui", "Oui"],
  ["Notifications à vos clients", "4 par semaine (Tout compris)", "2 par mois, ou illimitées (Pro)", "Dès la formule Basic"],
  ["Accès pour l'équipe", "1, ou illimités (Tout compris)", "Dès la formule Pro", "5 avec Basic, illimités avec Premium"],
  ["Parrainage", "Non", "Oui (Pro)", "Oui (Premium)"],
  ["Qui crée la carte", "Walty, pour vous", "Vous, en ligne", "Vous, en ligne"],
  ["Installation dans votre commerce", "Offerte, en Guadeloupe", "Avec Business (129 € HT)", "Non indiquée"],
];

const choix = [
  { i: "store", t: "Walty", d: `Vous êtes en Guadeloupe et vous voulez qu'on s'occupe de tout, pour ${essentiel.monthly} ou ${toutCompris.monthly} € par mois.` },
  { i: "gift", t: "KazUp", d: "Vous voulez une roue à cadeaux, le parrainage, ou relier votre caisse." },
  { i: "euro", t: "BonusQR", d: "Vous voulez commencer à 0 € et tout régler vous-même, sans notifications au départ." },
  { i: "wallet", t: "Loopy Loyalty", d: "L'anglais et un prix en dollars (dès 25 $ par mois) ne vous gênent pas." },
];

const faq = [
  { q: "Quelle est la carte de fidélité digitale la moins chère ?", a: `BonusQR a une formule à 0 €, à régler soi-même et sans notifications aux clients. Walty commence à ${essentiel.monthly} € par mois, avec la carte créée et installée pour vous. KazUp commence à 39 € HT par mois et Loopy Loyalty à 25 $ par mois.` },
  { q: "Quelle alternative à KazUp en Guadeloupe ?", a: `Walty, basé au Gosier. La formule Tout compris est à ${toutCompris.monthly} € par mois, avec statistiques, notifications et lien d'avis Google. KazUp propose en plus une roue à cadeaux, le parrainage et une connexion à la caisse.` },
  { q: "Quelle alternative à BonusQR avec quelqu'un sur place ?", a: "Walty : on prépare la carte, on vient vous la montrer et on l'installe avec vous, partout en Guadeloupe." },
  { q: "Faut-il un matériel spécial ?", a: "Non, pas avec Walty. Un QR code au comptoir pour vos clients, et un téléphone ou une tablette pour tamponner." },
  { q: "Combien coûte l'installation avec Walty ?", a: `Rien. Elle est offerte dans les deux formules, avec ${trialDays} jours d'essai gratuit et sans engagement.` },
];

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function ComparatifPage() {
  return (
    <>
      <PageHero
        label={`Comparatif · ${releve}`}
        title={<>Quelle carte de fidélité digitale <span className="serif">choisir</span>{"\u00a0"}?</>}
        lead={`Pour un commerce de Guadeloupe qui veut une carte créée et installée pour lui, Walty coûte ${essentiel.monthly} ou ${toutCompris.monthly} € par mois. Pour d'autres besoins, un autre service peut mieux convenir : voici lequel.`}
      />

      <section className="frame">
        <div className="rails section" style={{ paddingTop: 24 }}>
          <div className="section-head">
            <span className="label">Point par point</span>
            <h2 className="display-m">Walty, KazUp et BonusQR <span className="serif">côte à côte</span>.</h2>
          </div>
          <div className="table-wrap">
            <table className="cmp">
              <thead>
                <tr><th></th><th className="hl">Walty</th><th>KazUp</th><th>BonusQR</th></tr>
              </thead>
              <tbody>
                {lignes.map(([titre, walty, ...autres]) => (
                  <tr key={titre}>
                    <td>{titre}</td>
                    <td className="hl t-yes">{walty}</td>
                    {autres.map((v, i) => <td key={i}>{v}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="faint" style={{ fontSize: 14, marginTop: 16 }}>
            Prix au mois sans engagement, lus le {releve} sur les pages publiques de{" "}
            {sources.map((s, i) => <span key={s.n}>{i > 0 && (i === sources.length - 1 ? " et " : ", ")}<a href={s.u} target="_blank" rel="noopener nofollow" style={{ textDecoration: "underline" }}>{s.n}</a></span>)}
            . KazUp annonce 49 € et 79 € HT après son offre de rentrée. Walty : {vatNotice.charAt(0).toLowerCase() + vatNotice.slice(1)} Ces marques appartiennent à leurs propriétaires. Une erreur ? Écrivez-nous, on corrige.
          </p>
        </div>
      </section>

      <section className="frame alt">
        <div className="rails section">
          <div className="section-head">
            <span className="label">Selon votre besoin</span>
            <h2 className="display-l">Lequel est <span className="serif">pour vous</span>{"\u00a0"}?</h2>
          </div>
          <div className="grid cols-4">
            {choix.map((c, i) => (
              <div key={c.t} className="cell feature reveal" data-delay={i + 1}>
                <span className="step-icon"><Icon name={c.i} size={20} /></span>
                <h3>{c.t}</h3>
                <p>{c.d}</p>
              </div>
            ))}
          </div>
          <div className="how-foot">
            <p>Vous hésitez encore ? On vous montre votre carte, déjà à vos couleurs.</p>
            <Link href="/contact" className="btn btn-primary btn-sm">Réserver une démo</Link>
          </div>
        </div>
      </section>

      <section className="frame">
        <div className="rails section">
          <div className="section-head price-head">
            <span className="label">Les prix de Walty</span>
            <h2 className="display-l">Dès {essentiel.monthly} € <span className="serif">par mois</span>.</h2>
          </div>
          <PriceCards />
        </div>
      </section>

      <section className="frame alt">
        <div className="rails section faq-grid">
          <h2 className="display-m">Vos <span className="serif">questions</span>.</h2>
          <div className="faq">
            {faq.map((f) => (
              <details key={f.q}>
                <summary>{f.q}<span className="plus"><Icon name="plus" size={14} stroke={2} /></span></summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Fork />
      <JsonLd data={faqLd} />
    </>
  );
}
