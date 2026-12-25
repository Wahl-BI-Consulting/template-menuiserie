import "./menu.js";
import { ESSENCES, atelierRendu } from "./bois.js";
import { detail, fr, pourEcran, pourPapier, reperes } from "./feuille.js";
import { qr } from "./qr.js";
import { assemblage, bibliotheque, cadrer, chambre, cuisine, debit, dressing, escalier, niveaux, planche, table } from "./meubles.js";

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const calme = matchMedia("(prefers-reduced-motion: reduce)"), tel = () => innerWidth < 760;
const nb = (x, d = 0) => { const [e, f] = x.toFixed(d).split("."); return e.replace(/\B(?=(\d{3})+$)/g, "’") + (f ? "," + f : ""); };
const R = atelierRendu(), pixels = tel() ? 5.5e5 : 1.15e6;

/* ---------- Accueil : l'assemblage ---------- */
const angle = R.toile($("#angle"), { passes: 120, pixels: tel() ? 7e5 : 1.5e6 }), ouv = $("#ouverture"); let ecart = calme.matches ? 0 : 5, anim = 0;
// Grand écran : l'angle se place juste à droite du texte, quelle que soit la forme de la fenêtre.
const cadreAngle = () => {
  const v = $("#angle"), w = v.clientWidth, vue = { oeil: [-34, 30, 46], cible: [5.5, -4, 0], focale: 4.3, mur: -14 };
  if (w < 760) return angle.cadrer(vue); Object.assign(vue, { cible: [7, -3.4, 0], focale: 4.5, dec: [0, -0.05] }); angle.cadrer(vue);
  const but = Math.max(w * 0.41, $(".seuil-texte").getBoundingClientRect().right + 20); angle.cadrer({ ...vue, dec: [(2 * (but - angle.ecran([0, 0, -7.5])[0])) / w, -0.05] });
};
const poser = (g) => { ecart = g; angle.scene(assemblage(g)); };
cadreAngle(); poser(ecart); $(".ouvrir").hidden = false;
R.quand(() => {
  if (calme.matches) return; const t0 = performance.now() + 500, d = 2600; ouv.value = 100;
  const pas = (t) => { const f = Math.min(1, Math.max(0, (t - t0) / d)), q = f < 0.5 ? 4 * f ** 3 : 1 - (-2 * f + 2) ** 3 / 2; if (f > 0) { poser(5 * (1 - q)); ouv.value = 100 * (1 - q); } if (f < 1) anim = requestAnimationFrame(pas); };
  anim = requestAnimationFrame(pas);
});
ouv.addEventListener("input", () => { cancelAnimationFrame(anim); poser(ouv.value / 20); ouv.setAttribute("aria-valuetext", +ouv.value ? `ouvert de ${nb(ouv.value / 20, 1)} cm` : "fermé"); });

/* ---------- Bibliothèque ---------- */
const c = { L: 2400, H: 2200, P: 320, col: 3, tab: 5, portes: true, essence: "chene", mur: 4000, plaf: 2500 }; const DEPART = { ...c }; let decor = true, cote = -0.62, D;
const CURSEURS = { larg: "L", haut: "H", prof: "P", mur: "mur", plaf: "plaf" };
const meuble = R.toile($("#meuble"), { passes: 90, pixels }), svg = $("#cotes"), alerte = $("#alerte"), cm = (x) => fr(x / 10) + " cm";
const colMax = () => Math.min(6, Math.floor((c.L - 22) / 272)); // 250 mm de large au moins
const tabMax = () => { const h = c.H - 124 - (c.portes ? niveaux(c).corps : 0); return Math.min(10, Math.max(1, Math.floor((h - 160) / 182) + (c.portes ? 1 : 0))); }; // 160 mm entre deux tablettes

