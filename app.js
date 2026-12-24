import "./menu.js";
import { ESSENCES, atelierRendu } from "./bois.js";
import { assemblage, bibliotheque, cadrer, cuisine, debit, dressing, escalier, planche, table } from "./meubles.js";

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const calme = matchMedia("(prefers-reduced-motion: reduce)"), tel = () => innerWidth < 760;
const nb = (x, d = 0) => { const [e, f] = x.toFixed(d).split("."); return e.replace(/\B(?=(\d{3})+$)/g, "’") + (f ? "," + f : ""); };
const mm = (x) => nb(x, Math.abs(x - Math.round(x)) < 0.05 ? 0 : 1);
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
const c = { L: 2400, H: 2200, P: 320, col: 3, tab: 5, portes: true, essence: "chene" }; let livres = true, cote = -0.62, D;
const meuble = R.toile($("#meuble"), { passes: 90, pixels }), svg = $("#cotes"), alerte = $("#alerte");
const colMax = () => Math.min(6, Math.floor((c.L - 22) / 272)); // 250 mm de large au moins
const tabMax = () => { const int = c.H - 124, h = c.portes ? int - Math.round(Math.min(640, int * 0.42)) : int; return Math.min(10, Math.max(1, Math.floor((h - 160) / 182) + (c.portes ? 1 : 0))); }; // 160 mm entre deux tablettes
function maj() {
  const dit = []; if (c.col > colMax()) { c.col = colMax(); dit.push(`À cette largeur, ${c.col > 1 ? c.col + " colonnes au plus" : "une seule colonne"} : il faut 250 mm par case.`); }
  if (c.tab > tabMax()) { c.tab = tabMax(); dit.push(`À cette hauteur, ${c.tab} tablette${c.tab > 1 ? "s" : ""} par colonne au plus : il faut 160 mm entre deux tablettes.`); }
  D = debit(c, ESSENCES[c.essence].rho); const e = ESSENCES[c.essence].nom.toLowerCase();
  for (const [i, v] of [["larg", c.L], ["haut", c.H], ["prof", c.P]]) { $("#" + i).value = v / 10; $(`#${i}-v`).textContent = v / 10 + " cm"; } $("#col").textContent = c.col; $("#tab").textContent = c.tab; $(`input[name="essence"][value="${c.essence}"]`).checked = true;
  for (const b of $$("[data-pas]")) { const k = b.dataset.pas, v = c[k] + +b.dataset.d; b.setAttribute("aria-disabled", v < 1 || v > (k === "col" ? colMax() : tabMax())); }
  $("#debit").innerHTML = D.lignes.map(([n, q, l, w]) => `<tr><th scope="row">${n}</th><td>${q}</td><td>${mm(l)}</td><td>${mm(w)}</td><td>22</td></tr>`).join("");
  const pieces = D.lignes.reduce((s, x) => s + x[1], 0);
  $("#debit-dit").textContent = `${nb(D.surface, 1)} m² de ${e} en ${pieces} pièces, environ ${nb(D.masse)} kg.`;
  const boutons = []; if (D.portee > 900) { let n = c.col; while (n < colMax() && (c.L - (n + 1) * 22) / n > 900) n++; dit.push(`Portée de ${mm(D.portee)} mm : au-delà de 900 mm, une tablette de 22 mm fléchit sous les livres.`); if (n !== c.col) boutons.push(n); }
  alerte.hidden = !dit.length; if (dit.length) { alerte.textContent = dit.join(" ") + " "; for (const n of boutons) { const b = document.createElement("button"); b.type = "button"; b.className = "lien"; b.textContent = `Passer à ${n} colonnes`; b.addEventListener("click", () => { c.col = n; maj(); }); alerte.append(b); } }
  $("#jointe-dit").textContent = resume();
  dessiner();
}
const resume = () => `${c.L / 10} × ${c.H / 10} × ${c.P / 10} cm, ${ESSENCES[c.essence].nom.toLowerCase()}, ${c.col} colonne${c.col > 1 ? "s" : ""} de ${c.tab} tablette${c.tab > 1 ? "s" : ""}, ${c.portes ? "bas fermé par des portes" : "sans portes"}, environ ${nb(D.masse)} kg`;
function dessiner() {
  const [L, H, P] = [c.L / 10, c.H / 10, c.P / 10], l = Math.max(L, 210) / 2, m = tel() ? [0.13, 0.1, 0.06, 0.15] : [0.08, 0.12, 0.08, 0.13];
  meuble.scene(bibliotheque(c, livres ? (tel() ? 22 : 40) : 0)); cadrer(meuble, [L / 2 - l, 0, 0], [L / 2 + l, Math.max(H, 180), P], [cote, 0.2, 1], m, { sol: 0, mur: 0, lumiere: [cote > 0.3 ? 0.62 : -0.62, 0.62, 0.52] });
  // Cotes : largeur au sol, hauteur sur le côté proche, profondeur sur le dessus, portée dans la première case ouverte
  const g = cote > 0.3, x = g ? L : 0, s = g ? 1 : -1, y = 10.2 + (c.portes ? D.corps / 10 + 3.5 : 3.5), T = [[[0, 0, P + 14], [L, 0, P + 14], L, 0, 18], [[x + s * 10, 0, P], [x + s * 10, H, P], H, s * 14, 4], [[x + s * 10, H, 0], [x + s * 10, H, P], P, s * 14, -8], [[2.2, y, P - 1], [2.2 + D.portee / 10, y, P - 1], D.portee / 10, 0, 5]];
  svg.innerHTML = T.map(([a, b, v, dx, dy], i) => {
    const p = meuble.ecran(a), q = meuble.ecran(b), n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[1] - p[1]) / n * 6, (p[0] - q[0]) / n * 6], f = (z) => `M${(z[0] - u[0]).toFixed(1)} ${(z[1] - u[1]).toFixed(1)}l${(u[0] * 2).toFixed(1)} ${(u[1] * 2).toFixed(1)}`;
    if (i === 3 && n < 40) return ""; const vert = Math.abs(q[1] - p[1]) > Math.abs(q[0] - p[0]);
    const lx = (p[0] + q[0]) / 2 + dx, ly = (p[1] + q[1]) / 2 + dy, fiche = i === 3 ? `<rect x="${(lx - 25).toFixed(1)}" y="${(ly - 16).toFixed(1)}" width="50" height="22" rx="3"/>` : "";
    return `<path d="M${p.map((z) => z.toFixed(1))}L${q.map((z) => z.toFixed(1))}${f(p)}${f(q)}"${i === 3 && D.portee > 900 ? ' class="trop"' : ""}/>${fiche}<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${vert || i === 2 ? (s < 0 ? "end" : "start") : "middle"}">${nb(v, Number.isInteger(Math.round(v * 100) / 100) ? 0 : 1)}</text>`;
  }).join("");
}
for (const [i, k] of [["larg", "L"], ["haut", "H"], ["prof", "P"]]) $("#" + i).addEventListener("input", (e) => { c[k] = e.target.value * 10; maj(); });
$("#biblio").addEventListener("click", (e) => { const b = e.target.closest("[data-pas]"); if (!b) return; const k = b.dataset.pas, v = c[k] + +b.dataset.d; if (v < 1) return; if (b.getAttribute("aria-disabled") === "true") { alerte.hidden = false; alerte.textContent = k === "col" ? (v > 6 ? "Six colonnes au plus dans cet outil." : `${v} colonnes demandent au moins ${nb((v * 272 + 22) / 10)} cm de large.`) : v > 10 ? "Dix tablettes par colonne au plus dans cet outil." : `Il faut 160 mm entre deux tablettes : ${c.tab} par colonne au plus à cette hauteur.`; return; } c[k] = v; maj(); });
$("#portes").addEventListener("change", (e) => { c.portes = e.target.checked; maj(); });
$("#livres").addEventListener("change", (e) => { livres = e.target.checked; dessiner(); });
for (const i of $$('input[name="essence"]')) i.addEventListener("change", () => { c.essence = i.value; maj(); });
for (const b of $$("[data-angle]")) b.addEventListener("click", () => { cote = +b.dataset.angle; for (const x of $$("[data-angle]")) x.setAttribute("aria-pressed", x === b); dessiner(); });
$("#biblio").addEventListener("submit", (e) => e.preventDefault());
{ // Le meuble tourne aussi en le faisant glisser
  let x0 = null; const v = $("#meuble"); v.addEventListener("pointerdown", (e) => { x0 = e.clientX; v.setPointerCapture(e.pointerId); });
  v.addEventListener("pointermove", (e) => { if (x0 === null) return; cote = Math.max(-1, Math.min(1, cote - (e.clientX - x0) * 0.004)); x0 = e.clientX; for (const x of $$("[data-angle]")) x.setAttribute("aria-pressed", false); dessiner(); });
  for (const n of ["pointerup", "pointercancel"]) v.addEventListener(n, () => (x0 = null));
}
$("#biblio").hidden = false; $("#jointe").hidden = false;

