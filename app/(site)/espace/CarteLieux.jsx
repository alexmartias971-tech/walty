"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

/** La carte des emplacements (« Notification à 100 m », 4 déc. 2026 : sur walty.fr, plus sur le CRM). Toucher la carte pose
 *  l'emplacement choisi ; un point se corrige en le faisant glisser. Le cercle montre la zone des 100 m. Fond « Plan » sombre et
 *  épuré, peu de routes et de détails (Esri « Dark Gray Canvas » + ses noms, demande d'Alexandre du 7 déc. 2026 ; CARTO demande
 *  désormais une clé) ou « Satellite » (Esri). */
const CENTRE = [16.25, -61.55];
const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services";
const FONDS = {
  // fond gris foncé jusqu'au niveau 16 en Guadeloupe (agrandi au-delà), et la couche des noms par-dessus
  plan: [`${ESRI}/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}`, "© Esri, HERE, Garmin, © OpenStreetMap", 16, `${ESRI}/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}`],
  // au-delà du niveau 17, pas d'image partout en Guadeloupe (« Map data not yet available ») : on agrandit celle du niveau 17
  satellite: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", "Imagerie © Esri", 17],
};

export default function CarteLieux({ pts, actif, vue, vise, onPlace, onSelect }) {
  const el = useRef(null);
  const map = useRef(null);
  const couche = useRef(null);
  const fond = useRef(null);
  const cb = useRef({});
  cb.current = { onPlace, onSelect, actif };

  useEffect(() => {
    const m = L.map(el.current, { zoomControl: true });
    m.attributionControl.setPrefix(false);
    couche.current = L.layerGroup().addTo(m);
    const places = pts.filter((p) => p.a != null);
    if (places.length > 1) m.fitBounds(places.map((p) => [p.a, p.o]), { padding: [50, 50], maxZoom: 17 });
    else if (places.length) m.setView([places[0].a, places[0].o], 17);
    else m.setView(CENTRE, 10);
    m.on("click", (e) => {
      cb.current.onPlace(cb.current.actif, e.latlng.lat, e.latlng.lng);
      if (m.getZoom() < 16) m.flyTo(e.latlng, 17, { duration: 0.6 });
    });
    map.current = m;
    const t = setTimeout(() => m.invalidateSize(), 80);
    return () => { clearTimeout(t); m.remove(); map.current = null; fond.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    if (fond.current) m.removeLayer(fond.current);
    const [url, attribution, maxNativeZoom, noms] = FONDS[vue] || FONDS.plan;
    const opts = { maxZoom: 19, maxNativeZoom, referrerPolicy: "strict-origin" };
    fond.current = L.layerGroup([L.tileLayer(url, { ...opts, attribution }), ...(noms ? [L.tileLayer(noms, opts)] : [])]).addTo(m);
  }, [vue]);

  useEffect(() => {
    const g = couche.current;
    if (!g) return;
    g.clearLayers();
    pts.forEach((p, i) => {
      if (p.a == null) return;
      const on = i === actif;
      L.circle([p.a, p.o], { radius: 100, color: "#ff5b1f", weight: 1.5, opacity: 0.8, dashArray: "4 6", fillColor: "#ff5b1f", fillOpacity: on ? 0.16 : 0.08, interactive: false }).addTo(g);
      const mk = L.marker([p.a, p.o], {
        icon: L.divIcon({ className: on ? "lx-pin is-on" : "lx-pin", html: `<span><b>${i + 1}</b></span>`, iconSize: [36, 46], iconAnchor: [18, 44] }),
        draggable: true,
        keyboard: false,
        title: p.n,
        zIndexOffset: on ? 1000 : 0,
      }).addTo(g);
      mk.on("click", () => cb.current.onSelect(i));
      mk.on("dragend", () => { const q = mk.getLatLng(); cb.current.onPlace(i, q.lat, q.lng); });
    });
  }, [pts, actif]);

  useEffect(() => {
    const m = map.current;
    if (m && vise) m.flyTo([vise.a, vise.o], Math.max(m.getZoom(), vise.z || 17), { duration: 0.6 });
  }, [vise]);

  return <div ref={el} className="lx-carte" />;
}