/* Le lien : toute la composition tient dans l'adresse, relue avec les mêmes bornes que les curseurs. */
const DEBUT = "#meuble=", adresse = () => location.origin + location.pathname + DEBUT + [c.L / 10, c.H / 10, c.P / 10, c.col, c.tab, c.portes ? "portes" : "ouvert", c.essence, c.mur / 10, c.plaf / 10].join("-");
function relire() {
  if (!location.hash.startsWith(DEBUT)) return null;
  const m = /^(\d{2,3})-(\d{2,3})-(\d{2})-(\d)-(\d{1,2})-(portes|ouvert)-([a-z]+)-(\d{3})-(\d{3})$/.exec(location.hash.slice(DEBUT.length)); if (!m || !Object.hasOwn(ESSENCES, m[7])) return false;
  const borne = (id, v) => { const i = $("#" + id); return Math.min(+i.max, Math.max(+i.min, +v)) * 10; };
  Object.assign(c, { L: borne("larg", m[1]), H: borne("haut", m[2]), P: borne("prof", m[3]), col: Math.max(1, +m[4]), tab: Math.max(1, +m[5]), portes: m[6] === "portes", essence: m[7], mur: borne("mur", m[8]), plaf: borne("plaf", m[9]) });
  return [c.L / 10, c.H / 10, c.P / 10, Math.min(6, c.col), Math.min(10, c.tab), m[6], m[7], c.mur / 10, c.plaf / 10].every((v, i) => v == m[i + 1]) ? "juste" : "borné";
}
let noter; const retenir = () => { clearTimeout(noter); noter = setTimeout(() => history.replaceState(null, "", adresse()), 400); };

/** Ce que la pièce permet : place restante, puis hauteur nécessaire pour redresser le meuble monté couché. */
function placer() {
  const cote = (c.mur - c.L) / 2, haut = c.plaf - c.H, diag = Math.hypot(c.H, c.P), avis = [];
  if (cote < 0) avis.push([`Le meuble dépasse le mur de ${cm(-2 * cote)}.`, `Ramener à ${cm(c.mur)} de large`, () => (c.L = c.mur)]);
  if (haut < 0) avis.push([`Le meuble dépasse le plafond de ${cm(-haut)}.`, `Ramener à ${cm(c.plaf)} de haut`, () => (c.H = c.plaf)]);
  const libre = avis.map((x) => x[0]).join(" ") || `${cote ? `${cm(cote)} libres de chaque côté` : "Le meuble va d’un mur à l’autre"}${haut ? `, ${cm(haut)} sous le plafond` : ", jusqu’au plafond"}.`;
  const lever = haut < 0 ? "Impossible sous ce plafond." : diag + 10 <= c.plaf ? `Monté couché, il se redresse : sa diagonale fait ${cm(diag)}.` : `Sa diagonale fait ${cm(diag)}, trop juste sous ce plafond : il se monte debout, sur place.`;
  return { avis, libre, lever };
}
/** avis : [phrase, remède, geste]. Un seul s'affiche à la fois, le suivant vient quand le premier est réglé. */
function maj(sauver = true, avis = []) {
  if (c.col > colMax()) { c.col = colMax(); avis.push([`À cette largeur, ${c.col > 1 ? c.col + " colonnes au plus" : "une seule colonne"} : il faut 250 mm par case.`]); }
  if (c.tab > tabMax()) { c.tab = tabMax(); avis.push([`À cette hauteur, ${c.tab} tablette${c.tab > 1 ? "s" : ""} par colonne au plus : il faut 160 mm entre deux tablettes.`]); }
  const { nom, rho } = ESSENCES[c.essence], bois = nom.toLowerCase(), place = placer(); D = debit(c, rho);
  for (const [i, k] of Object.entries(CURSEURS)) { $("#" + i).value = c[k] / 10; $(`#${i}-v`).textContent = c[k] / 10 + " cm"; } $("#col").textContent = c.col; $("#tab").textContent = c.tab; $("#portes").checked = c.portes; $(`input[name="essence"][value="${c.essence}"]`).checked = true;
  for (const b of $$("[data-pas]")) { const k = b.dataset.pas, v = c[k] + +b.dataset.d; b.setAttribute("aria-disabled", v < 1 || v > (k === "col" ? colMax() : tabMax())); }
  const vide = niveaux(c).hc; $("#vide").textContent = `Cases de ${cm(D.portee).replace(" cm", "")} × ${cm(vide)} de haut : un A4 debout (29,7 cm) ${vide >= 305 ? "y entre" : vide >= 297 ? "y entre tout juste" : "n’y entre pas"}.`;
  $("#place").textContent = `${place.libre} ${c.H > c.plaf ? "" : place.lever}`;
  avis.push(...place.avis);
  if (D.portee > 900) { let n = c.col; while (n < colMax() && (c.L - (n + 1) * 22) / n > 900) n++; avis.push([`Portée de ${fr(D.portee)} mm : au-delà de 900 mm, une tablette de 22 mm fléchit sous les livres.`, n !== c.col && `Passer à ${n} colonnes`, () => (c.col = n)]); }
  const [phrase = "", remede, geste] = avis[0] || []; alerte.hidden = !phrase; alerte.textContent = phrase + " ";
  if (remede) { const b = document.createElement("button"); b.type = "button"; b.className = "lien"; b.textContent = remede; b.addEventListener("click", () => { geste(); maj(); }); alerte.append(b); }
  feuille(bois, place); $("#jointe-dit").textContent = resume(); dessiner(); if (sauver) retenir();
}
const resume = () => `${c.L / 10} × ${c.H / 10} × ${c.P / 10} cm, ${ESSENCES[c.essence].nom.toLowerCase()}, ${c.col} colonne${c.col > 1 ? "s" : ""} de ${c.tab} tablette${c.tab > 1 ? "s" : ""}, ${c.portes ? "bas fermé par des portes" : "sans portes"}, environ ${nb(D.masse)} kg`;

