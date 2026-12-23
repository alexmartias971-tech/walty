import Link from "next/link";
import Logo from "./Logo";
import Mascot from "./Mascot";
import { site } from "@/lib/site.config";

export default function Footer() {
  return (
    <footer className="footer dark">
      <Mascot pose="peek" size={130} className="footer-peek" title="Walty vous regarde partir" />
      <div className="rails">
        <div className="footer-grid">
          <div className="stack" style={{ "--gap": "18px" }}>
            <Logo size={38} />
            <p className="muted" style={{ maxWidth: 340 }}>
              La carte de fidélité des commerces de Guadeloupe, dans le téléphone de vos clients.
            </p>
            <p style={{ fontSize: 15 }}><a href="https://sites.walty.fr" style={{ fontWeight: 800 }}>Walty fait aussi les sites internet →</a></p>
            <p className="footer-contact" style={{ fontSize: 15 }}>
              <a href={site.contact.phoneHref}>{site.contact.phone}</a>
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
            </p>
            <p className="faint footer-hours" style={{ fontSize: 13 }}>{site.contact.hours} · {site.contact.zone}</p>
          </div>
          <div>
            <h4>Walty</h4>
            <ul>
              <li><Link href="/produit">Le produit</Link></li>
              <li><Link href="/tarifs">Tarifs</Link></li>
              <li><Link href="/a-propos">À propos</Link></li>
              <li><Link href="/carte-fidelite-digitale-guadeloupe">Carte de fidélité en Guadeloupe</Link></li>
              <li><Link href="/comparatif-carte-fidelite-digitale">Comparatif des cartes digitales</Link></li>
              <li><a href="https://sites.walty.fr">Sites internet</a></li>
            </ul>
          </div>
          <div>
            <h4>Commencer</h4>
            <ul>
              <li><Link href="/contact">Réserver une démo</Link></li>
              <li><Link href="/creer">Créer ma carte (bientôt)</Link></li>
            </ul>
          </div>
          <div>
            <h4>Légal</h4>
            <ul>
              <li><Link href="/mentions-legales">Mentions légales</Link></li>
              <li><Link href="/confidentialite">Confidentialité</Link></li>
              <li><Link href="/cgv">CGV</Link></li>
              <li><Link href="/cgu">Conditions d'utilisation</Link></li>
              <li><Link href="/cookies">Cookies</Link></li>
              <li><Link href="/porteurs">Porteurs de carte</Link></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Walty · <Link href="/mentions-legales">Mentions légales</Link> · {/* lien classique (pas <Link>) : la page se recharge et le téléphone autorise la caméra pour scanner */}<a href="/espace" className="footer-espace">Espace commerçant</a> · <a href="https://walty-crm.vercel.app" className="footer-espace footer-walty">Espace Walty</a></span>
        <span>Apple Wallet est une marque d'Apple Inc., Google Wallet une marque de Google LLC. Walty n'est affilié à aucune des deux.</span>
      </div>
    </footer>
  );
}
