"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import Icon from "@/components/Icon";
import { site } from "@/lib/site.config";
import { api, copyText, download, fileSlug, initials, peek, post, programLine, swr } from "./outils";
import Squelette from "./Squelette";

const STEPS = ["Scannez ce QR code avec l'appareil photo", "Indiquez votre prénom", "Ajoutez la carte à votre téléphone"];

/** « Ma carte » : l'aperçu de la carte des clients, le QR code du comptoir (PNG, affiche A5 / A6) et le lien d'inscription. */
export default function MaCarte({ me, guard, say }) {
  const [data, setData] = useState(() => peek("card"));
  const [error, setError] = useState("");
  const [soon, setSoon] = useState(false);
  const [format, setFormat] = useState("A5");
  const [printing, setPrinting] = useState(false);
  const [busy, setBusy] = useState(false);

  // pré-chargée après la connexion : affichée tout de suite, puis remise à jour
  const load = useCallback(async () => {
    await swr("card", (r) => {
      if (!guard(r)) return;
      if (r.unavailable) return setSoon(true);
      if (!r.ok) return setError(r.error || "Impossible de charger votre carte.");
      setError("");
      setData(r);
    });
  }, [guard]);
  useEffect(() => { load(); }, [load]);

  // Impression de l'affiche : seule l'affiche est imprimée, au format choisi
  useEffect(() => {
    if (!printing) return;
    const style = document.createElement("style");
    style.id = "ec-page-size";
    style.textContent = `@page { size: ${format} portrait; margin: 0; }`;
    document.head.appendChild(style);
    document.documentElement.classList.add("ec-printing");
    const done = () => setPrinting(false);
    window.addEventListener("afterprint", done);
    const t = setTimeout(() => { try { window.print(); } catch {} }, 150);
    return () => {
      clearTimeout(t);
      window.removeEventListener("afterprint", done);
      style.remove();
      document.documentElement.classList.remove("ec-printing");
    };
  }, [printing, format]);

  if (soon) {
    return (
      <div className="ec-panel">
        <section className="ec-box">
          <h2 className="ec-h">Votre carte de fidélité</h2>
          {me.program && <p className="muted">{programLine(me.program)}</p>}
          <p className="ec-info">L'aperçu de votre carte et votre QR code du comptoir (à télécharger ou imprimer) arrivent très bientôt ici. En attendant, Walty peut vous renvoyer votre affiche : {site.contact.phone}.</p>
        </section>
      </div>
    );
  }
  if (error) return <div className="ec-panel"><p className="ec-alert">{error}</p></div>;
  if (!data) return <Squelette kpis={0} rows={2} boxes={2} />;

  const name = data.business.name;
  const card = data.card;
  const slug = fileSlug(name);
  const w = data.wallets;
  const totalCards = w.apple + w.google + w.web + w.none;
  const shareText = `Rejoignez la carte de fidélité ${name} : c'est gratuit, dans votre téléphone.`;

  async function share() {
    if (navigator.share) {
      try { await navigator.share({ title: `Carte de fidélité ${name}`, text: shareText, url: data.signupUrl }); return; } catch (e) { if (e?.name === "AbortError") return; }
    }
    say((await copyText(data.signupUrl)) ? "Lien copié ✓" : "Copie impossible : sélectionnez le lien à la main.");
  }
  async function posterPng() {
    setBusy(true);
    try {
      const url = await drawPoster({ name, logo: data.business.logo_data, pitch: card?.pitch, colors: card?.colors, qr: data.qrPng });
      download(url, `affiche-${slug}.png`);
      say("Affiche téléchargée ✓");
    } catch {
      say("Impossible de fabriquer l'image. Utilisez « Imprimer l'affiche ».");
    }
    setBusy(false);
  }

  return (
    <div className="ec-panel">
      <div className="ec-carte-grid">
        <section className="ec-box">
          <div className="ec-box-head">
            <h2 className="ec-h">Votre carte, côté client</h2>
            {card && !card.isActive && <span className="chip chip-orange">En pause</span>}
          </div>
          {card ? <Modeles name={name} logo={data.business.logo_url} card={card} /> : <p className="ec-info">Votre carte n'est pas encore créée. Contactez Walty.</p>}
          {totalCards > 0 && (
            <ul className="ec-facts">
              <li><span><Icon name="phone" size={16} /> Cartes dans un iPhone</span><b>{w.apple}</b></li>
              <li><span><Icon name="phone" size={16} /> Cartes dans un Android</span><b>{w.google}</b></li>
              {w.web > 0 && <li><span><Icon name="wallet" size={16} /> Cartes web</span><b>{w.web}</b></li>}
              {w.none > 0 && <li><span><Icon name="clock" size={16} /> Inscrits, carte pas encore ajoutée</span><b>{w.none}</b></li>}
            </ul>
          )}
        </section>

        {me.role === "gerant" && <Proche say={say} />}

        <section className="ec-box" aria-labelledby="ec-qr-h">
          <h2 id="ec-qr-h" className="ec-h">QR code du comptoir</h2>
          <p className="muted ec-small">Vos clients le scannent avec leur téléphone pour obtenir la carte. Posez-le près de la caisse, sur la vitrine ou sur les tables.</p>
          <div className="ec-poster-wrap">
            <Poster name={name} logo={data.business.logo_url} pitch={card?.pitch} colors={card?.colors} qr={data.qrPng} />
          </div>
          <div className="ec-actions">
            <button className="btn btn-primary" onClick={() => download(data.qrPng, `qr-code-${slug}.png`)}><Icon name="download" size={18} /> QR code seul (PNG)</button>
            <button className="btn btn-dark" disabled={busy} onClick={posterPng}><Icon name="image" size={18} /> {busy ? "Préparation…" : "Affiche (PNG)"}</button>
          </div>
          <fieldset className="field wiz-fieldset">
            <legend>Imprimer l'affiche</legend>
            <div className="ec-inline ec-print-line">
              <div className="ec-seg" role="radiogroup" aria-label="Format de l'affiche">
                {["A5", "A6"].map((f) => (
                  <label key={f}><input type="radio" name="ec-format" checked={format === f} onChange={() => setFormat(f)} /><span>{f}{f === "A5" ? " (comptoir)" : " (petit)"}</span></label>
                ))}
              </div>
              <button className="btn btn-ghost" onClick={() => setPrinting(true)}><Icon name="file" size={18} /> Imprimer</button>
            </div>
            <span className="field-hint">Astuce : dans la fenêtre d'impression, choisissez « Enregistrer au format PDF » pour garder un fichier, et cochez « Graphiques d'arrière-plan » pour garder les couleurs.</span>
          </fieldset>
        </section>
      </div>

      <section className="ec-box" aria-labelledby="ec-link-h">
        <h2 id="ec-link-h" className="ec-h">Lien d'inscription à partager</h2>
        <p className="muted ec-small">Le même lien que le QR code : envoyez-le par SMS, WhatsApp, ou mettez-le sur Instagram et Google.</p>
        <div className="ec-copy">
          <input className="input" readOnly value={data.signupUrl} onFocus={(e) => e.target.select()} aria-label="Lien d'inscription" />
          <button className="btn btn-dark" onClick={async () => say((await copyText(data.signupUrl)) ? "Lien copié ✓" : "Copie impossible : sélectionnez le lien à la main.")}>Copier</button>
        </div>
        <div className="ec-actions">
          <button className="btn btn-ghost" onClick={share}><Icon name="arrow" size={18} /> Partager</button>
          <a className="btn btn-ghost" href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${data.signupUrl}`)}`} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" size={18} /> WhatsApp</a>
          <a className="btn btn-ghost" href={data.signupUrl} target="_blank" rel="noopener noreferrer"><Icon name="phone" size={18} /> Voir la page</a>
        </div>
      </section>

      {data.rules?.length > 0 && (
        <section className="ec-box">
          <h2 className="ec-h">Ce que lisent vos clients</h2>
          <p className="muted ec-small">Ils le lisent au dos de leur carte, dans leur téléphone : sur iPhone, en touchant « ⋯ » puis « Détails » ; sur Android, en faisant défiler leur carte vers le bas. À modifier dans « Mon programme ».</p>
          <ul className="ec-rules">
            {data.rules.map((r) => <li key={r.title}><span aria-hidden="true">{r.icon}</span><div><b>{r.title}</b><p>{r.text}</p></div></li>)}
          </ul>
        </section>
      )}

      {printing && createPortal(
        <div className={`ec-print-root ec-print-${format}`} aria-hidden="true">
          <Poster name={name} logo={data.business.logo_url} pitch={card?.pitch} colors={card?.colors} qr={data.qrPng} print />
        </div>,
        document.body,
      )}
    </div>
  );
}