/* La feuille d'atelier : la même à l'écran et sur le papier, où le dessin passe à l'échelle exacte. */
function feuille(bois, place) {
  const R = reperes(D), kg = ([, , l, w]) => l * w * 22e-9 * ESSENCES[c.essence].rho, grande = D.lignes.reduce((a, x) => (kg(x) > kg(a) ? x : a)), p = pourPapier(c, D), e = detail(c);
  $("#f-titre").textContent = `Bibliothèque en ${bois}, ${fr(c.L)} × ${fr(c.H)} × ${fr(c.P)} mm`;
  $("#debit-dit").textContent = `${nb(D.surface, 1)} m² de ${bois} en ${D.lignes.reduce((s, x) => s + x[1], 0)} pièces, environ ${nb(D.masse)} kg.`;
  $("#debit").innerHTML = D.lignes.map(([n, q, l, w]) => `<tr><th scope="row"><b>${R[n]}</b> ${n}</th><td>${q}</td><td>${fr(l)}</td><td>${fr(w)}</td><td>22</td></tr>`).join(""); const t = $(".debit"); t.style.display = "none"; t.offsetWidth; t.style.display = ""; // Safari garde sinon les largeurs du tableau vide
  $("#f-papier").innerHTML = p.svg; $("#f-angle").innerHTML = e.svg; $("#f-mots").textContent = e.mots; ecranFeuille(); coder(); $("#f-date").textContent = new Intl.DateTimeFormat("fr-CH", { dateStyle: "long" }).format(new Date());
  const notes = [["Assemblage", "Queues d’aronde aux deux angles du haut, tourillons ailleurs."], ["Pièce la plus lourde", `${grande[0] === "Côtés" ? "Un côté" : grande[0]}, ${fr(grande[2])} × ${fr(grande[3])} mm, ${nb(kg(grande), 1)} kg.`], ["Dans la pièce", `Mur de ${cm(c.mur)}, plafond de ${cm(c.plaf)}. ${place.libre}`], ["Mise debout", place.lever], ["Échelle", `Dessin au 1:${p.s}, détail au 1:${nb(e.s, e.s % 1 ? 1 : 0)}, imprimés à 100 %.`]];
  $("#f-notes").innerHTML = notes.map(([a, b], i) => `<div${i === 4 ? ' class="papier"' : ""}><dt>${a}</dt><dd>${b}</dd></div>`).join("");
}
let codage; const coder = () => { clearTimeout(codage); codage = setTimeout(() => { const a = adresse(), q = qr(a); $("#f-lien").textContent = a; $("#f-code").innerHTML = q && `<svg viewBox="-2 -2 41 41" aria-hidden="true"><path d="${q}"/></svg>`; }, 150); };
const ecranFeuille = () => { const v = $("#f-ecran"); if (v.clientWidth) v.innerHTML = pourEcran(c, D, v.clientWidth); };

