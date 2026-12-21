/* 🌳 LOS DIBUJOS DEL ÁRBOL DEL KARDEX (los usa arbol.js; va ANTES que él en el HTML)
     · ICO: los iconos blancos de cada materia (trazos SVG en una cuadrícula de 24 × 24).
     · fondo(): el paisaje, de tarde a la izquierda a noche a la derecha.   · tronco(): el árbol con sus ramas.   · savia(): la luz de lo que ya aprendiste.
     · cuarto(): el árbol chico que crece en el cuarto de tu casa. */
(function (global) {
  "use strict";
  const TAU = Math.PI * 2;
  const azar = s => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const lienzo = (w, h) => { const q = document.createElement("canvas"); q.width = Math.ceil(w); q.height = Math.ceil(h); return q; };
  const mez = (a, b, k) => a + (b - a) * k;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const tinte = (a, b, k) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(mez(v, q[i], k))).join(",")})`; };

  /* ---------- iconos ----------  minúscula = trazo · «#» al principio = relleno */
  const ICO = {
    birrete: ["#M12 4 1.5 9 12 14l10.5-5z", "M6 11.5V16c3 2.6 9 2.6 12 0v-4.500", "M21 9.800V16"], lapiz: ["M4 20l1-4L16 5l3 3L8 19z", "M14 7l3 3"], credencial: ["M3 5h18v14H3z", "M7 15c0-3 4-3 4 0", "M14 10h4M14 14h4", "#M9 8.200a1.700 1.700 0 1 0 .010 0z"],
    manos: ["M3 13l4-4 5 4-2 2-3-2", "M21 13l-4-4-5 4 5 4", "M7 13l5 5 2-1"], maletin: ["M3 8h18v11H3z", "M9 8V5h6v3M3 13h18"], tenis: ["M3 16V8l4 2 4-1 4 4 6 1.500V18H3z", "M9 11l1.500-1.500M12 13l1.500-1.500"], dash: ["M11 4l8 8-8 8", "M4 6l6 6-6 6"], reloj: ["M12 3a9 9 0 1 0 .010 0z", "M12 7v5l4 2"],
    correr: ["#M15 3a2 2 0 1 0 .010 0z", "M5 10l5-3 4 3-3 5 4 2v5M11 15l-2 3H4M14 10l4 1"], doble: ["M3 12h7M3 7h5M3 17h5", "M10 5l7 7-7 7", "M15 5l7 7-7 7"], ojo: ["M2 12c5-7 15-7 20 0-5 7-15 7-20 0z", "#M12 9a3 3 0 1 0 .010 0z"], rayo: ["#M13 2 4 14h6l-1 8 9-12h-6z"], puno: ["M5 11V8c0-2 3-2 3 0V6c0-2 3-2 3 0 0-2 3-2 3 0v1c0-2 3-2 3 0v7c0 4-2 7-6 7s-6-3-6-6z", "M8 8v4M11 7v5M14 7v5"],
    choque: ["#M3 10h8l-2-3 7 5-7 5 2-3H3z", "M18 5l1 4M22 8l-3 2M22 16l-3-2M18 19l1-4"], fuego: ["#M12 2c1 5 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 1-5 1-9z"], viento: ["M3 8h11c4 0 4-5 1-5", "M3 12h16c4 0 4 6 0 6", "M3 16h8c3 0 3 5 0 5"], pierna: ["M9 3v8l-2 8h8l5 2", "M15 3v8l1 5"], ruta: ["M5 20c0-6 14-4 14-10S9 6 9 3", "#M5 18a2 2 0 1 0 .010 0z"], infinito: ["M7 8c-6 0-6 8 0 8 4 0 6-8 10-8 6 0 6 8 0 8-4 0-6-8-10-8z"],
    corazon: ["#M12 21C3 14 2 9 4 6c2-3 6-2 8 1 2-3 6-4 8-1 2 3 1 8-8 15z"], mas: ["M12 4v16M4 12h16"], huevo: ["M12 3c5 5 7 8 7 12a7 7 0 0 1-14 0c0-4 2-7 7-12z", "#M12 12a3 3 0 1 0 .010 0z"], gota: ["#M12 2c5 7 7 9 7 13a7 7 0 0 1-14 0c0-4 2-6 7-13z"], hueso: ["M7 10l7-7c2-2 5 0 4 3 3-1 5 2 3 4l-11 11c-2 2-5 0-4-3-3 1-5-2-3-4z"], torta: ["M3 11c0-8 18-8 18 0z", "M3 14h18M4 17h16c0 4-16 4-16 0z"], chile: ["#M8 8c8-2 12 4 13 12C11 20 5 16 8 8z", "M9 8C9 5 7 3 4 4"], escudo: ["M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5z"], escudoMas: ["M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5z", "M12 8v7M8.500 11.500h7"],
    caldo: ["M3 12h18c0 5-4 8-9 8s-9-3-9-8z", "M8 8c-2-2 2-3 0-5M13 8c-2-2 2-3 0-5M18 8c-1-1 1-2 0-3"], manzana: ["#M12 8c-3-2-8-1-8 5 0 5 4 9 8 7 4 2 8-2 8-7 0-6-5-7-8-5z", "M12 7c0-3 2-5 4-5"], veneno: ["M12 3a7 7 0 0 0-5 12v3h10v-3a7 7 0 0 0-5-12z", "#M9 9.500a1.500 1.500 0 1 0 .010 0zM15 9.500a1.500 1.500 0 1 0 .010 0z", "M10 18v3M14 18v3"], alas: ["M12 20V9", "M12 10C9 4 4 4 2 5c0 6 5 9 10 8M12 10c3-6 8-6 10-5 0 6-5 9-10 8"], pulso: ["M2 12h5l2-7 4 14 3-7h6"],
    estrella: ["#M12 2l3 7 7 .500-5.500 4.700L18.500 22 12 17.800 5.500 22l2-7.800L2 9.500 9 9z"], mega: ["M4 10v4h4l9 5V5L8 10z", "M20 9c1.500 1.500 1.500 4.500 0 6M8 14v5h3"], racha: ["M3 19l6-6 4 3 8-10", "M15 6h6v6"], grupo: ["#M12 6a3 3 0 1 0 .010 0zM5 8a2 2 0 1 0 .010 0zM19 8a2 2 0 1 0 .010 0z", "M6 20c0-6 12-6 12 0M2 18c0-3 2-5 4-4M22 18c0-3-2-5-4-4"], vuelta: ["M5 12a7 7 0 1 0 3-6", "M9 2L8 7l5 1"], corona: ["#M3 18L2 7l6 5 4-8 4 8 6-5-1 11z", "M4 21h16"], becario: ["#M12 4a3.500 3.500 0 1 0 .010 0z", "M5 21c0-9 14-9 14 0", "M12 13l-1.500 5 1.500 2 1.500-2z"], contrato: ["M6 2h9l4 4v16H6z", "M9 9h7M9 13h7M9 17c2-2 2 2 4 0"],
    mira: ["M12 4a8 8 0 1 0 .010 0z", "M12 1v6M12 17v6M1 12h6M17 12h6"], bala: ["#M3 9h10c5 0 8 3 8 3s-3 3-8 3H3z"], cargador: ["M8 2h8v20H8z", "M10.500 6h3M10.500 10h3M10.500 14h3M10.500 18h3"], critico: ["#M12 1l2.500 7L22 6l-5 6 5 6-7.500-2L12 23l-2.500-7L2 18l5-6-5-6 7.500 2z"], craneo: ["M12 3a8 8 0 0 0-5 14v4h10v-4a8 8 0 0 0-5-14z", "#M8.500 10a2 2 0 1 0 .010 0zM15.500 10a2 2 0 1 0 .010 0z"], perfora: ["M2 12h19M16 7l5 5-5 5", "M8 4v5M8 15v5M13 4v5M13 15v5"], rebote: ["M2 4l8 14 5-9 7 8", "M22 12v5h-5"], cambio: ["M4 8h14l-4-4M20 16H6l4 4"], circuito: ["M4 4h7v6h9M4 14h6v6M15 20v-5h5", "#M4 2.500a1.500 1.500 0 1 0 .010 0zM20 8.500a1.500 1.500 0 1 0 .010 0zM10 18.500a1.500 1.500 0 1 0 .010 0z"], martillo: ["M4 21L14 10M11 4l8 8 2-2-6-8z"], examen: ["M5 2h14v20H5z", "M8 7l2 2 4-4M8 14h8M8 18h5"], paciencia: ["M6 2h12M6 22h12M7 2c0 7 10 13 10 20M17 2c0 7-10 13-10 20"],
    ouija: ["M12 3C6 10 4 14 6 19h12c2-5 0-9-6-16z", "M12 11a3 3 0 1 0 .010 0z"], frasco: ["M9 2h6M10 2v6L4 20h16L14 8V2", "#M7.500 15h9l2 4h-13z"], mal: ["M2 12c5-7 15-7 20 0-5 7-15 7-20 0z", "#M12 8v8a4 4 0 0 1 0-8z", "M12 1v3M5 3l1.500 3M19 3l-1.500 3"], portal: ["M12 2c5 0 7 5 7 10s-2 10-7 10-7-5-7-10S7 2 12 2z", "M12 7c2.500 0 3 2 3 5s-.500 5-3 5-3-2-3-5 .500-5 3-5z"], boom: ["#M12 1l2 7 6-4-3 6 6 2-6 2 3 6-6-3-2 6-2-6-6 3 3-6-6-2 6-2-3-6 6 4z"], raqueta: ["M14 2a7 7 0 1 0 .010 0z", "M9 14l-6 7M10 5l8 8M8 9h12M14 3v12"], fantasma: ["M5 21V11a7 7 0 0 1 14 0v10l-3.500-3-3.500 3-3.500-3z", "#M9.500 9.500a1.500 1.500 0 1 0 .010 0zM14.500 9.500a1.500 1.500 0 1 0 .010 0z"], diablo: ["M5 3c0 4 2 5 2 5a8 8 0 1 0 10 0s2-1 2-5c-3 0-4 2-4 2H9S8 3 5 3z", "M8 12l2.500 1.500M16 12l-2.500 1.500M9 17c2 1.500 4 1.500 6 0"], dominio: ["M12 2l10 10-10 10L2 12z", "M12 7l5 5-5 5-5-5z", "M12 2v5M12 17v5M2 12h5M17 12h5"],
    bolsa: ["M6 8h12l2 13H4z", "M9 8c0-7 6-7 6 0"], moneda: ["M12 2.500a9.500 9.500 0 1 0 .010 0z", "M15 8c-5-3-8 3-3 4s3 7-3 4M12 5v14"], billete: ["M2 6h20v12H2z", "M12 9a3 3 0 1 0 .010 0z", "M5 9v6M19 9v6"], beca: ["M4 4h16v12H4z", "M8 8h8M8 12h5", "#M16 14l1.500 8L16 20l-2 2z"], pez: ["#M2 12c5-7 12-6 16-1l4-4v10l-4-4c-4 5-11 6-16-1z"], anzuelo: ["M14 2v12c0 7-9 7-9 0l3 2"], iman: ["M5 3v9a7 7 0 0 0 14 0V3h-5v9a2 2 0 0 1-4 0V3z", "M5 7h5M14 7h5"], seguro: ["M12 2C5 4 3 9 3 12h18c0-3-2-8-9-10z", "M12 12v7c0 3-4 3-4 0"], espinas: ["M12 7a5 5 0 1 0 .010 0z", "M12 1v5M12 18v5M1 12h5M18 12h5M4 4l4 4M16 16l4 4M20 4l-4 4M8 16l-4 4"], lupa: ["M10 3a7 7 0 1 0 .010 0z", "M15 15l7 7"], luna: ["#M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2z"], soborno: ["M3 14l5-4 6 2c2 1 1 3-1 3h-3 4l6-4c2 0 2 2 0 4l-7 5-10-2z", "M9 3h9v5H9z"],
    katana: ["M3 21l4-4M5 15l4 4", "#M8 16 21 2l1 1L9 18z"], filo: ["#M4 20 18 2c3 3 3 6 1 9z", "M3 21l4-3"], alcance: ["M3 20C3 10 10 3 20 3", "M8 21c0-7 6-13 13-13", "M14 21c0-4 3-7 7-7"], piedra: ["M3 14l6-5h12l-4 8H5z", "M12 6l2-4M17 6l3-3M8 6L6 3"], media: ["#M6 2c14 2 14 18 0 20 8-6 8-14 0-20z"], medias: ["#M2 5c8 1 8 13 0 14 4-4 4-10 0-14z", "#M9 4c9 1 9 15 0 16 5-5 5-11 0-16z", "#M16 3c9 1 9 17 0 18 5-6 5-12 0-18z"], sed: ["#M12 9c4 5 5 7 5 9a5 5 0 0 1-10 0c0-2 1-4 5-9z", "M3 3l5 5M21 3l-5 5M12 2v4"], vaina: ["M3 18l3 3L21 6l-3-3z", "M9 12l3 3"], combo: ["M4 20L13 4M9 20l9-16M14 20l7-12"], postura: ["#M12 2a2.500 2.500 0 1 0 .010 0z", "M4 12h7l1-3 2 4 6-3M12 13l-4 8M13 14l5 7"], sombra: ["M9 3a3 3 0 1 0 .010 0zM5 21c0-8 8-8 8 0", "M15 5c3 0 3 5 0 5M15 13c4 0 6 3 6 8"], milcortes: ["M2 5l20 4M2 12l20-5M3 20L20 3M4 3l15 18M2 17l20 2"],
    candado: ["M5 11h14v10H5z", "M8 11V7c0-6 8-6 8 0v4"],
  };
  const svg = id => `<svg viewBox="0 0 24 24" aria-hidden="true">${(ICO[id] || ICO.estrella).map(d => d[0] === "#" ? `<path d="${d.slice(1)}" fill="currentColor" stroke="none"/>` : `<path d="${d}"/>`).join("")}</svg>`;

  /* ---------- el paisaje ---------- */
  function fondo(cv) {
    const g = cv.getContext("2d"), W = cv.width, H = cv.height, r = azar(4);
    let q = g.createLinearGradient(0, 0, W, H * 0.12);
    [[0, "#ffbe6b"], [0.12, "#f58a3c"], [0.27, "#c94f3a"], [0.4, "#74304f"], [0.52, "#35204e"], [0.68, "#1b1c4b"], [1, "#080d2b"]].forEach(([p, c]) => q.addColorStop(p, c)); g.fillStyle = q; g.fillRect(0, 0, W, H);
    const luz = (x, y, R, c, a, modo = "lighter") => { const l = g.createRadialGradient(x, y, 0, x, y, R); l.addColorStop(0, `rgba(${c},${a})`); l.addColorStop(0.45, `rgba(${c},${a * 0.35})`); l.addColorStop(1, `rgba(${c},0)`); g.globalCompositeOperation = modo; g.fillStyle = l; g.fillRect(x - R, y - R, R * 2, R * 2); g.globalCompositeOperation = "source-over"; };
    luz(W * 0.07, H * 0.42, W * 0.3, "255,214,130", 0.75); luz(W * 0.5, H * 0.48, W * 0.24, "255,176,120", 0.34); luz(W * 0.86, H * 0.2, W * 0.26, "86,120,255", 0.34); luz(W * 0.7, H * 0.9, W * 0.25, "150,70,220", 0.26);
    // rayos del atardecer, duros y chuecos como cartel
    g.save(); g.globalCompositeOperation = "soft-light"; g.translate(W * 0.02, H * 0.46); for (let i = 0; i < 26; i++) { const a = -1.25 + i * 0.1; g.fillStyle = i % 2 ? "rgba(255,236,190,.34)" : "rgba(60,10,30,.16)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * W, Math.sin(a) * W); g.lineTo(Math.cos(a + 0.1) * W, Math.sin(a + 0.1) * W); g.fill(); } g.restore();
    // nubes
    for (let i = 0; i < 46; i++) { const x = r() * W, y = H * (0.05 + r() * 0.75), w = 160 + r() * 420, h = 16 + r() * 44, k = x / W; g.save(); g.translate(x, y); g.rotate(-0.12); g.scale(1, h / w); const l = g.createRadialGradient(0, 0, 0, 0, 0, w); const c = k < 0.45 ? "255,190,130" : "110,120,230"; l.addColorStop(0, `rgba(${c},.16)`); l.addColorStop(1, `rgba(${c},0)`); g.fillStyle = l; g.beginPath(); g.arc(0, 0, w, 0, TAU); g.fill(); g.restore(); }
    for (let i = 0; i < 230; i++) { const x = W * (0.45 + r() * 0.55), y = r() * H * 0.85; g.fillStyle = `rgba(220,228,255,${0.15 + r() * 0.6})`; g.fillRect(x, y, 1 + r() * 2, 1 + r() * 2); }   // estrellas del lado de la noche
    // luces desenfocadas
    for (let i = 0; i < 80; i++) { const x = r() * W, y = r() * H, R = 8 + r() * 46, k = x / W; g.globalCompositeOperation = "lighter"; g.fillStyle = k < 0.42 ? `rgba(255,${170 + r() * 60 | 0},100,${0.03 + r() * 0.08})` : `rgba(${110 + r() * 70 | 0},${110 + r() * 50 | 0},255,${0.03 + r() * 0.07})`; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); } g.globalCompositeOperation = "source-over";
    // puntos de cómic en la orilla de la tarde
    g.fillStyle = "rgba(70,12,30,.22)"; for (let j = 0; j * 15 < H; j++) for (let i = 0; i < 46; i++) { const R = 6.4 * (1 - i / 46) * Math.min(1, Math.abs(j * 15 - H * 0.42) / 320); if (R > 0.6) { g.beginPath(); g.arc(i * 15 + (j % 2) * 7.5, j * 15, R, 0, TAU); g.fill(); } }
    // la escuela y la ciudad, de noche, hasta abajo
    for (const [base, c1, c2, alto, s] of [[H * 0.93, "#5c2440", "#0f1440", 120, 11], [H * 0.975, "#2c1024", "#070a24", 84, 17]]) { const q2 = azar(s); let x = -20; while (x < W) { const w = 40 + q2() * 110, h = 24 + q2() * alto; g.fillStyle = tinte(c1, c2, Math.min(1, Math.max(0, x / W * 1.3))); g.fillRect(x, base - h, w + 1, H); if (q2() < 0.2) g.fillRect(x + w * 0.4, base - h - 30, 4, 32);
      g.fillStyle = "rgba(255,214,130,.5)"; for (let a = 0; a < w / 14 - 1; a++) for (let b = 0; b < h / 16 - 1; b++) if (q2() < 0.17) g.fillRect(x + 7 + a * 14, base - h + 8 + b * 16, 5, 7); x += w; } }
    q = g.createLinearGradient(0, H * 0.84, 0, H); q.addColorStop(0, "rgba(10,4,20,0)"); q.addColorStop(1, "rgba(8,3,16,.92)"); g.fillStyle = q; g.fillRect(0, H * 0.84, W, H * 0.16);
  }

  /* ---------- una rama: polígono con corteza, adelgaza hacia la punta ---------- */
  function espina(a, b, s, curva = 0.12) {                       // puntos de a → b con vueltas de rama vieja
    const r = azar(s), n = Math.max(4, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 26)), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, pts = [], c = (r() - 0.5) * 2 * curva * L, f = r() * TAU;
    for (let i = 0; i <= n; i++) { const k = i / n, o = Math.sin(k * Math.PI) * c + Math.sin(k * TAU * 1.5 + f) * Math.sin(k * Math.PI) * L * 0.028; pts.push([a[0] + dx * k + nx * o, a[1] + dy * k + ny * o]); } return pts;
  }
  const normales = p => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; });
  function rama(g, p, w0, w1, s, W) {
    const r = azar(s * 7 + 3), N = normales(p), n = p.length - 1, izq = [], der = [];
    p.forEach(([x, y], i) => { const w = mez(w0, w1, i / n) / 2, j = () => 1 + (r() - 0.5) * 0.34; izq.push([x + N[i][0] * w * j(), y + N[i][1] * w * j()]); der.push([x - N[i][0] * w * j(), y - N[i][1] * w * j()]); });
    const k = Math.min(1, Math.max(0, p[n >> 1][0] / W)), trazo = l => l.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.fillStyle = tinte("#2c1119", "#0b0d24", k); g.beginPath(); trazo(izq); der.slice().reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill();
    g.beginPath(); g.arc(p[n][0], p[n][1], w1 / 2, 0, TAU); g.arc(p[0][0], p[0][1], w0 / 2 * 0.96, 0, TAU); g.fill();
    if (w0 > 12) { g.lineWidth = 1.4; for (let q = 0; q < w0 / 7; q++) { const o = (r() - 0.5) * 0.8; g.strokeStyle = r() < 0.5 ? "rgba(255,170,110,.09)" : "rgba(0,0,0,.35)"; g.beginPath(); const i0 = Math.floor(r() * n * 0.5), i1 = Math.min(n, i0 + 2 + Math.floor(r() * n)); for (let i = i0; i <= i1; i++) { const w = mez(w0, w1, i / n) * o; i === i0 ? g.moveTo(p[i][0] + N[i][0] * w, p[i][1] + N[i][1] * w) : g.lineTo(p[i][0] + N[i][0] * w, p[i][1] + N[i][1] * w); } g.stroke(); } }
    // la luz: naranja del lado de la tarde, azul del lado de la noche
    const orilla = (l, c, a) => { g.lineWidth = Math.max(1, w0 * 0.05); g.strokeStyle = `rgba(${c},${a})`; g.beginPath(); trazo(l); g.stroke(); };
    const luzIzq = (N[n >> 1][0] < 0) === (p[n][1] < p[0][1]) || Math.abs(p[n][0] - p[0][0]) > Math.abs(p[n][1] - p[0][1]);
    const arriba = izq[n >> 1][1] < der[n >> 1][1] ? [izq, der] : [der, izq]; const lados = Math.abs(p[n][0] - p[0][0]) > Math.abs(p[n][1] - p[0][1]) ? arriba : izq[n >> 1][0] < der[n >> 1][0] ? [izq, der] : [der, izq]; void luzIzq;
    g.globalCompositeOperation = "lighter"; orilla(lados[0], "255,150,70", 0.85 * (1 - k) + 0.12); orilla(k < 0.5 ? lados[0] : lados[1], k < 0.5 ? "255,206,140" : "96,130,255", 0.42); g.globalCompositeOperation = "source-over";
  }
  function ramitas(g, p, s, W, n, largo) {
    const r = azar(s * 31 + 9), N = normales(p); for (let i = 0; i < n; i++) { const q = 1 + Math.floor(r() * (p.length - 2)), lado = r() < 0.5 ? 1 : -1, L = largo * (0.4 + r()), a = Math.atan2(N[q][1] * lado, N[q][0] * lado) + (r() - 0.5) * 1.2, b = [p[q][0] + Math.cos(a) * L, p[q][1] + Math.sin(a) * L - L * 0.2], e = espina(p[q], b, s * 5 + i, 0.2);
      rama(g, e, 5.5, 1, s + i * 3, W); if (r() < 0.75) { const m = e[e.length >> 1], a2 = a + (r() - 0.5) * 1.7; rama(g, espina(m, [m[0] + Math.cos(a2) * L * 0.5, m[1] + Math.sin(a2) * L * 0.5], s + i * 11, 0.2), 3, 0.8, s + i, W); } }
  }

  /* ---------- el árbol completo ----------  N: { id: { x, y, padre, tam, col, sem, desc (cuántos cuelgan), ancla } } */
  const grosor = n => 4.5 + Math.sqrt(n) * 8.2;
  function ramasDe(N) { const o = {}; for (const n of Object.values(N)) if (n.padre) { const a = n.ancla || [N[n.padre].x, N[n.padre].y]; o[n.id] = espina(a, [n.x, n.y], n.sem, n.ancla ? 0.1 : 0.14); } return o; }
  function tronco(cv, N, E) {
    const g = cv.getContext("2d"), W = cv.width, H = cv.height, X = 1300, r = azar(77); g.lineJoin = g.lineCap = "round";
    const l = g.createRadialGradient(X, 705, 20, X, 705, 620); l.addColorStop(0, "rgba(255,214,150,.5)"); l.addColorStop(0.4, "rgba(255,140,90,.16)"); l.addColorStop(1, "rgba(255,120,80,0)"); g.globalCompositeOperation = "lighter"; g.fillStyle = l; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "source-over";
    // raíces
    for (let i = 0; i < 17; i++) { const k = i / 16 * 2 - 1, L = 210 + r() * 430, b = [X + k * L * 1.5, 1330 + r() * 110 - Math.abs(k) * 10], a = [X + k * 88, 1210 + r() * 40], e = espina(a, b, 300 + i, 0.16); rama(g, e, 50 - Math.abs(k) * 16, 3, 320 + i, W); if (i % 2) { const m = e[Math.floor(e.length * 0.55)]; rama(g, espina(m, [m[0] + k * 130 + (r() - 0.5) * 60, m[1] + 70], 350 + i, 0.2), 15, 2, 360 + i, W); } }
    for (const n of Object.values(N).sort((a, b) => b.desc - a.desc)) if (E[n.id] && !n.tronco) { const w = grosor(n.desc); ramitas(g, E[n.id], n.sem, W, 1 + (n.desc < 3 ? 2 : 1), 46 + w * 1.3); rama(g, E[n.id], Math.min(82, w * 1.22 + (n.ancla ? 12 : 0)), Math.max(4, w * 0.86), n.sem, W); }
    // el tronco: varias cuerdas torcidas
    for (let i = 0; i < 9; i++) { const k = i / 8 * 2 - 1, e = []; for (let j = 0; j <= 26; j++) { const t = j / 26, y = mez(1270, 640, t), ancho = mez(150, 74, Math.min(1, t * 1.5)) + Math.max(0, t - 0.72) * 160; e.push([X + Math.sin(t * 3.4 + i * 1.7) * 24 + k * ancho * 0.8, y]); } rama(g, e, 92 - Math.abs(k) * 24, 46, 500 + i * 3, W); }
    // corona de ramas alrededor del centro
    for (let i = 0; i < 12; i++) { const a = -Math.PI + i / 11 * Math.PI, e = espina([X + Math.cos(a) * 50, 700 + Math.sin(a) * 30], [X + Math.cos(a) * (170 + r() * 90), 690 + Math.sin(a) * (110 + r() * 60)], 700 + i, 0.2); rama(g, e, 20, 2, 720 + i, W); }
    // pasto
    for (let i = 0; i < 900; i++) { const x = r() * W, y = H - r() * 60, h = 12 + r() * 34; g.strokeStyle = tinte("#51202a", "#0a0f2e", x / W); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 10); g.quadraticCurveTo(x, y - h / 2, x + (r() - 0.4) * 16, y - h); g.stroke(); }
  }
  function savia(g, p, col, k = 1) {                              // la luz corre por la rama (k: hasta dónde va)
    const n = (p.length - 1) * k, i1 = Math.floor(n); g.save(); g.lineCap = g.lineJoin = "round"; g.beginPath(); for (let i = 0; i <= i1; i++) i ? g.lineTo(p[i][0], p[i][1]) : g.moveTo(p[i][0], p[i][1]);
    if (i1 < p.length - 1) { const f = n - i1, a = p[i1], b = p[i1 + 1]; g.lineTo(mez(a[0], b[0], f), mez(a[1], b[1], f)); }
    g.globalCompositeOperation = "lighter"; g.strokeStyle = col; g.globalAlpha = 0.16; g.lineWidth = 22; g.stroke(); g.globalAlpha = 0.3; g.lineWidth = 11; g.stroke(); g.globalAlpha = 0.95; g.lineWidth = 4; g.stroke(); g.strokeStyle = "#fff"; g.globalAlpha = 0.85; g.lineWidth = 1.5; g.stroke(); g.restore();
  }

  /* ---------- el árbol del cuarto de tu casa (520 × 520): entre más materias, más hojas y más luz ---------- */
  function cuarto(p, cols) {
    const cv = lienzo(560, 560), g = cv.getContext("2d"), r = azar(9), X = 280, base = 500, hojas = []; g.lineJoin = g.lineCap = "round";
    for (let i = 0; i < 9; i++) { const k = i / 8 * 2 - 1; rama(g, espina([X + k * 18, base - 14], [X + k * (70 + r() * 70), base + 4 + r() * 34 - Math.abs(k) * 12], 40 + i, 0.2), 20, 2, 60 + i, 900); }
    const crece = (a, ang, L, w, n, s) => { const b = [a[0] + Math.cos(ang) * L, a[1] + Math.sin(ang) * L], e = espina(a, b, s, 0.14); rama(g, e, w, w * 0.62, s, 900); if (n <= 2) for (let i = 0; i < 4; i++) { const q = e[Math.floor(r() * e.length)]; hojas.push([q[0] + (r() - 0.5) * 30, q[1] + (r() - 0.5) * 30, n]); } if (!n) return; const m = n > 3 ? 2 : 2 + (r() < 0.4 ? 1 : 0); for (let i = 0; i < m; i++) crece(b, ang + (i - (m - 1) / 2) * (0.82 + r() * 0.3) + (r() - 0.5) * 0.3 + (Math.abs(ang + Math.PI / 2) > 1.15 ? (ang > -Math.PI / 2 ? -0.28 : 0.28) : 0), L * (0.72 + r() * 0.12), w * 0.64, n - 1, s * 2 + i + 1); };
    crece([X, base], -Math.PI / 2, 118, 52, 5, 5);
    hojas.sort((a, b) => a[0] * 7 % 13 - b[0] * 7 % 13); const van = Math.round(hojas.length * Math.min(1, p)), hoja = (x, y, R, a, c, k) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, -R * k); g.quadraticCurveTo(R * 0.78, 0, 0, R * k); g.quadraticCurveTo(-R * 0.78, 0, 0, -R * k); g.fill(); g.restore(); };
    hojas.forEach(([x, y], i) => { if (i < van) hoja(x + 1.5, y + 3, 11 + (i % 4) * 2, i * 1.7, "rgba(18,5,28,.75)", 1.15); });
    hojas.forEach(([x, y], i) => { if (i >= van) return; const c = cols[i % cols.length], R = 9 + (i % 4) * 2; hoja(x, y, R, i * 1.7, c, 1.15); hoja(x - 1, y - 1, R * 0.45, i * 1.7, "rgba(255,255,255,.5)", 1.1); });
    g.globalCompositeOperation = "lighter"; hojas.forEach(([x, y], i) => { if (i >= van || i % 11) return; const l = g.createRadialGradient(x, y, 0, x, y, 26); l.addColorStop(0, "rgba(255,240,200,.3)"); l.addColorStop(1, "rgba(255,210,140,0)"); g.fillStyle = l; g.fillRect(x - 26, y - 26, 52, 52); });
    g.globalCompositeOperation = "source-over"; return cv;
  }
  global.ArbolArte = { ICO, svg, fondo, tronco, savia, ramasDe, cuarto, azar, lienzo };
})(typeof window !== "undefined" ? window : globalThis);