/** Les 3 modèles de la carte (6 nov. 2026) : iPhone récent (iOS 27, la carte en grand), iPhone (Apple Wallet), Android (Google Wallet).
 *  Un modèle que le logiciel de cartes n'a pas pu dessiner n'est pas proposé. */
const MODELES = [
  ["recent", "iPhone récent", "Sur un iPhone récent (iOS 27) : la carte en grand."],
  ["iphone", "iPhone", "Sur iPhone, dans Apple Wallet."],
  ["android", "Android", "Sur Android, dans Google Wallet."],
];
/** « Notification à 100 m » (gérant seulement, 3-4 déc. 2026, IFC et ses 2 roulottes) : Activée / Coupée, les emplacements
 *  posés sur une carte (ou au GPS du téléphone, « Je suis ici », sur place), le message, et les horaires d'ouverture (rien hors
 *  horaires). Tout se fait ici, sur walty.fr. */
const JOURS = [[1, "Lundi"], [2, "Mardi"], [3, "Mercredi"], [4, "Jeudi"], [5, "Vendredi"], [6, "Samedi"], [0, "Dimanche"]];
const hm = (p, k) => (!p ? "" : p.slice(k, k + 4) === "2400" ? "00:00" : `${p.slice(k, k + 2)}:${p.slice(k + 2, k + 4)}`);
const VIDE = [{ n: "Emplacement 1", a: null, o: null }];
const arrondi = (x) => Math.round(x * 1e6) / 1e6;
const CarteLieux = dynamic(() => import("./CarteLieux"), { ssr: false, loading: () => <div className="lx-carte lx-attente">Chargement de la carte…</div> });
function Proche({ say }) {
  const [r, setR] = useState(null);
  const [busy, setBusy] = useState("");
  const [pts, setPts] = useState(null); // emplacements en cours de modification (null = ceux enregistrés)
  const [msg, setMsg] = useState(null);
  const [actif, setActif] = useState(0);
  const [vue, setVue] = useState("plan");
  const [vise, setVise] = useState(null);
  const [h, setH] = useState(null); // horaires en cours de saisie : 7 cases { on, de, a }
  const [adr, setAdr] = useState("");
  useEffect(() => {
    let on = true;
    api("lieux").then((x) => on && setR(x));
    return () => { on = false; };
  }, []);
  const send = async (body, ok) => {
    setBusy(body.action);
    const x = await post("lieux", body);
    setBusy("");
    if (!x.ok) return say?.(x.error || "Pas enregistré : réessayez.");
    setR(x);
    say?.(ok);
    return x;
  };
  const lieux = r?.lieux || [];
  const liste = pts || (lieux.length ? lieux : VIDE);
  const message = msg ?? r?.message ?? "";
  const change = pts !== null || (msg !== null && msg.trim() !== (r?.message || ""));
  const cur = Math.min(actif, liste.length - 1);
  const poser = (i, a, o, z) => {
    const next = liste.map((p, k) => (k === i ? { ...p, a: arrondi(a), o: arrondi(o) } : p));
    setPts(next);
    const suivant = next.findIndex((p) => p.a == null);
    setActif(suivant >= 0 ? suivant : i);
    if (z) setVise({ a, o, z });
  };
  const choisir = (i) => {
    setActif(i);
    if (liste[i]?.a != null) setVise({ a: liste[i].a, o: liste[i].o });
  };
  const ici = (i) => {
    if (!navigator.geolocation) return say?.("Ce téléphone ne donne pas sa position.");
    setBusy(`ici${i}`);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setBusy("");
        const m = Math.round(p.coords.accuracy || 0);
        poser(i, p.coords.latitude, p.coords.longitude, 17);
        say?.(m > 60 ? `Position peu précise (à ${m} m près) : vérifiez le point sur la carte, faites-le glisser si besoin, puis « Enregistrer ».` : `Point posé (à ${m} m près). Touchez « Enregistrer » pour le garder.`);
      },
      (e) => {
        setBusy("");
        say?.(e.code === 1 ? "Position refusée : autorisez la localisation pour walty.fr dans les réglages du téléphone, puis réessayez." : "Position introuvable : réessayez dehors, dans quelques secondes.");
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    );
  };
  // Adresse tapée → point posé (Base Adresse Nationale, IGN : couvre la Guadeloupe ; on garde le 1er résultat en Guadeloupe)
  const chercher = async (e) => {
    e.preventDefault();
    const q = adr.trim();
    if (q.length < 3) return say?.("Tapez une adresse : numéro, rue et commune.");
    setBusy("adr");
    try {
      const j = await fetch(`https://data.geopf.fr/geocodage/search?q=${encodeURIComponent(q)}&limit=10&lat=16.25&lon=-61.55`).then((x) => x.json());
      const f = (j.features || []).find(({ geometry: { coordinates: [o, a] } }) => a > 15.8 && a < 16.6 && o > -61.9 && o < -60.9);
      if (!f) return say?.("Adresse introuvable en Guadeloupe : ajoutez la commune, ou touchez la carte.");
      const [o, a] = f.geometry.coordinates;
      poser(cur, a, o, f.properties.type === "housenumber" ? 18 : 16);
      setAdr("");
      say?.(`Point posé : ${f.properties.label}. Vérifiez-le sur la carte (faites-le glisser si besoin), puis « Enregistrer ».`);
    } catch {
      say?.("Recherche impossible pour le moment : touchez la carte à la place.");
    } finally {
      setBusy("");
    }
  };
  const nommer = (i, n) => setPts(liste.map((p, k) => (k === i ? { ...p, n: n.replace(/["\\<>]/g, "").slice(0, 24) } : p)));
  const retirer = (i) => {
    const next = liste.filter((_, k) => k !== i);
    setPts(next.length ? next : VIDE);
    setActif(Math.max(0, Math.min(cur, next.length - 1)));
  };
  const ajouter = () => {
    setPts([...liste, { n: `Emplacement ${liste.length + 1}`, a: null, o: null }]);
    setActif(liste.length);
  };
  const annuler = () => { setPts(null); setMsg(null); setActif(0); };
  const saveLieux = async () => {
    const places = liste.filter((p) => p.a != null).map((p, i) => ({ n: p.n.trim() || `Emplacement ${i + 1}`, a: p.a, o: p.o }));
    if (!places.length && !window.confirm("Aucun emplacement placé : la notification à 100 m sera coupée. Continuer ?")) return;
    if (places.some((p) => p.a < 15.8 || p.a > 16.6 || p.o < -61.9 || p.o > -60.9) && !window.confirm("Un emplacement est hors de la Guadeloupe. Enregistrer quand même ?")) return;
    const x = await send(
      { action: "lieux", lieux: places, message: message.trim() },
      places.length > 1 ? `${places.length} emplacements enregistrés ✓ Les cartes se mettent à jour dans les téléphones.` : places.length ? "Emplacement enregistré ✓ Les cartes se mettent à jour dans les téléphones." : "Emplacements retirés : notification coupée.",
    );
    if (x) annuler();
  };
  const c = liste[cur];
  const consigne = !c ? "" : c.a == null ? `Touchez la carte à l'endroit exact de « ${c.n} », ou « Je suis ici » sur place.` : `« ${c.n} » est placé. Pour le corriger, touchez un autre endroit ou faites glisser le point.`;
  const edit = h || JOURS.map(([d]) => { const p = r?.horaires?.[d] ?? "1000-1900"; return { on: !r?.horaires || !!r.horaires[d], de: hm(p, 0) || "10:00", a: hm(p, 5) || "19:00" }; });
  const editH = (k, patch) => setH(JOURS.map(([d], j) => (j === k ? { ...edit[j], ...patch } : edit[j])));
  const saveH = async (tout) => {
    let cases = null;
    if (!tout) {
      cases = Array(7).fill("");
      JOURS.forEach(([d], j) => { if (edit[j].on) cases[d] = `${edit[j].de.replace(":", "")}-${edit[j].a === "00:00" ? "2400" : edit[j].a.replace(":", "")}`; });
    }
    const x = await send({ action: "horaires", h: cases }, tout ? "La notification marche à toute heure ✓" : "Horaires enregistrés ✓ La notification ne part que pendant l'ouverture.");
    if (x) setH(null);
  };
  return (
    <section className="ec-box ec-proche">
      <div className="ec-box-head">
        <h2 className="ec-h">Notification à 100 m</h2>
        {r?.ok && <span className={r.actif ? "chip chip-lagon" : "chip"}>{r.actif ? "Activée" : "Coupée"}</span>}
      </div>
      <p className="muted ec-small">Quand un client passe à moins de 100 m d'un de vos emplacements, sa carte de fidélité s'affiche sur l'écran de son téléphone, avec votre message.</p>
      {!r ? <p className="faint">Chargement…</p> : !r.ok ? <p className="ec-info">{r.error || "Indisponible pour le moment."}</p> : (
        <>
          {lieux.length > 0 && (
            <label className="ec-switch">
              <input type="checkbox" checked={r.actif} disabled={!!busy} onChange={() => send({ action: "actif", on: !r.actif }, r.actif ? "Notification à 100 m coupée." : "Notification à 100 m activée ✓")} />
              <span>
                <b>{r.actif ? "Notification activée" : "Notification coupée"}</b>
                <em>{r.actif ? (r.horaires && !r.ouvert ? "En pause en ce moment : vous êtes fermé (voir les horaires)." : "Les cartes de vos clients connaissent vos emplacements.") : "Cochez pour la rallumer."}</em>
              </span>
            </label>
          )}
          <h3 className="ec-h3">Vos emplacements</h3>
          <form className="lx-adresse" onSubmit={chercher}>
            <input className="input" type="search" enterKeyHint="search" value={adr} onChange={(e) => setAdr(e.target.value)} placeholder={`Adresse de « ${c?.n || "l'emplacement"} »`} aria-label="Adresse de l'emplacement" />
            <button type="submit" className="btn btn-primary btn-sm" disabled={!!busy}>{busy === "adr" ? "Recherche…" : "Placer"}</button>
          </form>
          <div className="lx-boite">
            <CarteLieux pts={liste} actif={cur} vue={vue} vise={vise} onPlace={poser} onSelect={choisir} />
            <div className="lx-vues" role="group" aria-label="Type de carte">
              {[["plan", "Plan"], ["satellite", "Satellite"]].map(([k, t]) => (
                <button key={k} type="button" aria-pressed={vue === k} onClick={() => setVue(k)}>{t}</button>
              ))}
            </div>
          </div>
          <p className="lx-consigne" aria-live="polite">{consigne}</p>
          <ol className="ec-lieux">
            {liste.map((l, i) => (
              <li key={i} className={i === cur ? "is-on" : ""}>
                <button type="button" className={l.a != null ? "ec-lieu-num" : "ec-lieu-num is-vide"} aria-label={`Choisir « ${l.n} »`} aria-current={i === cur} onClick={() => choisir(i)}>{i + 1}</button>
                <input className="input" value={l.n} maxLength={24} aria-label={`Nom de l'emplacement ${i + 1}`} onFocus={() => setActif(i)} onChange={(e) => nommer(i, e.target.value)} />
                {(liste.length > 1 || l.a != null) && <button type="button" className="ec-lieu-x" aria-label={`Retirer « ${l.n} »`} title="Retirer" disabled={!!busy} onClick={() => retirer(i)}><Icon name="x" size={16} /></button>}
                <div className="ec-lieu-bas">
                  <em className={l.a != null ? "is-ok" : ""}>{l.a != null ? "Placé ✓" : "À placer"}</em>
                  <button type="button" className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => ici(i)}>
                    <Icon name="pin" size={16} /> {busy === `ici${i}` ? "Position…" : "Je suis ici"}
                  </button>
                </div>
              </li>
            ))}
          </ol>
          {liste.length < 6 && <button type="button" className="btn btn-ghost btn-sm" onClick={ajouter}>+ Ajouter un emplacement</button>}
          <label className="lx-msg">
            <span>Message sur le téléphone du client <em>(facultatif)</em></span>
            <input className="input" value={message} maxLength={80} placeholder="Ex. : On est dans le coin : viens goûter nos sorbets !" onChange={(e) => setMsg(e.target.value)} />
          </label>
          <div className="ec-actions">
            <button type="button" className="btn btn-primary" disabled={!!busy || !change} onClick={saveLieux}>{busy === "lieux" ? "Enregistrement…" : "Enregistrer les emplacements"}</button>
            {change && <button type="button" className="btn btn-ghost" disabled={!!busy} onClick={annuler}>Annuler</button>}
          </div>
          {change && <p className="lx-pas-fini">Modifications pas encore enregistrées.</p>}

          <h3 className="ec-h3">Horaires d'ouverture</h3>
          <p className="faint ec-small">{r.horaires ? "La notification ne part que pendant ces horaires (heure de Guadeloupe)." : "Pour l'instant, la notification marche à toute heure. Réglez vos horaires pour qu'elle ne parte que quand vous êtes ouvert."}</p>
          <div className="ec-horaires">
            {JOURS.map(([d, nom], j) => (
              <div key={d} className={edit[j].on ? "" : "is-off"}>
                <label><input type="checkbox" checked={edit[j].on} onChange={(e) => editH(j, { on: e.target.checked })} /> {nom}</label>
                {edit[j].on ? (
                  <span><input className="input" type="time" step="900" value={edit[j].de} aria-label={`${nom} : ouverture`} onChange={(e) => editH(j, { de: e.target.value })} /> à <input className="input" type="time" step="900" value={edit[j].a} aria-label={`${nom} : fermeture`} onChange={(e) => editH(j, { a: e.target.value })} /></span>
                ) : <em>Fermé</em>}
              </div>
            ))}
          </div>
          <div className="ec-actions">
            <button type="button" className="btn btn-primary" disabled={!!busy} onClick={() => saveH(false)}>Enregistrer les horaires</button>
            {r.horaires && <button type="button" className="btn btn-ghost" disabled={!!busy} onClick={() => saveH(true)}>À toute heure</button>}
          </div>
        </>
      )}
    </section>
  );
}

function Modeles({ name, logo, card }) {
  const dispo = MODELES.filter(([k]) => k === "iphone" || (k === "recent" ? card.poster : card.google));
  const [vue, setVue] = useState(dispo[0][0]);
  const actif = dispo.find(([k]) => k === vue) || dispo[0];
  return (
    <>
      {dispo.length > 1 && (
        <div className="ec-seg ec-modeles" role="radiogroup" aria-label="Modèle de téléphone">
          {dispo.map(([k, t]) => (
            <label key={k}><input type="radio" name="ec-modele" checked={actif[0] === k} onChange={() => setVue(k)} /><span>{t}</span></label>
          ))}
        </div>
      )}
      {actif[0] === "recent" ? <PosterPreview name={name} logo={logo} card={card} /> : actif[0] === "android" ? <AndroidPreview name={name} logo={logo} card={card} /> : <WalletPreview name={name} logo={logo} card={card} />}
      <p className="field-hint ec-center-text">{actif[2]} Exemple avec une cliente, Marie, à mi-parcours.</p>
    </>
  );
}

/** iPhone récent (iOS 27) : la photo de la carte en grand, avec ses tampons, et les champs par-dessus. */
function PosterPreview({ name, logo, card }) {
  const { colors, labels, sample } = card;
  return (
    <div className="ec-wallet ec-wallet-recent" style={{ background: colors.background, color: colors.foreground, "--ec-fond": colors.background }} role="img" aria-label={`Aperçu de la carte ${card.programName} sur un iPhone récent`}>
      <img className="ec-recent-photo" src={card.poster} alt="" />
      <div className="ec-wallet-top">
        <span className="ec-wallet-logo">{logo ? <img src={logo} alt="" /> : <i>{initials(name)}</i>}</span>
        {card.showLogoText && <b className="ec-wallet-name">{name}</b>}
        <span className="ec-wallet-field right"><em style={{ color: colors.label }}>{labels.balance}</em><strong>{sample.balanceValue}</strong></span>
      </div>
      <div className="ec-wallet-qr ec-recent-qr"><span><Icon name="qr" size={46} stroke={1.4} /></span></div>
      <div className="ec-wallet-fields ec-recent-bas">
        <span className="ec-wallet-field"><em style={{ color: colors.label }}>{labels.customer}</em><strong>{sample.name}</strong></span>
        {card.reward && labels.reward && <span className="ec-wallet-field right"><em style={{ color: colors.label }}>{labels.reward}</em><strong>{card.reward}</strong></span>}
      </div>
    </div>
  );
}

/** Android (Google Wallet) : le logo et le nom, le compteur, le QR code, puis l'image de la carte en bas. */
function AndroidPreview({ name, logo, card }) {
  const { colors, labels, sample } = card;
  return (
    <div className="ec-wallet ec-wallet-android" style={{ background: colors.background, color: colors.foreground }} role="img" aria-label={`Aperçu de la carte ${card.programName} sur Android`}>
      <div className="ec-android-tete">
        <span className="ec-android-logo">{logo ? <img src={logo} alt="" /> : <i>{initials(name)}</i>}</span>
        <b>{name}</b>
      </div>
      <p className="ec-android-titre">{card.programName}</p>
      <div className="ec-wallet-fields">
        <span className="ec-wallet-field"><em style={{ color: colors.label }}>{labels.balance}</em><strong>{sample.balanceValue}</strong></span>
        {card.reward && labels.reward && <span className="ec-wallet-field right"><em style={{ color: colors.label }}>{labels.reward}</em><strong>{card.reward}</strong></span>}
      </div>
      <div className="ec-wallet-qr"><span><Icon name="qr" size={54} stroke={1.4} /></span><small>QR code personnel du client</small></div>
      <img className="ec-android-photo" src={card.google} alt="" />
    </div>
  );
}

/** Aperçu de la carte telle qu'elle apparaît dans le téléphone du client (iPhone, Apple Wallet). */
function WalletPreview({ name, logo, card }) {
  const { colors, labels, sample } = card;
  return (
    <div className="ec-wallet" style={{ background: colors.background, color: colors.foreground }} role="img" aria-label={`Aperçu de la carte ${card.programName}`}>
      <div className="ec-wallet-top">
        <span className="ec-wallet-logo">{logo ? <img src={logo} alt="" /> : <i>{initials(name)}</i>}</span>
        {card.showLogoText && <b className="ec-wallet-name">{name}</b>}
        <span className="ec-wallet-field right">
          <em style={{ color: colors.label }}>{labels.balance}</em>
          <strong>{sample.balanceValue}</strong>
        </span>
      </div>
      {card.strip ? <img className="ec-wallet-strip" src={card.strip} alt="" /> : <div className="ec-wallet-strip ec-wallet-strip-empty" />}
      <div className="ec-wallet-fields">
        <span className="ec-wallet-field"><em style={{ color: colors.label }}>{labels.customer}</em><strong>{sample.name}</strong></span>
        {card.reward && labels.reward && <span className="ec-wallet-field right"><em style={{ color: colors.label }}>{labels.reward}</em><strong>{card.reward}</strong></span>}
      </div>
      <div className="ec-wallet-qr"><span><Icon name="qr" size={54} stroke={1.4} /></span><small>QR code personnel du client</small></div>
    </div>
  );
}

/** L'affiche du comptoir (écran et impression). */
function Poster({ name, logo, pitch, colors, qr, print = false }) {
  const bg = colors?.background || "#0B6474";
  const fg = colors?.foreground || "#FFFFFF";
  return (
    <div className={`ec-poster ${print ? "is-print" : ""}`} style={{ background: bg, color: fg }}>
      {logo ? <img className="ec-poster-logo" src={logo} alt="" /> : <span className="ec-poster-logo ec-poster-initials">{initials(name)}</span>}
      <b className="ec-poster-name">{name}</b>
      <span className="ec-poster-title">Votre carte de fidélité est ici</span>
      {pitch && <span className="ec-poster-pitch">{pitch} 🎁</span>}
      <span className="ec-poster-qr"><img src={qr} alt="QR code d'inscription à la carte de fidélité" /></span>
      <ol className="ec-poster-steps">{STEPS.map((s) => <li key={s}>{s}</li>)}</ol>
      <span className="ec-poster-foot">Gratuit · Aucune application à installer · iPhone et Android</span>
    </div>
  );
}

/* ───────── Affiche en image (PNG, format A5 à 150 points par pouce) ───────── */
const loadImg = (src) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
function wrap(g, text, maxW) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = "";
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}
async function drawPoster({ name, logo, pitch, colors, qr }) {
  const W = 1240, H = 1748;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  const fg = colors?.foreground || "#FFFFFF";
  g.fillStyle = colors?.background || "#0B6474";
  g.fillRect(0, 0, W, H);
  g.textAlign = "center";
  g.fillStyle = fg;
  const font = (w, s) => `${w} ${s}px "Manrope Variable", "Segoe UI", system-ui, sans-serif`;
  let y = 110;
  const box = (x, yy, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, yy, w, h, r); else g.rect(x, yy, w, h); g.fill(); };
  if (logo) {
    try {
      const img = await loadImg(logo);
      g.fillStyle = "#FFFFFF";
      box(W / 2 - 110, y, 220, 220, 40);
      const s = Math.min(180 / img.width, 180 / img.height);
      g.drawImage(img, W / 2 - (img.width * s) / 2, y + 110 - (img.height * s) / 2, img.width * s, img.height * s);
      y += 270;
    } catch { /* sans logo */ }
  }
  g.fillStyle = fg;
  g.font = font(800, 78);
  for (const l of wrap(g, name, W - 160)) { y += 84; g.fillText(l, W / 2, y); }
  y += 74;
  g.font = font(600, 50);
  g.fillText("Votre carte de fidélité est ici", W / 2, y);
  if (pitch) {
    g.font = font(800, 44);
    for (const l of wrap(g, `${pitch} 🎁`, W - 200)) { y += 62; g.fillText(l, W / 2, y); }
  }
  y += 50;
  const qrImg = await loadImg(qr);
  const Q = 640;
  g.fillStyle = "#FFFFFF";
  box(W / 2 - Q / 2 - 24, y, Q + 48, Q + 48, 44);
  g.drawImage(qrImg, W / 2 - Q / 2, y + 24, Q, Q);
  y += Q + 48 + 80;
  g.fillStyle = fg;
  g.font = font(700, 38);
  g.textAlign = "left";
  const left = 230;
  STEPS.forEach((s, i) => { g.fillText(`${i + 1}. ${s}`, left, y + i * 56); });
  y += STEPS.length * 56 + 40;
  g.textAlign = "center";
  g.globalAlpha = 0.8;
  g.font = font(600, 30);
  g.fillText("Gratuit · Aucune application à installer · iPhone et Android", W / 2, Math.min(H - 60, y));
  g.globalAlpha = 1;
  return c.toDataURL("image/png");
}