function dessiner() {
  const [L, H, P] = [c.L / 10, c.H / 10, c.P / 10], g = cote > 0.3, s = g ? 1 : -1, ch = chambre(c, c.mur, c.plaf), vide = Math.max(0, (c.mur - c.L) / 20);
  // La silhouette se tient du côté opposé à la cote de hauteur, dans la place libre s'il y en a
  const pas = Math.min(42, vide - 30), qui = decor ? [g ? -pas : L + pas, P + 55] : null;
  meuble.scene([...ch.blocs, ...bibliotheque(c, decor ? (tel() ? 22 : 40) : 0)], qui); cadrer(meuble, ch.min, [ch.max[0], Math.max(ch.max[1], H), ch.max[2]], [cote, 0.2, 1], tel() ? [0.02, 0.03, 0.02, 0.13] : [0.03, 0.04, 0.03, 0.08], { sol: -5, lumiere: [cote > 0.3 ? 0.62 : -0.62, 0.62, 0.52] });
  // Cotes : largeur au sol, hauteur sur le côté proche, profondeur sur le dessus, portée dans la première case ouverte
  const x = g ? L : 0, y = niveaux(c).base / 10 + 3.5, T = [[[0, 0, P + 14], [L, 0, P + 14], L, 0, 18], [[x + s * 10, 0, P], [x + s * 10, H, P], H, s * 8, 4], [[x + s * 10, H, 0], [x + s * 10, H, P], P, s * 8, -8], [[2.2, y, P - 1], [2.2 + D.portee / 10, y, P - 1], D.portee / 10, 0, 5]];
  svg.innerHTML = T.map(([a, b, v, dx, dy], i) => {
    const p = meuble.ecran(a), q = meuble.ecran(b), n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[1] - p[1]) / n * 6, (p[0] - q[0]) / n * 6], f = (z) => `M${(z[0] - u[0]).toFixed(1)} ${(z[1] - u[1]).toFixed(1)}l${(u[0] * 2).toFixed(1)} ${(u[1] * 2).toFixed(1)}`;
    if (i === 3 && n < 40) return ""; const vert = Math.abs(q[1] - p[1]) > Math.abs(q[0] - p[0]);
    const lx = (p[0] + q[0]) / 2 + dx, ly = (p[1] + q[1]) / 2 + dy, fiche = i === 3 ? `<rect x="${(lx - 25).toFixed(1)}" y="${(ly - 16).toFixed(1)}" width="50" height="22" rx="3"/>` : "";
    return `<path d="M${p.map((z) => z.toFixed(1))}L${q.map((z) => z.toFixed(1))}${f(p)}${f(q)}"${i === 3 && D.portee > 900 ? ' class="trop"' : ""}/>${fiche}<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${vert || i === 2 ? (s < 0 ? "end" : "start") : "middle"}">${nb(v, Number.isInteger(Math.round(v * 100) / 100) ? 0 : 1)}</text>`;
  }).join("");
}
for (const [i, k] of Object.entries(CURSEURS)) $("#" + i).addEventListener("input", (e) => { c[k] = e.target.value * 10; maj(); });
$("#biblio").addEventListener("click", (e) => { const b = e.target.closest("[data-pas]"); if (!b) return; const k = b.dataset.pas, v = c[k] + +b.dataset.d; if (v < 1) return; if (b.getAttribute("aria-disabled") === "true") { alerte.hidden = false; alerte.textContent = k === "col" ? (v > 6 ? "Six colonnes au plus dans cet outil." : `${v} colonnes demandent au moins ${nb(Math.ceil((v * 272 + 22) / 10))} cm de large.`) : v > 10 ? "Dix tablettes par colonne au plus dans cet outil." : `Il faut 160 mm entre deux tablettes : ${c.tab} par colonne au plus à cette hauteur.`; return; } c[k] = v; maj(); });
$("#portes").addEventListener("change", (e) => { c.portes = e.target.checked; maj(); });
$("#livres").addEventListener("change", (e) => { decor = e.target.checked; dessiner(); });
for (const i of $$('input[name="essence"]')) i.addEventListener("change", () => { c.essence = i.value; maj(); });
for (const b of $$("[data-angle]")) b.addEventListener("click", () => { cote = +b.dataset.angle; for (const x of $$("[data-angle]")) x.setAttribute("aria-pressed", x === b); dessiner(); });
$("#biblio").addEventListener("submit", (e) => e.preventDefault());
{ // Le meuble tourne aussi en le faisant glisser
  let x0 = null; const v = $("#meuble"); v.addEventListener("pointerdown", (e) => { x0 = e.clientX; v.setPointerCapture(e.pointerId); });
  v.addEventListener("pointermove", (e) => { if (x0 === null) return; cote = Math.max(-1, Math.min(1, cote - (e.clientX - x0) * 0.004)); x0 = e.clientX; for (const x of $$("[data-angle]")) x.setAttribute("aria-pressed", false); dessiner(); });
  for (const n of ["pointerup", "pointercancel"]) v.addEventListener(n, () => (x0 = null));
}
$("#biblio").hidden = false; $("#jointe").hidden = false;
$("#imprimer").addEventListener("click", () => print());
$("#lien").addEventListener("click", async () => {
  const url = adresse(), dit = $("#lien-dit"), lu = $("#lien-lu"); lu.hidden = true;
  if (navigator.share && matchMedia("(pointer: coarse)").matches) return navigator.share({ title: $("#f-titre").textContent, url }).catch(() => {});
  try { await navigator.clipboard.writeText(url); dit.textContent = "Lien copié. Il rouvre ce meuble avec les mêmes cotes."; }
  catch { dit.textContent = "Lien à copier :"; lu.value = url; lu.hidden = false; lu.focus(); lu.select(); }
});
const ouvrirLien = () => { const r = relire(); if (r === null) return; if (!r) Object.assign(c, DEPART); maj(!!r, r === "juste" ? [] : [[r ? "Ce lien sortait des limites de l’outil : les cotes ont été ramenées au possible." : "Ce lien est incomplet : voici la bibliothèque de départ."]]); $("#dessiner").scrollIntoView({ behavior: "instant" }); };
addEventListener("hashchange", ouvrirLien);

