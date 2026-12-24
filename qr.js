// Code QR fabriqué dans la page : version 5 (37 modules), correction L, masque 0. Jusqu'à 106 octets, sinon rien.
const N = 37, UTILES = 108, SECOURS = 26;
const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 0x11d; }
const mul = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);

function octets(texte) {
  const t = new TextEncoder().encode(texte); if (t.length > 106) return null;
  let bits = "0100" + t.length.toString(2).padStart(8, "0"); for (const x of t) bits += x.toString(2).padStart(8, "0"); bits += "0000";
  const d = bits.match(/.{8}/g).map((x) => parseInt(x, 2)); for (let i = 0; d.length < UTILES; i++) d.push(i % 2 ? 0x11 : 0xec);
  // Reed-Solomon : reste de la division par le polynôme générateur
  let g = [1]; for (let i = 0; i < SECOURS; i++) { const h = Array(g.length + 1).fill(0); g.forEach((x, k) => { h[k] ^= x; h[k + 1] ^= mul(x, EXP[i]); }); g = h; }
  const r = [...d, ...Array(SECOURS).fill(0)]; for (let i = 0; i < UTILES; i++) { const q = r[i]; if (q) g.forEach((x, k) => (r[i + k] ^= mul(x, q))); }
  return [...d, ...r.slice(UTILES)];
}
/** Rend un chemin SVG de carrés noirs dans une grille de 37 × 37, ou une chaîne vide si le texte est trop long. */
export function qr(texte) {
  const code = octets(texte); if (!code) return ""; const m = Array.from({ length: N }, () => Array(N).fill(null)), pose = (l, c, v) => { if (l >= 0 && c >= 0 && l < N && c < N) m[l][c] = v; };
  for (const [l, c] of [[0, 0], [0, N - 7], [N - 7, 0]]) for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) { const k = Math.max(Math.abs(i - 3), Math.abs(j - 3)); pose(l + i, c + j, k !== 2 && k < 4); }
  for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) pose(30 + i, 30 + j, Math.max(Math.abs(i), Math.abs(j)) !== 1);
  for (let i = 8; i < N - 8; i++) m[6][i] = m[i][6] = i % 2 === 0;
  // Format : L et masque 0
  const F = [...("111011111000100")].map((x) => x === "1"); for (let i = 0; i < 15; i++) { const v = F[i]; if (i < 6) m[8][i] = v; else if (i < 8) m[8][i + 1] = v; else if (i === 8) m[7][8] = v; else m[14 - i][8] = v; if (i < 7) m[N - 1 - i][8] = v; else m[8][N - 15 + i] = v; } m[N - 8][8] = true;
  let k = 0; for (let c = N - 1, haut = true; c > 0; c -= 2, haut = !haut) { if (c === 6) c--; for (let i = 0; i < N; i++) { const l = haut ? N - 1 - i : i; for (const x of [c, c - 1]) if (m[l][x] === null) { const bit = k < code.length * 8 && ((code[k >> 3] >> (7 - (k & 7))) & 1); k++; m[l][x] = !!bit !== ((l + x) % 2 === 0); } } }
  return m.map((r, l) => r.map((v, c) => (v ? `M${c} ${l}h1v1h-1z` : "")).join("")).join("");
}
