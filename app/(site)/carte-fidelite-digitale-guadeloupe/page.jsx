import Link from "next/link";
import PageHero from "@/components/PageHero";
import Phone from "@/components/Phone";
import PriceCards from "@/components/PriceCards";
import Icon from "@/components/Icon";
import Fork from "@/components/Fork";
import JsonLd from "@/components/JsonLd";
import { plans, trialDays, vatNotice } from "@/lib/offer";

const [essentiel, toutCompris] = plans;

export const metadata = {
  title: "Carte de fidélité digitale en Guadeloupe",
  description: `Walty, au Gosier : la carte de fidélité digitale des commerces de Guadeloupe, dans Apple Wallet et Google Wallet. On vient l'installer chez vous. Dès ${essentiel.monthly} € par mois, sans engagement.`,
  alternates: { canonical: "/carte-fidelite-digitale-guadeloupe" },
};

/* Une journée de cartes Walty en Guadeloupe. Commerces imaginaires, pour l'exemple (comme sur le reste du site). */
const journee = [
  { h: "6 h 30", t: "Boulangerie · Le Moule", r: "La 10e baguette offerte.", d: "Le premier client du jour repart avec son tampon." },
  { h: "12 h 30", t: "Roulotte · Sainte-Anne", r: "Le 10e bokit offert.", d: "Votre équipe scanne la carte, le tampon s'ajoute tout de suite." },
  { h: "16 h", t: "Onglerie · Le Gosier", r: "-50 % sur la 6e pose.", d: "Un créneau se libère ? Un message part sur leur téléphone." },
  { h: "18 h 42", t: "Coffee shop · Bord de mer", r: "1 matcha glacé offert.", d: "Au crépuscule, la carte leur rappelle de revenir." },
];