/* ---------- Échantillons, planches et ouvrages ---------- */
const images = [];
for (const v of $$("[data-echantillon]")) { const t = R.toile(v, { passes: 48 }), k = v.dataset.echantillon; t.scene(planche(k, Object.keys(ESSENCES).indexOf(k))); images.push(() => t.cadrer({ oeil: [70, 80, 44], cible: [70, 0, 13], focale: 10.5 })); }
for (const v of $$("[data-planche]")) { const t = R.toile(v, { passes: 90, pixels }), k = v.dataset.planche; t.scene(planche(k, Object.keys(ESSENCES).indexOf(k))); images.push(() => cadrer(t, [0, 0, 0], tel() ? [70, 6, 26] : [92, 6, 26], [-0.2, 0.8, 1], [0.02, 0.06, 0, 0.1], { sol: 0, lumiere: [-0.62, 0.5, 0.3] })); }
const VUES = { cuisine: [cuisine, [-3, 0, 0], [364, 228, 63], [-0.55, 0.3, 1], [0.03, 0.12, 0.08, 0.07], { sol: 0, mur: 0 }], escalier: [escalier, [0, 0, 0], [412, 300, 97], [-0.9, 0.2, 1], [0.03, 0.1, 0.05, 0.07], { sol: 0, mur: 0 }], table: [table, [0, 0, 0], [230, 75, 146], [-0.8, 0.55, 1], tel() ? [0.03, 0.05, 0.03, 0.08] : [0.27, 0.05, 0.05, 0.08], { sol: 0 }], dressing: [dressing, [0, 0, 0], [307, 238, 60], [0.5, 0.12, 1], [0.1, 0.12, 0.08, 0.07], { sol: 0, mur: 0, lumiere: [0.42, 0.6, 0.72] }] };
for (const v of $$("[data-scene]")) { const t = R.toile(v, { passes: 110, pixels }), [f, a, b, dir, m, plus] = VUES[v.dataset.scene]; t.scene(f()); images.push(() => cadrer(t, a, b, dir, m, plus)); }
for (const f of images) f();
for (const b of $$("[data-essence]")) b.addEventListener("click", () => { c.essence = b.dataset.essence; maj(); $("#dessiner").scrollIntoView({ behavior: calme.matches ? "auto" : "smooth" }); $(`input[name="essence"][value="${c.essence}"]`).focus({ preventScroll: true }); });
let att, lar = innerWidth; addEventListener("resize", () => { clearTimeout(att); att = setTimeout(() => { if (innerWidth === lar) return; lar = innerWidth; cadreAngle(); if (R.toiles === undefined) angle.relancer(); dessiner(); for (const f of images) f(); }, 120); });

