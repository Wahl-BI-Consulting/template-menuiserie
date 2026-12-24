// Les ouvrages, décrits pièce par pièce en centimètres. Fond au mur : z = 0, sol : y = 0.
import { bloc, LIE } from "./bois.js";
const MUR = [0.56, 0.64, 0.58]; // peinture vert sauge
const E = 2.2; // épaisseur des panneaux

/** Queues et contre-queues d'un angle : planche horizontale (queues) sur planche verticale, ouvertes de g. */
function angle({ T, W, n, ar, g = 0, long, haut, a, b, x0 = 0, y0 = 0, z0 = 0 }) {
  const k = 1 / 6, pas = W / n, s = [], q = (z) => z0 + z, A = { ...a, fil: "x", large: "z", origine: [0, y0 + g, z0 + W / 2] }, B = { ...b, fil: "y", large: "z", origine: [x0, 0, z0 + W / 2] };
  s.push(bloc([x0 + T, y0 - T + g, q(0)], [x0 + long, y0 + g, q(W)], { ...A, lie: LIE.gauche + LIE.trait }));
  for (let i = 0; i < n; i++) { const c = (i + 0.5) * pas, h = (pas - ar) / 2 - (k * T) / 2; s.push(bloc([x0, y0 - T + g, q(c - h)], [x0 + T, y0 + g, q(c + h)], { ...A, pente: [-k, -k], lie: LIE.droite })); }
  s.push(bloc([x0, y0 - haut, q(0)], [x0 + T, y0 - T, q(W)], { ...B, lie: LIE.haut + LIE.trait }));
  for (let i = 0; i <= n; i++) { const c = i * pas, h = ar / 2 + (k * T) / 2; s.push(bloc([x0, y0 - T, q(Math.max(0, c - h))], [x0 + T, y0, q(Math.min(W, c + h))], { ...B, pente: [i < n ? k : 0, i ? k : 0], lie: LIE.bas })); }
  return s;
}
/** Reflet d'une pièce dans un meuble de longueur L ; org : même planche que la pièce de gauche, donc même veinage. */
const miroir = (b, L, meme) => {
  const d = [...b.d], lie = Math.floor(d[11] / 9); d[0] = L - d[0]; d[3] *= -1; d[15] *= -1; if (!meme) { d[8] = L - d[8]; d[12] += 7; }
  d[11] = (d[11] % 9) + 9 * ((lie & ~3) | ((lie & 1) << 1) | ((lie & 2) >> 1)); return { min: [L - b.max[0], b.min[1], b.min[2]], max: [L - b.min[0], b.max[1], b.max[2]], d };
};
export const assemblage = (g, a = "chene", b = "noyer") => angle({ T: 2.4, W: 15, n: 4, ar: 0.55, g, long: 90, haut: 70, a: { essence: a, graine: 3 }, b: { essence: b, graine: 5 }, z0: -7.5 });

const DOS = [[0.12, 0.24, 0.18], [0.86, 0.84, 0.78], [0.55, 0.24, 0.17], [0.72, 0.55, 0.3], [0.24, 0.29, 0.35], [0.36, 0.23, 0.17], [0.62, 0.66, 0.62], [0.2, 0.32, 0.26]];
const alea = (n) => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };

/* ---------- Bibliothèque : débit exact, puis pièces à dessiner ---------- */
/** Hauteurs en millimètres : dessus du bas ou de la tablette qui coiffe les portes, tablettes libres au-dessus et vide entre elles. */
export function niveaux(c) {
  const corps = Math.round(Math.min(640, (c.H - 124) * 0.42)), base = 102 + (c.portes ? corps : 0), nb = c.portes ? c.tab - 1 : c.tab;
  return { corps, base, nb, hc: (c.H - 22 - base - nb * 22) / (nb + 1) };
}
/** c = { L, H, P (mm), col, tab, portes, essence } ; rend les pièces, la portée, la surface (m²) et la masse (kg). */
export function debit(c, rho) {
  const e = 22, socle = 80, int = c.H - e - socle - e, portee = (c.L - (c.col + 1) * e) / c.col, { corps } = niveaux(c);
  const lignes = [["Côtés", 2, c.H, c.P], ["Dessus", 1, c.L, c.P], ["Bas", 1, c.L - 2 * e, c.P], ["Socle", 1, c.L - 2 * e, socle]];
  if (c.col > 1) lignes.push(["Montants intermédiaires", c.col - 1, int, c.P]);
  lignes.push(["Tablettes", c.col * c.tab, portee, c.P - 20]);
  const deux = portee > 600, vides = deux ? 3 : 2, larg = (portee - vides * 2) / (deux ? 2 : 1); // 2 mm de jeu autour de chaque porte
  if (c.portes) lignes.push(["Portes", c.col * (deux ? 2 : 1), corps - e - 4, larg]);
  const surface = lignes.reduce((s, [, n, l, w]) => s + (n * l * w) / 1e6, 0);
  return { lignes, portee, corps, deux, larg, surface, masse: surface * 0.022 * rho };
}
/** Queues d'aronde d'un angle de profondeur P : nombre, largeur des contre-queues au dehors (mm), pente. */
export const queues = (P) => ({ n: Math.max(3, Math.round(P / 80)), ar: 10, pente: 1 / 6 });
export function bibliotheque(c, livres = 34) {
  const d = debit(c, 1), [L, H, P] = [c.L / 10, c.H / 10, c.P / 10], w = { essence: c.essence }, s = [], p = d.portee / 10, bas = 8 + E;
  const { n, ar } = queues(c.P), coin = angle({ T: E, W: P, n, ar: ar / 10, long: L - E, haut: H, y0: H, a: { ...w, graine: 2 }, b: { ...w, graine: 4 } });
  s.push(...coin, ...coin.slice(1).map((b, i) => miroir(b, L, i < n)), bloc([E, 8, 0], [L - E, bas, P], { ...w, graine: 7 }), bloc([E, 0, P - 5], [L - E, 8, P - 2.8], { ...w, graine: 8, large: "y" }));
  const v = niveaux(c), base = v.base / 10, nb = v.nb, hc = v.hc / 10, cases = [];
  for (let j = 0; j < c.col; j++) {
    const x = E + j * (p + E); if (j) s.push(bloc([x - E, bas, 0], [x, H - E, P], { ...w, graine: 10 + j, fil: "y", large: "z" }));
    if (c.portes) {
      s.push(bloc([x, base - E, 0], [x + p, base, P - 2], { ...w, graine: 20 + j }));
      const n = d.deux ? 2 : 1, lp = d.larg / 10; for (let i = 0; i < n; i++) { const a = x + 0.2 + i * (lp + 0.2); s.push(bloc([a, bas + 0.2, P - E], [a + lp, base - E - 0.2, P], { ...w, graine: 30 + j * 2 + i, fil: "y", large: "x", lam: 11 })); const m = n === 2 ? (i ? a + 2 : a + lp - 3.2) : a + lp - 3.2; s.push(bloc([m, base - E - 13, P], [m + 1.2, base - E - 4, P + 1.8], { essence: c.essence === "noyer" ? "erable" : "noyer", graine: 3, fil: "y", large: "x" })); }
    }
    for (let i = 0; i < nb; i++) { const y = base + (i + 1) * hc + i * E; s.push(bloc([x, y, 0], [x + p, y + E, P - 2], { ...w, graine: 45 + j * 11 + i })); }
    for (let i = 0; i <= nb; i++) cases.push([x, base + i * (hc + E), hc, j * 7 + i]);
  }
  // Quelques livres donnent l'échelle ; ils se rangent dans une case sur deux environ
  for (const [x, y, hh, g] of cases.sort((a, b) => alea(a[3] + 5) - alea(b[3] + 5))) {
    if (livres <= 0 || hh < 14 || alea(g + 3) < 0.3) continue; let q = x + 0.6 + (alea(g) > 0.6 ? p * 0.45 : 0); const n = 3 + Math.floor(alea(g + 9) * 5);
    for (let i = 0; i < n && livres > 0; i++) { const l = 2 + alea(g * 5 + i) * 3, t = Math.min(hh - 2.5, 17 + alea(g * 3 + i * 7) * 11), z = Math.min(P - 5, 15 + alea(i + g) * 6); if (q + l > x + p - 1) break; s.push(bloc([q, y, P - 4 - z], [q + l, y + t, P - 4], { couleur: DOS[Math.floor(alea(g * 7 + i * 3) * DOS.length)] })); q += l + 0.12; livres--; }
  }
  return s;
}

/** La pièce autour du meuble, en maquette coupée : mur de mur × plafond (mm), parquet et plinthes. Le meuble est centré. */
export function chambre(c, mur, plafond) {
  const L = c.L / 10, a = (mur - c.L) / 20, x0 = Math.min(-a, 0), w = Math.max(L, mur / 10), h = plafond / 10, F = c.P / 10 + 112, o = { dehors: true }, blanc = [0.93, 0.93, 0.9];
  const s = [bloc([x0, -5, -9], [x0 + w, h, 0], { ...o, couleur: MUR }), bloc([x0, -5, 0], [x0 + w, 0, F], { ...o, essence: "chene", graine: 61, lam: 16, gris: 0.62 })];
  if (a > 2) for (const x of [x0, L + 0.2]) s.push(bloc([x, 0, 0], [x + a - 0.2, 7, 1.4], { ...o, couleur: blanc }));
  return { blocs: s, min: [x0, -5, -9], max: [x0 + w, h, F] };
}

