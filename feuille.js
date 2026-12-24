// La feuille d'atelier : élévation et coupe cotées, dessinées en millimètres réels, puis réduites à l'échelle.
import { niveaux, queues } from "./meubles.js";

const E = 22, TEINTE = { chene: "#EADFCF", noyer: "#D8C6B9", frene: "#F3EADB", cerisier: "#EBD3C1", erable: "#F6EFE1" };
export const fr = (x) => { const v = Math.abs(x - Math.round(x)) < 0.05 ? 0 : 1, [e, f] = x.toFixed(v).split("."); return e.replace(/\B(?=(\d{3})+$)/g, "’") + (f ? "," + f : ""); };
/** Lettre de chaque ligne du débit, reprise sur le dessin. */
export const reperes = (d) => Object.fromEntries(d.lignes.map(([nom], i) => [nom, "ABCDEFG"[i]]));

/** Échelle d'impression et taille du texte (mm de papier) pour tenir dans 190 × 130 mm. */
export function echelle(c) {
  const s = [10, 20, 25].find((k) => (c.L + c.P) / k <= 156 && c.H / k <= 110) || 25;
  return { s, f: Math.min(2.7, (189 - (c.L + c.P) / s) / 12.4) };
}

/** f : hauteur du texte en millimètres du meuble ; coupe : ajoute la vue de côté et les lettres. */
export function elevation(c, d, f, coupe = true) {
  const { L, H, P } = c, n = niveaux(c), R = reperes(d), o = [], t = TEINTE[c.essence], y = (v) => (H - v).toFixed(1), r1 = (v) => (+v).toFixed(1);
  const rect = (x, bas, l, h, k = "") => o.push(`<rect x="${r1(x)}" y="${y(bas + h)}" width="${r1(l)}" height="${r1(h)}"${k}/>`);
  const cote = (x1, y1, x2, y2, v) => { // trait, deux barres obliques, valeur au milieu
    const q = f * 0.28, b = (x, yy) => `M${r1(x - q)} ${r1(yy + q)}l${r1(2 * q)} ${r1(-2 * q)}`, vert = x1 === x2, m = [(x1 + x2) / 2, (y1 + y2) / 2]; o.push(`<path d="M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}${b(x1, y1)}${b(x2, y2)}"/>`);
    if (v) o.push(`<text x="${r1(m[0])}" y="${r1(m[1])}" dy="${r1(-f * 0.4)}"${vert ? ` transform="rotate(-90 ${r1(m[0])} ${r1(m[1])})"` : ""}>${fr(v)}</text>`);
  };
  const lettre = (nom, x, yy, vx, vy) => { if (!coupe) return; const r = f * 0.78; o.push((vx === undefined ? "" : `<path d="M${r1(x)} ${y(yy)}L${r1(vx)} ${y(vy)}"/><circle class="point" cx="${r1(vx)}" cy="${y(vy)}" r="${r1(f * 0.13)}"/>`) + `<circle class="bulle" cx="${r1(x)}" cy="${y(yy)}" r="${r1(r)}"/><text class="lettre" x="${r1(x)}" y="${y(yy)}" dy="${r1(f * 0.36)}">${R[nom]}</text>`); };
  const X = (j) => E + j * (d.portee + E), haut = H - E - n.hc / 2, bas = n.base + n.hc / 2;
  // Élévation
  o.push(`<g fill="${t}">`); rect(0, 0, E, H); rect(L - E, 0, E, H); rect(E, H - E, L - 2 * E, E); rect(E, 80, L - 2 * E, E); rect(E, 0, L - 2 * E, 80);
  for (let j = 0; j < c.col; j++) {
    if (j) rect(X(j) - E, 102, E, H - E - 102);
    for (let i = 0; i < n.nb; i++) rect(X(j), n.base + (i + 1) * n.hc + i * E, d.portee, E);
    if (c.portes) { rect(X(j), n.base - E, d.portee, E); const k = d.deux ? 2 : 1; for (let i = 0; i < k; i++) { const x = X(j) + 2 + i * (d.larg + 2); rect(x, 104, d.larg, n.corps - E - 4); rect(k === 2 && i ? x + 20 : x + d.larg - 32, n.base - 130, 12, 90, ' fill="#211A14"'); } }
  }
  o.push("</g>");
  lettre("Côtés", E + f * 1.7, haut, 11, haut); lettre("Dessus", X(c.col - 1) + d.portee * 0.72, H - E - f * 1.55, X(c.col - 1) + d.portee * 0.72, H - 11);
  if (c.col > 1) lettre("Montants intermédiaires", X(1) + f * 1.7, bas, X(1) - 11, bas);
  if (n.nb) { const v = n.base + n.nb * n.hc + (n.nb - 1) * E; lettre("Tablettes", X(0) + d.portee * 0.6, v - f * 1.55, X(0) + d.portee * 0.6, v + 11); }
  else if (c.portes) lettre("Tablettes", X(0) + d.portee * 0.6, n.base + f * 1.55, X(0) + d.portee * 0.6, n.base - 11);
  if (c.portes) lettre("Portes", X(0) + 2 + d.larg / 2, 102 + (n.corps - E) / 2);
  // Cotes de l'élévation : cases, puis hors tout
  for (let j = 0; j < c.col; j++) cote(X(j), H + f * 1.9, X(j) + d.portee, H + f * 1.9, d.portee);
  cote(0, H + f * 3.7, L, H + f * 3.7, L); cote(-f * 1.4, H, -f * 1.4, 0, H);
  let W = L + f * 0.6;
  if (coupe) {
    const x0 = L + f * 4.2, x1 = x0 + P; W = x1 + f * 4.9;
    o.push(`<g fill="none">`); rect(x0, 0, P, H); o.push(`</g><g fill="${t}">`); rect(x0, H - E, P, E); rect(x0, 80, P, E); rect(x0 + 28, 0, E, 80); for (let i = 0; i < n.nb; i++) rect(x0 + 20, n.base + (i + 1) * n.hc + i * E, P - 20, E);
    if (c.portes) { rect(x0 + 20, n.base - E, P - 20, E); rect(x0, 104, E, n.corps - E - 4); } o.push("</g>");
    lettre("Bas", x0 - f * 2, 91 + f * 1.3, x0 + 14, 91); lettre("Socle", x0 - f * 2, 40 - f * 0.4, x0 + 39, 40);
    const xc = x1 + f * 1.1, seuils = [[0, 102, 102], ...(c.portes ? [[102, n.base - E, n.corps - E]] : []), ...Array.from({ length: n.nb + 1 }, (_, i) => { const b = n.base + i * (n.hc + E); return [b, b + n.hc, n.hc]; })];
    for (const [a, b, v] of seuils) { cote(xc, H - a, xc, H - b); o.push(`<text class="droite" x="${r1(xc + f * 0.6)}" y="${y((a + b) / 2)}" dy="${r1(f * 0.36)}">${fr(v)}</text>`); }
    cote(x0, H + f * 1.9, x1, H + f * 1.9, P); o.push(`<path class="sol" d="M${r1(x0 - f * 1.2)} ${H}H${r1(x1 + f * 0.6)}"/>`);
  }
  o.push(`<path class="sol" d="M${r1(-f * 0.6)} ${H}H${r1(L + f * 0.6)}"/>`);
  const g = f * 3, v = [-g, -f * 0.4, W + g, H + f * 4.8];
  return { svg: `<svg viewBox="${v.map(r1).join(" ")}" style="--f:${r1(f)}px" aria-hidden="true">${o.join("")}</svg>`, large: v[2], haut: v[3] };
}