/* ---------- Échantillons, planches et ouvrages ---------- */
const images = [], FORET = [0x1f, 0x3a, 0x2b].map((x) => ((x / 255 + 0.055) / 1.055) ** 2.4); // même vert que .essences
for (const v of $$("[data-echantillon]")) { const t = R.toile(v, { passes: 48 }), k = v.dataset.echantillon; t.scene(planche(k, Object.keys(ESSENCES).indexOf(k))); images.push(() => t.cadrer({ oeil: [70, 80, 44], cible: [70, 0, 13], focale: 10.5 })); }
for (const v of $$("[data-planche]")) { const t = R.toile(v, { passes: 90, pixels }), k = v.dataset.planche; t.scene(planche(k, Object.keys(ESSENCES).indexOf(k))); images.push(() => cadrer(t, [0, 0, 0], tel() ? [70, 6, 26] : [92, 6, 26], [-0.2, 0.8, 1], [0.02, 0.06, 0, 0.1], { sol: 0, lumiere: [-0.62, 0.5, 0.3], fond: FORET })); }
const VUES = { cuisine: [cuisine, [-3, 0, 0], [364, 228, 63], [-0.55, 0.3, 1], [0.03, 0.12, 0.08, 0.07], { sol: 0, mur: 0 }], escalier: [escalier, [0, 0, 0], [412, 300, 97], [-0.9, 0.2, 1], [0.03, 0.1, 0.05, 0.07], { sol: 0, mur: 0 }], table: [table, [0, 0, 0], [230, 75, 146], [-0.8, 0.55, 1], tel() ? [0.03, 0.05, 0.03, 0.08] : [0.27, 0.05, 0.05, 0.08], { sol: 0 }], dressing: [dressing, [0, 0, 0], [307, 238, 60], [0.5, 0.12, 1], [0.1, 0.12, 0.08, 0.07], { sol: 0, mur: 0, lumiere: [0.42, 0.6, 0.72] }] };
for (const v of $$("[data-scene]")) { const t = R.toile(v, { passes: 110, pixels }), [f, a, b, dir, m, plus] = VUES[v.dataset.scene]; t.scene(f()); images.push(() => cadrer(t, a, b, dir, m, plus)); }
for (const f of images) f();
for (const b of $$("[data-essence]")) b.addEventListener("click", () => { c.essence = b.dataset.essence; maj(); $("#dessiner").scrollIntoView({ behavior: calme.matches ? "auto" : "smooth" }); $(`input[name="essence"][value="${c.essence}"]`).focus({ preventScroll: true }); });
let att, lar = innerWidth; addEventListener("resize", () => { clearTimeout(att); att = setTimeout(() => { if (innerWidth === lar) return; lar = innerWidth; cadreAngle(); if (R.toiles === undefined) angle.relancer(); dessiner(); ecranFeuille(); for (const f of images) f(); }, 120); });