/* ---------- Quatre ouvrages ---------- */
export function table() {
  const w = { essence: "noyer" }, s = [bloc([0, 71, 0], [230, 75, 96], { ...w, graine: 14, lam: 16 })];
  for (const [x, z] of [[14, 9], [208, 9], [14, 79], [208, 79]]) s.push(bloc([x, 0, z], [x + 8, 71, z + 8], { ...w, graine: x + z, fil: "y", large: "x" }));
  for (const x of [16.5, 210.5]) s.push(bloc([x, 60, 17], [x + 3, 71, 79], { ...w, graine: x, fil: "z", large: "y" }));
  s.push(bloc([22, 61, 46], [208, 71, 49], { ...w, graine: 9, large: "y" }));
  s.push(bloc([25, 42, 112], [205, 46, 146], { ...w, graine: 21, lam: 17 }), bloc([44, 0, 115], [48.5, 42, 143], { ...w, graine: 22, fil: "y", large: "z" }), bloc([181, 0, 115], [185.5, 42, 143], { ...w, graine: 23, fil: "y", large: "z" }));
  return s;
}
export function escalier() {
  const w = { essence: "chene" }, s = [], n = 12, g = 27, m = 18;
  for (let i = 0; i < n; i++) s.push(bloc([i * g, (i + 1) * m - 4.5, 0], [i * g + 31, (i + 1) * m, 92], { ...w, graine: 50 + i, fil: "z", large: "x" }));
  for (let i = 0; i < n * 2; i++) { const x = i * (g / 2) + 5, y = Math.max(0, (Math.floor((x - 0.1) / g) + 1) * m - 4.5); s.push(bloc([x, i % 2 ? y : 0, 92], [x + 3.2, 292, 97], { ...w, graine: 80 + i, fil: "y", large: "z" })); }
  s.push(bloc([-2, 292, 91], [n * g + 6, 300, 98], { ...w, graine: 5, large: "y" }), bloc([n * g, n * m - 4.5, 0], [n * g + 90, n * m, 92], { ...w, graine: 77, fil: "x", large: "z", lam: 14 }));
  return s;
}
export function cuisine() {
  const w = { essence: "chene" }, s = [], f = (x, y, l, h, g, z = 58) => s.push(bloc([x + 0.2, y + 0.2, z], [x + l - 0.2, y + h - 0.2, z + 2.2], { ...w, graine: g, fil: "x", large: "y", lam: 0 })), pierre = [0.83, 0.82, 0.79], noir = [0.1, 0.1, 0.1];
  s.push(bloc([-2.2, 0, 1], [0, 86, 60.2], { ...w, graine: 95, fil: "y", large: "z", lam: 15 }), bloc([2, 0, 2], [298, 10, 53], { couleur: [0.16, 0.13, 0.11] }), bloc([0, 10, 1], [300, 86, 57.6], { couleur: [0.23, 0.17, 0.12] }));
  [[0, [[10, 38], [48, 38]]], [75, [[10, 26], [36, 26], [62, 24]]], [150, [[10, 76]]], [225, [[10, 38], [48, 38]]]].forEach(([x, t], i) => t.forEach(([y, h], j) => f(x, y, 75, h - (y + h === 86 ? 2.4 : 0), 60 + i * 5 + j)));
  s.push(bloc([-3.4, 86, 0], [300, 90, 63], { couleur: pierre }), bloc([80, 90, 8], [142, 90.4, 56], { couleur: noir }), bloc([168, 90, 14], [216, 90.15, 52], { couleur: [0.42, 0.42, 0.41] }), bloc([191, 90, 8], [193, 118, 10], { couleur: noir }), bloc([191, 116, 10], [193, 118, 28], { couleur: noir }));
  s.push(bloc([300, 0, 1], [302.2, 226, 60.2], { ...w, graine: 91, fil: "y", large: "z", lam: 15 }), bloc([362, 0, 1], [364.2, 226, 60.2], { ...w, graine: 92, fil: "y", large: "z", lam: 15 }), bloc([302, 10, 1], [362, 224, 57.6], { couleur: [0.23, 0.17, 0.12] }), bloc([300, 226, 1], [364.2, 228.2, 60.2], { ...w, graine: 93 }));
  f(302.2, 10, 59.8, 76, 71); f(302.2, 146, 59.8, 80, 72); s.push(bloc([302.6, 86.4, 58], [361.6, 145.6, 60], { couleur: noir }), bloc([308, 137, 60], [356, 138.6, 63], { couleur: [0.6, 0.6, 0.58] }));
  s.push(bloc([20, 146, 0], [270, 150, 26], { ...w, graine: 33 }));
  for (const [x, l, h, c] of [[34, 17, 8, [0.92, 0.91, 0.87]], [36, 13, 15, [0.88, 0.87, 0.83]], [62, 9, 13, [0.36, 0.42, 0.36]], [73, 9, 13, [0.92, 0.91, 0.87]], [84, 9, 13, [0.92, 0.91, 0.87]], [150, 26, 3, [0.92, 0.91, 0.87]], [152, 22, 6, [0.86, 0.85, 0.8]], [205, 5, 24, [0.13, 0.25, 0.18]], [211, 4, 20, [0.55, 0.24, 0.17]], [216, 6, 26, [0.86, 0.84, 0.78]], [223, 4, 22, [0.72, 0.55, 0.3]]]) s.push(bloc([x, 150, 6], [x + l, 150 + h, 6 + Math.min(17, l < 7 ? 17 : l)], { couleur: c }));
  s.push(bloc([20, 90, 5], [22.4, 124, 31], { essence: "noyer", graine: 8, fil: "y", large: "z" }), bloc([25, 90, 8], [27, 116, 26], { essence: "erable", graine: 9, fil: "y", large: "z" }));
  return s;
}
export function dressing() {
  const w = { essence: "erable" }, s = [], H = 236, P = 60, X = [0, 105, 200, 305];
  X.forEach((x, i) => s.push(bloc([x, 0, 1], [x + E, H, P], { ...w, graine: 12 + i, fil: "y", large: "z", lam: 15 })));
  s.push(bloc([0, H, 1], [305 + E, H + E, P], { ...w, graine: 3 }), bloc([0, 0, 0], [305 + E, H, 1], { ...w, graine: 40, fil: "y", large: "x", lam: 30 }));
  for (const [i, ys] of [[0, [6, 204]], [1, [6, 100, 130, 160, 190]], [2, [6, 204]]]) for (const y of ys) s.push(bloc([X[i] + E, y, 1], [X[i + 1], y + E, P - 1], { ...w, graine: 60 + y + i }));
  for (let i = 0; i < 4; i++) s.push(bloc([X[1] + E + 0.3, 8.6 + i * 23, P - 3], [X[2] - 0.3, 8.6 + i * 23 + 22.5, P - 0.8], { ...w, graine: 70 + i, large: "y" }));
  for (const i of [0, 2]) s.push(bloc([X[i] + E, 194, 29], [X[i + 1], 197, 32], { couleur: [0.2, 0.17, 0.15] }));
  const t = [[0.2, 0.28, 0.24], [0.8, 0.77, 0.7], [0.3, 0.33, 0.4], [0.56, 0.42, 0.32], [0.88, 0.87, 0.84], [0.17, 0.17, 0.18], [0.47, 0.5, 0.45]];
  for (const [x, n, b] of [[X[0] + 9, 11, 0], [X[2] + 14, 9, 4]]) for (let i = 0; i < n; i++) s.push(bloc([x + i * 7.6, 196 - (78 + 34 * alea(i + b)), 9], [x + i * 7.6 + 4 + 2 * alea(i * 3 + b), 192, 52], { couleur: t[Math.floor(alea(i * 11 + b) * 7)] }));
  for (const [x, y, n] of [[116, 102.2, 3], [156, 102.2, 2], [118, 132.2, 2], [157, 162.2, 3]]) for (let i = 0; i < n; i++) s.push(bloc([x + i * 0.4, y + i * 5.6, 14], [x + 31 - i * 0.6, y + i * 5.6 + 5.2, 50], { couleur: t[Math.floor(alea(x + i * 5) * 7)] }));
  return s;
}
/** Une planche brute, montrée par son bout. */
export const planche = (essence, i) => [bloc([0, 0, 0], [240, 6, 26], { essence, graine: 11 + i * 3, origine: [0, 0, 0] })];

/** Place la caméra pour que la boîte (min, max) remplisse l'image, marges en part de l'image [gauche, haut, droite, bas]. */
export function cadrer(t, a, b, dir, m = [0.06, 0.06, 0.06, 0.06], plus = {}) {
  const c = a.map((x, i) => (x + b[i]) / 2), q = Math.hypot(...dir), d = 3.1 * Math.hypot(...a.map((x, i) => b[i] - x)), w = t.canvas.clientWidth || 1, h = t.canvas.clientHeight || 1, base = { cible: c, oeil: c.map((x, i) => x + (dir[i] / q) * d), ...plus };
  t.cadrer({ ...base, focale: 1, dec: [0, 0] }); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < 8; i++) { const [x, y] = t.ecran([i & 1 ? a[0] : b[0], i & 2 ? a[1] : b[1], i & 4 ? a[2] : b[2]]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const f = Math.min((w * (1 - m[0] - m[2])) / (x1 - x0), (h * (1 - m[1] - m[3])) / (y1 - y0)), cx = ((x0 + x1) / w - 1) * f, cy = (1 - (y0 + y1) / h) * f;
  t.cadrer({ ...base, focale: f, dec: [m[0] - m[2] - cx, m[3] - m[1] - cy] });
}