/** Pour l'écran : le texte garde 13 px quelle que soit la largeur disponible. */
export function pourEcran(c, d, px) { const coupe = px > 560, k = coupe ? 12.1 : 3.6, dim = c.L + (coupe ? c.P : 0), f = (13 / px) * (dim / (1 - (k * 13) / px)); return elevation(c, d, f, coupe).svg; }
/** Pour le papier : taille exacte à l'échelle choisie. */
export function pourPapier(c, d) { const { s, f } = echelle(c), e = elevation(c, d, f * s); return { s, svg: e.svg.replace("<svg ", `<svg width="${(e.large / s).toFixed(2)}mm" height="${(e.haut / s).toFixed(2)}mm" `) }; }

/** L'angle vu de dessus : queues du dessus (claires) et contre-queues du côté (foncées), dessinées à leur vraie forme. */
export function detail(c) {
  const { n, ar, pente } = queues(c.P), P = c.P, pas = P / n, s = P <= 370 ? 2 : 2.5, f = 2.7 * s, o = [`<rect x="0" y="0" width="${P}" height="${E}" fill="${TEINTE[c.essence]}"/>`];
  for (let i = 0; i <= n; i++) { const x = i * pas, a = ar / 2, b = a + pente * E, k = (v) => Math.min(P, Math.max(0, v)).toFixed(1); o.push(`<path class="plein" d="M${k(x - a)} 0H${k(x + a)}L${k(x + b)} ${E}H${k(x - b)}z"/>`); }
  const y = E + f * 1.9, q = f * 0.28, t = (x) => `M${(x - q).toFixed(1)} ${(y + q).toFixed(1)}l${(2 * q).toFixed(1)} ${(-2 * q).toFixed(1)}`;
  for (let i = 0; i < n; i++) o.push(`<path d="M${(i * pas).toFixed(1)} ${y}H${((i + 1) * pas).toFixed(1)}${t(i * pas)}${t((i + 1) * pas)}"/><text x="${((i + 0.5) * pas).toFixed(1)}" y="${y}" dy="${-f * 0.4}">${fr(pas)}</text>`);
  const v = [-f, -1, P + 2 * f, E + f * 2.6]; return { s, svg: `<svg viewBox="${v.join(" ")}" width="${(v[2] / s).toFixed(2)}mm" height="${(v[3] / s).toFixed(2)}mm" style="--f:${f}px" aria-hidden="true">${o.join("")}</svg>`, mots: `Angle du haut vu de dessus : ${n} queues au pas de ${fr(pas)} mm, pente de 1 sur 6, contre-queues de ${ar} mm au dehors.` };
}