const faq = [
  { q: "Combien coûte une carte de fidélité digitale en Guadeloupe avec Walty ?", a: `${essentiel.name} : ${essentiel.monthly} € par mois. ${toutCompris.name} : ${toutCompris.monthly} € par mois, avec statistiques, notifications, lien d'avis Google et SAV sous 48 h. ${vatNotice} Sans engagement, installation offerte, ${trialDays} jours d'essai gratuit.` },
  { q: "Walty, c'est une entreprise de Guadeloupe ?", a: "Oui. Walty a été créé au Gosier par Alexandre Martias, pour les commerces de Guadeloupe. On prépare votre carte, on vient vous la montrer, et on reste joignable." },
  { q: "Vous vous déplacez dans mon commerce ?", a: "Oui, partout en Guadeloupe. Votre carte est prête avant le rendez-vous : on vous la montre, puis on l'installe avec vous. Marie-Galante, Les Saintes et La Désirade sur rendez-vous." },
  { q: "Ça marche pour une roulotte, un snack ou un salon ?", a: "Oui. Il suffit d'un QR code au comptoir. Le client ajoute la carte à son téléphone, et votre équipe tamponne à chaque passage." },
  { q: "Mes clients doivent-ils télécharger une appli ?", a: "Non. La carte va dans Apple Wallet sur iPhone et dans Google Wallet sur Android." },
  { q: "Mes employés peuvent-ils tamponner ?", a: `Oui. Chaque employé a son accès pour scanner la carte : 1 accès avec ${essentiel.name}, autant que vous voulez avec ${toutCompris.name}.` },
  { q: "Un client peut-il tricher ?", a: "Non. C'est votre équipe qui scanne la carte, et deux scans trop rapprochés sont refusés." },
  { q: "La carte peut-elle m'apporter des avis Google ?", a: `Avec ${toutCompris.name}, un lien vers votre fiche Google est sur la carte : vos clients fidèles peuvent vous laisser un avis.` },
  { q: "Et mes données ?", a: "Vos clients restent à vous. On ne revend rien, et vous exportez votre liste en Excel depuis votre espace." },
  { q: "Et si j'arrête ?", a: "Aucun engagement. Vous arrêtez à la fin du mois et vous gardez la liste de vos clients." },
];

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function GuadeloupePage() {
  return (
    <>
      <PageHero
        label="Carte de fidélité digitale · Guadeloupe"
        title={<>La carte de fidélité digitale, version <span className="serif">Guadeloupe</span>.</>}
        lead={`Walty est né au Gosier. On crée votre carte à vos couleurs, on vient l'installer chez vous, et vos clients la gardent dans leur téléphone. Dès ${essentiel.monthly} € par mois.`}
      >
        <div style={{ display: "flex", justifyContent: "center" }} aria-hidden="true">
          <Phone theme="hibiscus" notif={{ app: "Studio Hibiscus", text: "Il reste 2 places samedi matin. On te garde un créneau ?" }} />
        </div>
      </PageHero>

      <section className="frame alt">
        <div className="rails section">
          <div className="section-head">
            <span className="label">Une journée en Guadeloupe</span>
            <h2 className="display-l reveal">Du pain au <span className="serif">crépuscule</span>.</h2>
          </div>
          <div className="grid cols-4">
            {journee.map((m, i) => (
              <div key={m.h} className="cell feature reveal" data-delay={i + 1}>
                <span className="chip" style={{ justifySelf: "start" }}>{m.h}</span>
                <h3>{m.t}</h3>
                <p style={{ color: "var(--ink)", fontWeight: 600 }}>{m.r}</p>
                <p>{m.d}</p>
              </div>
            ))}
          </div>
          <p className="muted" style={{ marginTop: 18 }}>Commerces imaginaires, pour l'exemple.</p>
        </div>
      </section>

      <section className="frame">
        <div className="rails section">
          <div className="section-head">
            <span className="label">Pourquoi Walty</span>
            <h2 className="display-l reveal">Fait ici, pour <span className="serif">ici</span>.</h2>
          </div>
          <div className="grid cols-4">
            {[
              { i: "pin", t: "Une entreprise du Gosier", d: "Un visage, un numéro, une réponse sur WhatsApp." },
              { i: "store", t: "On vient chez vous", d: "Votre carte est prête avant la démo. On l'installe avec vous, gratuitement." },
              { i: "euro", t: `Dès ${essentiel.monthly} € par mois`, d: "Prix nets, sans engagement, clients illimités." },
              { i: "wallet", t: "Rien à télécharger", d: "Apple Wallet sur iPhone, Google Wallet sur Android." },
            ].map((v, i) => (
              <div key={v.t} className="cell feature reveal" data-delay={i + 1}>
                <span className="step-icon"><Icon name={v.i} size={20} /></span>
                <h3>{v.t}</h3>
                <p>{v.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="frame alt">
        <div className="rails section duo flip">
          <div className="stack" style={{ "--gap": "20px" }}>
            <span className="label">Où on intervient</span>
            <h2 className="display-l">Toute la <span className="serif">Guadeloupe</span>.</h2>
            <p className="lead">Grande-Terre, Basse-Terre et les îles : on prépare votre carte, puis on passe vous la montrer.</p>
            <Link href="/contact" className="btn btn-dark" style={{ justifySelf: "start" }}>On passe vous voir <span className="arrow"><Icon name="arrow" size={16} /></span></Link>
          </div>
          <div className="grid cols-2">
            {[
              { t: "Grande-Terre", d: "Pointe-à-Pitre, Les Abymes, Le Gosier, Sainte-Anne, Saint-François, Le Moule, Morne-à-l'Eau…" },
              { t: "Basse-Terre", d: "Baie-Mahault, Lamentin, Petit-Bourg, Capesterre-Belle-Eau, Basse-Terre, Deshaies…" },
              { t: "Les îles", d: "Marie-Galante, Les Saintes, La Désirade : sur rendez-vous." },
              { t: "Votre commerce", d: "Snacks, roulottes, boulangeries, salons, cafés, boutiques." },
            ].map((c) => (
              <div key={c.t} className="cell feature">
                <span className="step-icon"><Icon name="pin" size={20} /></span>
                <h3>{c.t}</h3>
                <p>{c.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="frame">
        <div className="rails section">
          <div className="section-head">
            <span className="label">Tarifs</span>
            <h2 className="display-l reveal">Dès {essentiel.monthly} € <span className="serif">par mois</span>.</h2>
          </div>
          <PriceCards note />
          <p className="muted" style={{ marginTop: 18 }}>{vatNotice} <Link href="/tarifs" className="text-link">Tout comparer</Link></p>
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
