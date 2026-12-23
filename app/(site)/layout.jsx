import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import StickyCta from "@/components/StickyCta";
import IntroLoader from "@/components/IntroLoader";
import Visites from "@/components/Visites";
import JsonLd from "@/components/JsonLd";
import { site } from "@/lib/site.config";
import { plans, trialDays } from "@/lib/offer";

const org = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${site.url}/#walty`,
      name: site.name,
      url: site.url,
      logo: `${site.url}/icon.svg`,
      description: site.description,
      email: site.contact.email,
      telephone: site.contact.phoneHref.replace("tel:", ""),
      address: { "@type": "PostalAddress", addressLocality: "Le Gosier", postalCode: "97190", addressRegion: "Guadeloupe", addressCountry: "GP" },
      areaServed: { "@type": "AdministrativeArea", name: "Guadeloupe" },
      sameAs: Object.values(site.social).filter(Boolean),
    },
    {
      "@type": "Service",
      name: "Carte de fidélité digitale Apple Wallet et Google Wallet",
      serviceType: "Carte de fidélité digitale pour commerces",
      provider: { "@id": `${site.url}/#walty` },
      areaServed: { "@type": "AdministrativeArea", name: "Guadeloupe" },
      audience: { "@type": "BusinessAudience", name: "Commerces de proximité, restaurants, cafés, salons" },
      offers: plans.map((p) => ({
        "@type": "Offer",
        name: p.name,
        description: `${p.pitch} Sans engagement, ${trialDays} jours d'essai gratuit.`,
        price: p.monthly.toFixed(2),
        priceCurrency: "EUR",
        url: `${site.url}/tarifs`,
      })),
    },
  ],
};

export default function SiteLayout({ children }) {
  return (
    <>
      <IntroLoader />
      <a href="#contenu" className="skip">Aller au contenu</a>
      <Header />
      <main id="contenu">{children}</main>
      <Footer />
      <StickyCta />
      <Reveal />
      <Visites />
      <JsonLd data={org} />
    </>
  );
}