/* ---------- Demande de devis ---------- */
{ // Jours ouvrables à venir, fériés vaudois exclus
  const paques = (a) => { const g = a % 19, s = Math.floor(a / 100), h = (s - Math.floor(s / 4) - Math.floor((8 * s + 13) / 25) + 19 * g + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)), j = (a + Math.floor(a / 4) + i + 2 - s + Math.floor(s / 4)) % 7, l = i - j, m = 3 + Math.floor((l + 40) / 44); return new Date(a, m - 1, l + 28 - 31 * Math.floor(m / 4)); };
  const ferie = (d) => { const p = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - paques(d.getFullYear())) / 864e5), q = `${d.getDate()}.${d.getMonth() + 1}`; return ["1.1", "2.1", "1.8", "25.12"].includes(q) || [-2, 1, 39, 50].includes(p) || (d.getMonth() === 8 && d.getDay() === 1 && d.getDate() > 15 && d.getDate() < 23); };
  const f = new Intl.DateTimeFormat("fr-CH", { weekday: "long", day: "numeric", month: "long" }), d = new Date(); d.setDate(d.getDate() + 1);
  for (let n = 0; n < 12; d.setDate(d.getDate() + 1)) { if (d.getDay() % 6 === 0 || ferie(d)) continue; n++; const t = f.format(d).replace(/ 1 /, " 1er "); $("#d-jour").add(new Option(t[0].toUpperCase() + t.slice(1))); }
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
  const b = el("button", "Corriger la demande"); b.type = "button"; b.className = "lien"; b.addEventListener("click", () => { relu.hidden = true; $("#d-projet").focus(); });
  relu.replaceChildren(el("h3", "Votre demande, relue"), dl, el("p", "Démonstration : rien n’est envoyé."), b); relu.hidden = false; relu.focus({ preventScroll: true }); relu.scrollIntoView({ block: "center", behavior: calme.matches ? "auto" : "smooth" });
});
maj();
