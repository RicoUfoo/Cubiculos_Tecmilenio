/* 👕 LA ROPA de SUBURRIA (Patas Zone): se dibuja encima del personaje. Nada de esto te hace más fuerte, es puro look.
     Va ANTES de mapa.js (dibujarAvatar0 la llama).
     ►► Para agregar una prenda: una línea en PRENDAS (o GORROS) y su dibujo en D (o G). `col` = color de las mangas (null: el de tu playera).
        Medidas en px del personaje: el torso va de x -8 a 8 y de y `t` a `t + 18`; la cabeza es un círculo de radio 9 en (0, cy). */
(function (global) {
  "use strict";
  const TAU = Math.PI * 2, LIN = "#16120f";
  const PRENDAS = {
    rayas: { n: "Playera de rayas", p: 80, col: null, d: "Horizontal. Dicen que ensancha. Dicen." },
    cuadros: { n: "Camisa de cuadros", p: 120, col: "#b91c1c", d: "De leñador que nunca ha visto un árbol." },
    hawaiana: { n: "Camisa hawaiana", p: 140, col: "#0ea5e9", d: "Vacaciones permanentes." },
    sudadera: { n: "Sudadera MILENIO", p: 180, col: "#166534", d: "La oficial. Cuesta más que la inscripción." },
    jersey: { n: "Jersey del 10", p: 190, col: "#1d4ed8", d: "El 10 de la banca." },
    chamarra: { n: "Chamarra de cuero", p: 260, col: "#1c1917", d: "Te da frío igual, pero con estilo." },
    overol: { n: "Overol", p: 170, col: null, d: "Para trabajar. O para que parezca." },
    traje: { n: "Traje con corbata", p: 340, col: "#111827", d: "Para la entrevista a la que no te van a llamar." },
    rosa: { n: "Smoking rosa", p: 380, col: "#f472b6", d: "Imposible entrar sin que volteen." },
    esqueleto: { n: "Sudadera de huesos", p: 220, col: "#0a0a0a", d: "Lo de adentro, pero afuera." },
    capa: { n: "Capa roja", p: 420, col: null, atras: true, d: "No vuelas. Ya lo intentaste." },
    grupito: { n: "Playera del grupito", p: 0, regalo: true, col: "#14532d", d: "Cuatro caritas y cero talento para dibujar. La hizo Richie." },
  };
  const GORROS = {
    gorrareves: { n: "Gorra al revés", p: 70, d: "Como en los noventa." },
    pescador: { n: "Gorro de pescador", p: 90, d: "Los peces no lo respetan más." },
    gato: { n: "Orejas de gato", p: 110, d: "Miau. No hagas preguntas." },
    boina: { n: "Boina", p: 100, d: "Ya puedes opinar de cine." },
    charro: { n: "Sombrero charro", p: 240, d: "No cabe por algunas puertas." },
    casco: { n: "Casco de moto", p: 200, d: "Brandon te presta la chopper en tus sueños." },
    corona: { n: "Corona de cartón", p: 160, d: "De la hamburguesería que todavía no abre." },
    copa: { n: "Sombrero de copa", p: 300, d: "Cabe un conejo. No viene incluido." },
    burro: { n: "Orejas de burro", p: 0, oculto: true, d: "" },
  };
  const tono = (hex, f) => { const n = parseInt(hex.slice(1), 16), q = v => Math.max(0, Math.min(255, Math.round(v * f))); return `rgb(${q(n >> 16)},${q(n >> 8 & 255)},${q(n & 255)})`; };
  const caja = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, poli = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }, bola = (g, x, y, r, c, ry = r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, TAU); g.fill(); };
  const raya = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  // f: de frente · l: de lado (s = hacia dónde) · si no, de espaldas
  const D = {
    rayas(g, t) { for (let k = 0; k < 4; k++) caja(g, -8, t + 2 + k * 4.4, 16, 2, "rgba(255,255,255,.85)"); },
    cuadros(g, t, f) { caja(g, -8, t, 16, 18, "#dc2626"); for (let k = 0; k < 4; k++) { caja(g, -8, t + 1 + k * 4.6, 16, 1.8, "rgba(20,10,10,.45)"); caja(g, -7 + k * 4, t, 1.7, 18, "rgba(20,10,10,.45)"); caja(g, -5 + k * 4, t, 0.6, 18, "rgba(255,240,200,.6)"); } if (f) { caja(g, -0.6, t, 1.2, 18, "#7f1d1d"); for (let k = 0; k < 4; k++) bola(g, 0, t + 3 + k * 4, 0.6, "#fff"); } },
    hawaiana(g, t, f) { caja(g, -8, t, 16, 18, "#0ea5e9"); [[-5, 4, "#f472b6"], [4, 3, "#fde047"], [-2, 10, "#fde047"], [5, 11, "#f472b6"], [-6, 15, "#fff"], [1, 15.5, "#f472b6"]].forEach(([x, y, c]) => { for (let k = 0; k < 5; k++) bola(g, x + Math.cos(k / 5 * TAU) * 1.4, t + y + Math.sin(k / 5 * TAU) * 1.4, 0.95, c); bola(g, x, t + y, 0.7, "#f97316"); }); if (f) poli(g, "rgba(255,255,255,.9)", [-2.6, t], [2.6, t], [0, t + 5]); },
    sudadera(g, t, f, l) { caja(g, -8, t, 16, 18, "#15803d"); caja(g, -8, t + 15.4, 16, 2.6, "#14532d"); if (f) { poli(g, "#14532d", [-6, t], [6, t], [3, t + 4], [-3, t + 4]); raya(g, "#fff", 0.8, [-2, t + 3], [-2.2, t + 7]); raya(g, "#fff", 0.8, [2, t + 3], [2.2, t + 7]); poli(g, "#166534", [-5, t + 11], [5, t + 11], [6, t + 15.4], [-6, t + 15.4]); caja(g, -5.4, t + 7.6, 10.8, 2.6, "#E2FF3B"); } else if (!l) { poli(g, "#14532d", [-6, t], [6, t], [4, t + 7], [-4, t + 7]); } },
    jersey(g, t, f, l) { caja(g, -8, t, 16, 18, "#1d4ed8"); for (let k = 0; k < 4; k++) caja(g, -6.6 + k * 4, t, 1.6, 18, "#facc15"); if (!l) { g.font = '900 10px "Arial Black",Impact,sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.strokeStyle = "#0b1f5c"; g.lineWidth = 2.4; g.lineJoin = "round"; g.strokeText("10", 0, t + 9.5); g.fillStyle = "#fff"; g.fillText("10", 0, t + 9.5); } },
    chamarra(g, t, f, l, s) { caja(g, -8, t, 16, 18, "#1c1917"); if (f) { poli(g, "#f5f5f4", [-3.4, t], [3.4, t], [2.4, t + 18], [-2.4, t + 18]); poli(g, "#3f3a37", [-7, t], [-3, t], [-2, t + 7], [-6, t + 5]); poli(g, "#3f3a37", [7, t], [3, t], [2, t + 7], [6, t + 5]); raya(g, "#d6d3d1", 0.8, [-2.7, t + 7], [-2.4, t + 17.5]); raya(g, "#d6d3d1", 0.8, [2.7, t + 7], [2.4, t + 17.5]); } else if (l) { raya(g, "#d6d3d1", 0.8, [s * 6, t + 2], [s * 6, t + 17]); } else { bola(g, 0, t + 8, 4.6, "#b91c1c"); g.fillStyle = "#fff"; g.font = "7px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("★", 0, t + 8.4); } caja(g, -8, t + 16, 16, 2, "#0a0908"); },
    overol(g, t, f) { caja(g, -8, t + 9, 16, 9, "#1e40af"); caja(g, -5, t + 5, 10, 5, "#1e40af"); [-1, 1].forEach(q => { raya(g, "#1e3a8a", 2, [q * 5.4, t], [q * 4, t + 6]); bola(g, q * 4, t + 6.2, 1.1, "#facc15"); }); if (f) { caja(g, -2.6, t + 7.6, 5.2, 4, "#3b5fc9"); raya(g, "#facc15", 0.5, [-2.6, t + 8.6], [2.6, t + 8.6]); } },
    traje(g, t, f, l, s) { caja(g, -8, t, 16, 18, "#111827"); if (f) { poli(g, "#f8fafc", [-3.6, t], [3.6, t], [0, t + 11]); poli(g, "#dc2626", [-1.3, t + 0.6], [1.3, t + 0.6], [0.7, t + 2.4], [1.7, t + 8], [0, t + 10.4], [-1.7, t + 8], [-0.7, t + 2.4]); poli(g, "#374151", [-5.4, t], [-3.4, t], [0, t + 11], [-3.6, t + 7]); poli(g, "#374151", [5.4, t], [3.4, t], [0, t + 11], [3.6, t + 7]); bola(g, 0, t + 13, 0.7, "#9ca3af"); caja(g, 4, t + 5, 2.6, 1.2, "#f8fafc"); } else if (l) raya(g, "#374151", 1, [s * 5, t + 1], [s * 6, t + 17]); else raya(g, "#374151", 0.8, [0, t + 10], [0, t + 18]); },
    rosa(g, t, f, l, s) { caja(g, -8, t, 16, 18, "#f472b6"); if (f) { poli(g, "#fff", [-3.6, t], [3.6, t], [0, t + 11]); poli(g, "#111", [0, t + 2], [-3, t + 0.4], [-3, t + 3.8]); poli(g, "#111", [0, t + 2], [3, t + 0.4], [3, t + 3.8]); poli(g, "#be185d", [-5.4, t], [-3.4, t], [0, t + 11], [-3.6, t + 7]); poli(g, "#be185d", [5.4, t], [3.4, t], [0, t + 11], [3.6, t + 7]); bola(g, -5.4, t + 6, 1.5, "#ef4444"); } else if (l) raya(g, "#be185d", 1, [s * 5, t + 1], [s * 6, t + 17]); },
    esqueleto(g, t, f, l, s) { caja(g, -8, t, 16, 18, "#0a0a0a"); if (l) { for (let k = 0; k < 4; k++) raya(g, "#f5f5f4", 1.1, [s * 1, t + 4 + k * 3], [s * 6, t + 3.4 + k * 3]); return; } raya(g, "#f5f5f4", 1.4, [0, t + 2], [0, t + 16]); for (let k = 0; k < 4; k++) { const w = 5.6 - k * 0.8, y = t + 4 + k * 3; raya(g, "#f5f5f4", 1.2, [-w, y + 1.2], [-1, y], [1, y], [w, y + 1.2]); } },
    capa(g, t, f) { if (f) { raya(g, "#b91c1c", 2.4, [-7, t + 1.5], [0, t + 3], [7, t + 1.5]); bola(g, 0, t + 3, 1.8, "#facc15"); } },
    grupito(g, t, f, l) { caja(g, -8, t, 16, 18, "#166534"); if (l) return; if (f) [["#f2d16b", -4.6], ["#3b2a1f", -1.5], ["#1b1410", 1.6], ["#6b4a2f", 4.7]].forEach(([c, x]) => { bola(g, x, t + 7.4, 1.7, "#f6d5b8"); g.fillStyle = c; g.beginPath(); g.arc(x, t + 7, 1.8, Math.PI, TAU); g.fill(); bola(g, x - 0.6, t + 7.6, 0.25, LIN); bola(g, x + 0.6, t + 7.6, 0.25, LIN); }); caja(g, -5.6, t + (f ? 11 : 5), 11.2, 1.6, "#E2FF3B"); },
  };
  function capaAtras(g, t, dir, sw) {                              // la capa: por detrás (o encima, si estás de espaldas)
    const m = Math.sin(performance.now() / 260) * 1.6 + Math.abs(sw || 0) * 0.6, s = dir === "left" ? 1 : dir === "right" ? -1 : 0; g.save(); g.fillStyle = "#b91c1c"; g.strokeStyle = LIN; g.lineWidth = 1; g.beginPath();
    if (s) { g.moveTo(-s * 3, t + 1); g.quadraticCurveTo(s * 6, t + 4, s * (12 + m), t + 25); g.lineTo(s * 2, t + 27); g.quadraticCurveTo(-s, t + 12, -s * 3, t + 1); } else { g.moveTo(-8, t + 1); g.quadraticCurveTo(-12, t + 14, -12 - m * 0.6, t + 26); g.quadraticCurveTo(0, t + 29 + m * 0.5, 12 + m * 0.6, t + 26); g.quadraticCurveTo(12, t + 14, 8, t + 1); } g.closePath(); g.fill(); g.stroke(); if (dir === "up") { g.strokeStyle = "rgba(0,0,0,.25)"; [-4, 1, 5].forEach(x => { g.beginPath(); g.moveTo(x, t + 5); g.lineTo(x * 1.3, t + 26); g.stroke(); }); } g.restore();
  }
  const borde = (g, w = 1) => { g.strokeStyle = LIN; g.lineWidth = w; g.stroke(); };
  const G = {                                                      // (g, cy, f, l, s): y sube hacia lo negativo
    gorrareves(g, cy, f, l, s) { g.beginPath(); g.arc(0, cy - 1, 10, Math.PI, TAU); g.closePath(); g.fillStyle = "#7c3aed"; g.fill(); borde(g); if (l) { g.beginPath(); g.roundRect(s > 0 ? -16 : 6, cy - 3, 10, 3.4, 1.6); g.fillStyle = "#5b21b6"; g.fill(); borde(g); } else if (f) { g.beginPath(); g.ellipse(0, cy - 1.8, 4, 2.6, 0, Math.PI, TAU); g.fillStyle = "#1b1410"; g.fill(); caja(g, -4, cy - 2, 8, 1.4, "#5b21b6"); } else { g.beginPath(); g.roundRect(-8, cy - 2, 16, 5, 2.4); g.fillStyle = "#5b21b6"; g.fill(); borde(g); } },
    pescador(g, cy) { g.beginPath(); g.moveTo(-8, cy - 3); g.lineTo(-6.5, cy - 12); g.quadraticCurveTo(0, cy - 14.5, 6.5, cy - 12); g.lineTo(8, cy - 3); g.closePath(); g.fillStyle = "#d6c9a3"; g.fill(); borde(g); g.beginPath(); g.moveTo(-8, cy - 5); g.lineTo(8, cy - 5); g.lineTo(13, cy - 0.5); g.quadraticCurveTo(0, cy - 3.5, -13, cy - 0.5); g.closePath(); g.fillStyle = "#c2b280"; g.fill(); borde(g); caja(g, -7.4, cy - 7, 14.8, 1.8, "#166534"); },
    gato(g, cy, f, l, s) { (l ? [s * -3, s * 3] : [-6, 6]).forEach((x, i) => { const q = l ? (i ? 1 : 0.8) : 1, d = x < 0 ? -1 : 1; g.beginPath(); g.moveTo(x - 4 * q, cy - 6); g.lineTo(x + d * 1.5, cy - 15.5 * q); g.lineTo(x + 4 * q, cy - 6); g.closePath(); g.fillStyle = "#1f1a1d"; g.fill(); borde(g); if (f || l) poli(g, "#f9a8d4", [x - 1.8, cy - 7.6], [x + d * 1.1, cy - 12.4], [x + 1.8, cy - 7.6]); }); },
    boina(g, cy, f, l, s) { g.save(); g.translate(l ? -s * 2 : 2, cy - 7.5); g.rotate(l ? -s * 0.15 : 0.16); g.beginPath(); g.ellipse(0, 0, 12, 4.8, 0, 0, TAU); g.fillStyle = "#991b1b"; g.fill(); borde(g); caja(g, -0.7, -7, 1.4, 3, "#7f1d1d"); g.restore(); },
    charro(g, cy) { g.beginPath(); g.ellipse(0, cy - 4.5, 21, 5.4, 0, 0, TAU); g.fillStyle = "#78350f"; g.fill(); borde(g, 1.2); g.beginPath(); g.ellipse(0, cy - 4.5, 18.4, 4, 0, 0, TAU); g.strokeStyle = "#facc15"; g.lineWidth = 1.1; g.setLineDash([2, 1.6]); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(-8, cy - 5); g.quadraticCurveTo(-6, cy - 20, 0, cy - 20); g.quadraticCurveTo(6, cy - 20, 8, cy - 5); g.closePath(); g.fillStyle = "#92400e"; g.fill(); borde(g, 1.2); caja(g, -7.4, cy - 8.4, 14.8, 2.2, "#facc15"); },
    casco(g, cy, f, l, s) { g.beginPath(); g.arc(0, cy - 0.4, 11, 0, TAU); if (f) g.roundRect(-6.8, cy - 3, 13.6, 7.4, 3); else if (l) g.roundRect(s > 0 ? 0.5 : -11.5, cy - 3, 11, 7.4, 2.6); g.fillStyle = "#111827"; g.fill("evenodd"); g.beginPath(); g.arc(0, cy - 0.4, 11, 0, TAU); borde(g, 1.2); if (f || l) { g.beginPath(); if (f) g.roundRect(-6.8, cy - 3, 13.6, 7.4, 3); else g.roundRect(s > 0 ? 0.5 : -11.5, cy - 3, 11, 7.4, 2.6); g.fillStyle = "rgba(125,211,252,.28)"; g.fill(); borde(g); } raya(g, "#ef4444", 2, [-2.4, cy - 11], [-2.4, cy - 4.2]); raya(g, "#ef4444", 2, [2.4, cy - 11], [2.4, cy - 4.2]); },
    corona(g, cy) { g.beginPath(); g.moveTo(-8.6, cy - 4); g.lineTo(-10, cy - 14); g.lineTo(-5, cy - 9); g.lineTo(0, cy - 16); g.lineTo(5, cy - 9); g.lineTo(10, cy - 14); g.lineTo(8.6, cy - 4); g.closePath(); g.fillStyle = "#facc15"; g.fill(); borde(g, 1.2); [[-6, "#ef4444"], [0, "#38bdf8"], [6, "#ef4444"]].forEach(([x, c]) => bola(g, x, cy - 6.6, 1.3, c)); },
    copa(g, cy) { g.beginPath(); g.ellipse(0, cy - 6, 13, 3.4, 0, 0, TAU); g.fillStyle = "#111"; g.fill(); borde(g, 1.2); g.beginPath(); g.moveTo(-8, cy - 6); g.lineTo(-8.8, cy - 22); g.lineTo(8.8, cy - 22); g.lineTo(8, cy - 6); g.closePath(); g.fillStyle = "#1c1917"; g.fill(); borde(g, 1.2); caja(g, -8, cy - 10.4, 16, 3, "#b91c1c"); caja(g, -6, cy - 21, 2, 10, "rgba(255,255,255,.18)"); },
    burro(g, cy, f, l, s) { const t = Math.sin(performance.now() / 400) * 0.09; (l ? [-s * 3, s * 2] : [-6, 6]).forEach((x, i) => { g.save(); g.translate(x, cy - 6); g.rotate((l ? -s * 0.2 : i ? 0.28 : -0.28) + t); g.beginPath(); g.ellipse(0, -8, 3.4, 9, 0, 0, TAU); g.fillStyle = "#8d8a90"; g.fill(); borde(g); if (f || l) { g.beginPath(); g.ellipse(0, -7, 1.6, 6, 0, 0, TAU); g.fillStyle = "#f9a8d4"; g.fill(); } g.restore(); }); },
  };
  const copias = new WeakMap();
  global.Ropa = {
    PRENDAS, GORROS, tono,
    base(ap) { const m = PRENDAS[ap.prenda]; if (!m || !m.col) return ap; let q = copias.get(ap); if (!q || q.k !== ap.prenda) { q = { k: ap.prenda, ap: Object.create(ap, { ropa: { value: m.col, enumerable: true } }) }; copias.set(ap, q); } return q.ap; },   // las mangas del color de la prenda
    atras(g, ap, top, dir, sw) { if (ap.prenda === "capa" && dir !== "up") capaAtras(g, top, dir, sw); },
    torso(g, ap, top, dir, sw, brazo) {
      const f = D[ap.prenda]; if (!f) return; const l = dir === "left" || dir === "right", s = dir === "left" ? -1 : 1; g.save(); g.beginPath(); g.roundRect(-8, top, 16, 18, 5); g.clip(); f(g, top, dir === "down", l, s); g.fillStyle = "rgba(0,0,0,.09)"; g.fillRect(1, top, 7, 18); g.restore(); if (l && brazo) brazo(); if (ap.prenda === "capa" && dir === "up") capaAtras(g, top, dir, sw);
    },
    gorro(g, ap, cy, dir) { const f = G[ap.burro ? "burro" : ap.gorro]; if (!f) return; const l = dir === "left" || dir === "right"; g.save(); f(g, cy, dir === "down", l, dir === "left" ? -1 : 1); g.restore(); },
    sanea(a) { return { ...(PRENDAS[a.prenda] ? { prenda: a.prenda } : {}), ...(GORROS[a.gorro] ? { gorro: a.gorro } : {}), ...(a.burro ? { burro: true } : {}) }; },
  };
})(typeof window !== "undefined" ? window : globalThis);
