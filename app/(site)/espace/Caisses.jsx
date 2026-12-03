"use client";

import { useCallback, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { fmtAgo, fmtDateTime, invalidate, peek, post, swr } from "./outils";

/**
 * « Caisses » (gérant, 3 déc. 2026) : les passages de chaque caisse (aujourd'hui, 7 jours, 30 jours) pour les comparer,
 * le nom et le code de chaque caisse, ouverte / fermée (fermée : plus de scan, rien n'est envoyé aux clients),
 * l'ajout d'une caisse, et les derniers tampons « hors limite » (avec la raison).
 * Une caisse se connecte sur walty.fr/espace, onglet « Caisse » : l'e-mail du commerce + le code de SA caisse.
 */
export default function Caisses({ guard, say }) {
  const cached = peek("caisses");
  const [data, setData] = useState(cached?.ok ? cached : null);
  const [error, setError] = useState("");
  const [edit, setEdit] = useState(null); // { id|null, field: "label"|"code"|"new" }

  const load = useCallback(async () => {
    await swr("caisses", (r) => {
      if (!guard(r)) return;
      if (!r.ok) return setError(r.error || "Impossible de charger les caisses.");
      setError("");
      setData(r);
    });
  }, [guard]);
  useEffect(() => { load(); }, [load]);

  async function save(body) {
    const r = await post("caisses", body);
    if (!guard(r)) return r;
    if (r.ok) {
      say(r.done || "Caisse enregistrée ✓");
      setEdit(null);
      invalidate("caisses");
      load();
    }
    return r;
  }

  if (!data) {
    return error ? <p className="ec-alert" role="alert">{error}</p> : <p className="ec-wait" role="status">Chargement des caisses…</p>;
  }
  const list = data.caisses.filter((c) => c.is_active || c.month > 0);
  const total = list.reduce((n, c) => n + c.month, 0);

  return (
    <div className="ec-panel ec-caisses">
      <p className="muted ec-small">
        Chaque caisse s'ouvre sur <b>walty.fr/espace</b>, onglet <b>« Caisse »</b> : l'e-mail du commerce et le code de la caisse.
        Une caisse scanne, voit les clients et l'historique, mais ne touche ni au programme, ni aux chiffres, ni aux messages.
      </p>

      {list.map((c) => (
        <section key={c.id} className="ec-box ec-caisse">
          <div className="ec-box-head">
            <h2 className="ec-h">
              {c.gerant ? "Vous (gérant)" : c.label}{!c.is_active && <span className="faint"> · désactivée</span>}
              {!c.gerant && c.is_active && <span className={`chip ${c.ferme ? "chip-orange" : "chip-lagon"} ec-etat`}>{c.ferme ? "Fermée" : "Ouverte"}</span>}
            </h2>
            <span className="faint ec-small">{c.last_used_at ? `Utilisée ${fmtAgo(c.last_used_at).toLowerCase()}` : "Jamais utilisée"}</span>
          </div>
          <div className="ec-kpis ec-kpis-3">
            <Tile label="Aujourd'hui" value={c.today} />
            <Tile label="7 jours" value={c.week} />
            <Tile label="30 jours" value={c.month} />
          </div>
          {total > 0 && (
            <div className="ec-share" aria-label={`${Math.round((c.month / total) * 100)} % des passages sur 30 jours`}>
              <i style={{ width: `${(c.month / total) * 100}%` }} />
              <span>{Math.round((c.month / total) * 100)} % des passages (30 j){c.over_month ? ` · ${c.over_month} hors limite` : ""}</span>
            </div>
          )}
          {!c.gerant && c.is_active && (
            <label className="ec-switch">
              <input type="checkbox" checked={!c.ferme} onChange={() => save({ id: c.id, ferme: !c.ferme })} />
              <span>
                <b>{c.ferme ? "Caisse fermée" : "Caisse ouverte"}</b>
                <em>{c.ferme ? "Plus personne ne scanne avec cette caisse. Cochez pour la rouvrir." : "Décochez pour la fermer (le soir, un jour de repos…)."} Les clients ne sont pas prévenus.</em>
              </span>
            </label>
          )}
          {!c.gerant && c.is_active && (
            edit?.id === c.id ? (
              <CaisseForm field={edit.field} label={c.label} onCancel={() => setEdit(null)} onSave={(b) => save({ id: c.id, ...b })} />
            ) : (
              <div className="ec-inline ec-caisse-btns">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEdit({ id: c.id, field: "label" })}><Icon name="edit" size={16} /> Renommer</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEdit({ id: c.id, field: "code" })}><Icon name="shield" size={16} /> Changer le code</button>
              </div>
            )
          )}
        </section>
      ))}

      {edit?.field === "new" ? (
        <section className="ec-box">
          <h2 className="ec-h">Nouvelle caisse</h2>
          <CaisseForm field="new" onCancel={() => setEdit(null)} onSave={save} />
        </section>
      ) : (
        <button type="button" className="btn btn-dark ec-full" onClick={() => setEdit({ id: null, field: "new" })}><Icon name="plus" size={18} /> Ajouter une caisse</button>
      )}

      <section className="ec-box" aria-labelledby="ec-over-h">
        <h2 id="ec-over-h" className="ec-h">Tampons hors limite</h2>
        {data.depassements.length === 0 ? (
          <p className="muted ec-small">Aucun pour l'instant. Quand une caisse dépasse la limite du jour, la raison s'affiche ici.</p>
        ) : (
          <ul className="ec-overlist">
            {data.depassements.map((d, i) => (
              <li key={i}>
                <b>{d.client || "Client"}</b>
                <span>{d.reason}</span>
                <em>{fmtDateTime(d.at)} · {d.caisse || "Caisse"}</em>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Tile({ label, value }) {
  return (
    <div className="ec-kpi">
      <b>{value ?? "—"}</b>
      <span>{label}</span>
    </div>
  );
}

/** Renommer, changer le code, ou créer une caisse (nom + code). */
function CaisseForm({ field, label = "", onSave, onCancel }) {
  const [name, setName] = useState(field === "new" ? "" : label);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const askName = field !== "code";
  const askCode = field !== "label";

  async function submit(e) {
    e.preventDefault();
    if (askName && !name.trim()) return setError("Donnez un nom à la caisse.");
    if (askCode && !/^[0-9]{6,8}$/.test(code)) return setError("Le code : 6 à 8 chiffres.");
    setBusy(true);
    setError("");
    const r = await onSave({ ...(askName ? { label: name.trim() } : {}), ...(askCode ? { code } : {}) });
    setBusy(false);
    if (!r?.ok) setError(r?.error || "Impossible d'enregistrer.");
  }
  return (
    <form className="ec-form" onSubmit={submit} noValidate>
      {askName && (
        <div className="field">
          <label htmlFor="ec-caisse-nom">Nom de la caisse</label>
          <input id="ec-caisse-nom" className="input" value={name} maxLength={40} placeholder="Ex. : Sainte-Anne 3" onChange={(e) => { setName(e.target.value); setError(""); }} autoFocus />
        </div>
      )}
      {askCode && (
        <div className="field">
          <label htmlFor="ec-caisse-code">{field === "new" ? "Code de la caisse" : "Nouveau code"}</label>
          <input
            id="ec-caisse-code"
            className="input ec-code-in"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            maxLength={8}
            value={code}
            onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 8)); setError(""); }}
            autoFocus={!askName}
          />
          <p className="field-hint">6 à 8 chiffres. Le même code peut servir à plusieurs caisses : l'employé choisit ensuite la sienne. Les téléphones déjà connectés devront le retaper.</p>
        </div>
      )}
      {error && <p className="ec-alert" role="alert">{error}</p>}
      <div className="ec-inline">
        <button className="btn btn-primary" disabled={busy}>{busy ? "Un instant…" : field === "new" ? "Créer la caisse" : "Enregistrer"}</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Annuler</button>
      </div>
    </form>
  );
}