/* ---------- Demande de devis ---------- */
{ // Jours ouvrables à venir, fériés vaudois exclus
  const paques = (a) => { const g = a % 19, s = Math.floor(a / 100), h = (s - Math.floor(s / 4) - Math.floor((8 * s + 13) / 25) + 19 * g + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)), j = (a + Math.floor(a / 4) + i + 2 - s + Math.floor(s / 4)) % 7, l = i - j, m = 3 + Math.floor((l + 40) / 44); return new Date(a, m - 1, l + 28 - 31 * Math.floor(m / 4)); };
  const ferie = (d) => { const p = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - paques(d.getFullYear())) / 864e5), q = `${d.getDate()}.${d.getMonth() + 1}`; return ["1.1", "2.1", "1.8", "25.12"].includes(q) || [-2, 1, 39, 50].includes(p) || (d.getMonth() === 8 && d.getDay() === 1 && d.getDate() > 15 && d.getDate() < 23); };
  const f = new Intl.DateTimeFormat("fr-CH", { weekday: "long", day: "numeric", month: "long" }); let vu = "";
  const proposer = () => { // refait au changement de jour, si la page reste ouverte
    const d = new Date(), s = $("#d-jour"), choix = s.value; if (d.toDateString() === vu) return; vu = d.toDateString(); s.length = 1; d.setDate(d.getDate() + 1);
    for (let n = 0; n < 12; d.setDate(d.getDate() + 1)) { if (d.getDay() % 6 === 0 || ferie(d)) continue; n++; const t = f.format(d).replace(/ 1 /, " 1er "); s.add(new Option(t[0].toUpperCase() + t.slice(1))); }
    s.value = choix; if (s.selectedIndex < 0) s.selectedIndex = 0;
  };
  proposer(); setInterval(proposer, 60000); document.addEventListener("visibilitychange", proposer);
}
const form = $("#demande"), relu = $("#relu");
const REGLES = { lieu: [(v) => v.length > 1, "Indiquez la localité du chantier."], nom: [(v) => v.length > 1, "Indiquez un nom."], contact: [(v) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v) || (/^[+\d\s()./-]+$/.test(v) && v.replace(/\D/g, "").length >= 9), "Indiquez un numéro complet ou un courriel valable."] };
const juger = (i) => { const r = REGLES[i.name]; if (!r) return true; const ok = r[0](i.value.trim()), e = document.getElementById(i.getAttribute("aria-describedby")); if (ok) i.removeAttribute("aria-invalid"); else i.setAttribute("aria-invalid", "true"); e.textContent = ok ? "" : r[1]; return ok; };
form.addEventListener("focusout", (e) => e.target.value && juger(e.target));
form.addEventListener("input", (e) => e.target.hasAttribute("aria-invalid") && juger(e.target));
form.addEventListener("submit", (e) => {
  e.preventDefault(); const faux = [...form.elements].filter((i) => !juger(i)); if (faux.length) { relu.hidden = true; return faux[0].focus(); }
  const d = Object.fromEntries(new FormData(form)), el = (n, t) => { const x = document.createElement(n); x.textContent = t; return x; }, dl = document.createElement("dl");
  for (const [t, v] of [["Projet", d.projet], ["Meuble dessiné", $("#avec").checked ? resume() : ""], ["Chantier", d.lieu], ["Relevé", d.jour === "À convenir" ? d.jour : `${d.jour}, ${d.moment.toLowerCase()}`], ["Nom", d.nom], ["Contact", d.contact], ["Précisions", d.mot]]) if (v.trim()) dl.append(el("dt", t), el("dd", v.trim()));
  if ($("#avec").checked) { const a = el("a", "Rouvrir ce meuble"), dd = el("dd", ""); a.href = adresse(); dd.append(a); dl.append(el("dt", "Lien"), dd); }
  const b = el("button", "Corriger la demande"); b.type = "button"; b.className = "lien"; b.addEventListener("click", () => { relu.hidden = true; $("#d-projet").focus(); });
  relu.replaceChildren(el("h3", "Votre demande, relue"), dl, el("p", "Démonstration : rien n’est envoyé."), b); relu.hidden = false; relu.focus({ preventScroll: true }); relu.scrollIntoView({ block: "center", behavior: calme.matches ? "auto" : "smooth" });
});
maj(false); ouvrirLien();
