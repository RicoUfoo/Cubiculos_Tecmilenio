/* 🛍️ ADENTRO DE LAS TIENDAS DE PATAS ZONE: SUBURRIA, MAQUINITAS y CINÉPOLVO se caminan por dentro.
     Va DESPUÉS de parkpoint.js y ANTES de mapa.js. parkpoint.js le presta sus herramientas (pon, toca, N…) y aquí se arma cada cuarto.
     Lo que se compra, se prueba y se juega lo hace tiendas.js; las salidas con el grupito, compas.js. Aquí están los lugares, la gente y las puertas.
     ►► CUARTOS: medidas de cada tienda en metros (w ancho, h fondo, p alto de la pared del fondo). PUERTA: dónde apareces al entrar.
     ►► SALIDA: a dónde sales (piso de Patas Zone, x, y). FRASES: lo que dicen los que andan adentro. */
(function (global) {
  "use strict";
  const CUARTOS = { su: { w: 48, h: 32, p: 6, tk: "ropa", n: "SUBURRIA" }, mq: { w: 44, h: 30, p: 6, tk: "maquinas", n: "MAQUINITAS" }, ci: { w: 56, h: 50, p: 10, tk: "cine", n: "CINÉPOLVO" } };
  const PUERTA = { su: [24, 30.4], mq: [22, 28.4], ci: [28, 48.4] }, SALIDA = { su: ["park", 4.85, 74.5], mq: ["n2", 21.2, 9.3], ci: ["n2", 35, 9.3] };
  const ZONA_DE = { ropa: "su", maquinas: "mq", cine: "ci" };
  const FRASES = {
    su: ["¿Este me hace ver más alto?", "Ya tengo uno igual. Me lo llevo.", "¿Y en otro color? ¿Y en otra talla? ¿Y en otra vida?", "Mi mamá dice que esto ya pasó de moda. Dos veces.", "Nomás vine a ver. Llevo tres bolsas.", "¿Tú trabajas aquí? Ah, perdón. Es que te ves muy de aquí."],
    mq: ["¡NO! ¡Le di al botón!", "Una ficha más y ya.", "Esa maquinita está arreglada. Seguro.", "¿Me prestas una ficha? Te la pago en fichas.", "Ya casi le gano a Valeria. Ya casi. Casi.", "Mi récord es de 2019. Lo cuido mucho."],
    ci: ["¿Ya empezó? ¿Cuál era?", "Yo vengo por las palomitas. La película es aparte.", "Dicen que la de JP dura dos horas y diez. De tijeras.", "¿Se puede meter comida? …Ya la metí.", "Voy al baño antes. Hay fila desde 2019.", "Aquí huele a palomitas desde la entrada. Me encanta."] };
  const MANIQUIES = [[-2, { prenda: "traje", gorro: "copa" }], [0, { prenda: "hawaiana", gorro: "pescador" }], [2, { prenda: "chamarra", gorro: "casco" }]];
  const FILAS = [13, 14.9, 16.8, 18.7, 20.6, 22.5], MITADES = [[5, 25.4], [30.6, 51]];   // la sala: dónde va cada fila de butacas y de dónde a dónde

  function crear(K) {
    const { api, Z, S: SP, A, pon, solido, toca, N, di, ruta } = K, { M, TAU, LIN, TIT, TXT, caja, red, orilla, bola, grad, halo, letra, lienzo, azarDe } = A, jug = api.jug, ya = api.ahora, cual = l => l[Math.floor(Math.random() * l.length)], T = () => (api.tiendas ? api.tiendas() : null);
    const S = { alarma: -1e9, flash: -1e9, cortina: [0, 0, 0], antes: null, llego: null, sigB: 0, foto: 0 }, base = z => Z[z].y0, fondos = new Map();
    const sombra = (g, x, y, rx, ry = rx * 0.32) => bola(g, x, y, rx, "rgba(0,0,0,.22)", ry);
    const una = (k, w, h, fn) => { let cv = fondos.get(k); if (!cv) { cv = lienzo(w, h); fn(cv.getContext("2d"), w, h); fondos.set(k, cv); } return cv; };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fondos.clear()).catch(() => {});
    const MANIQ = MANIQUIES.map(([dx, r]) => [dx, { nombre: "", piel: "#eef1f6", pelo: "#eef1f6", peinado: "corto", ropa: "#e2e8f0", pantalon: "#cbd5e1", accesorio: "ninguno", mochila: false, ...r }]);

    /* ================= LOS PISOS (se pintan por pedazos y se guardan) ================= */
    function pisoSu(g, x0, y0, x1, y1) {
      const col = ["#e8d2b2", "#e0c6a2", "#eddbc0", "#d9bf98", "#e4cdab"];
      for (let j = Math.floor(y0 * 4); j < y1 * 4; j++) { const y = j / 4, off = ((j * 7919) % 13) / 13 * 2.4; for (let x = Math.floor((x0 - off) / 2.4) * 2.4 + off; x < x1; x += 2.4) { const k = Math.abs(Math.round(x * 13 + j * 31)) % 5; caja(g, x * M, y * M, 2.4 * M, 0.25 * M, col[k]); caja(g, x * M, y * M, 1.4, 0.25 * M, "rgba(90,60,30,.35)"); caja(g, x * M, y * M + 0.25 * M - 1, 2.4 * M, 1, "rgba(90,60,30,.22)"); if (k === 2) caja(g, x * M + 8, y * M + 3, 2.4 * M - 16, 1, "rgba(255,255,255,.3)"); } }
      // los probadores: loseta blanca
      for (let y = Math.floor(Math.max(6, y0)); y < Math.min(15.6, y1); y++) for (let x = Math.floor(Math.max(35.6, x0)); x < x1; x++) { caja(g, x * M, y * M, M, M, (x + y) % 2 ? "#f1f5f9" : "#e2e8f0"); caja(g, x * M, y * M, M, 1.2, "rgba(255,255,255,.8)"); }
      // la alfombra de la pasarela (de la puerta a los maniquíes)
      caja(g, 21 * M, 13.4 * M, 6 * M, 17.2 * M, "#86198f"); for (let y = 14; y < 30.6; y += 1) for (let x = 21.5; x < 27; x += 1) { g.fillStyle = "rgba(240,171,252,.28)"; g.beginPath(); g.moveTo(x * M, y * M - 7); g.lineTo(x * M + 7, y * M); g.lineTo(x * M, y * M + 7); g.lineTo(x * M - 7, y * M); g.fill(); }
      [21.1, 26.9].forEach(x => caja(g, x * M - 3, 13.4 * M, 6, 17.2 * M, "#facc15")); caja(g, 21 * M, 13.4 * M, 6 * M, 4, "#facc15");
      // tapete de la caja y de la entrada
      red(g, 3.5 * M, 25.6 * M, 8 * M, 1.7 * M, 10, "#57534e"); red(g, 3.7 * M, 25.8 * M, 7.6 * M, 1.3 * M, 8, "#a8a29e"); for (let k = 0; k < 7; k++) caja(g, (4.1 + k * 1.05) * M, 26.75 * M, 0.5 * M, 0.12 * M, "#facc15"); letra(g, "HAGA FILA AQUÍ", 7.5 * M, 26.3 * M, 7 * M, 22, "#292524", TIT);   // el tapete de la fila de la caja
      red(g, 20.6 * M, 30.6 * M, 6.8 * M, 1.3 * M, 8, "#334155"); letra(g, "BIENVENIDOS", 24 * M, 31.25 * M, 6 * M, 22, "rgba(255,255,255,.45)", TIT);
      // luz de los focos del techo
      [[8, 14], [16, 14], [32, 14], [8, 22], [16, 22], [32, 24], [42, 22], [24, 22]].forEach(([x, y]) => { g.save(); g.translate(x * M, y * M); g.scale(1, 0.62); halo(g, 0, 0, 5 * M, "255,244,214", 0.28); g.restore(); });
      caja(g, x0 * M, 6 * M, (x1 - x0) * M, 1.4 * M, grad(g, 0, 6 * M, 0, 7.4 * M, "rgba(80,20,60,.32)", "rgba(80,20,60,0)"));
    }
    const NEON = ["#22d3ee", "#f472b6", "#facc15", "#a3e635", "#c084fc"];
    function pisoMq(g, x0, y0, x1, y1) {
      caja(g, x0 * M, y0 * M, (x1 - x0) * M, (y1 - y0) * M, "#140b2e");
      for (let j = Math.floor(y0 / 2) - 1; j <= y1 / 2; j++) for (let i = Math.floor(x0 / 2) - 1; i <= x1 / 2; i++) {
        const z = azarDe(i * 92837 + j * 1237 + 5), cx = (i * 2 + 0.3 + z() * 1.4) * M, cy = (j * 2 + 0.3 + z() * 1.4) * M, c = NEON[(z() * 5) | 0], tipo = (z() * 5) | 0; g.strokeStyle = c; g.fillStyle = c; g.lineWidth = 4; g.globalAlpha = 0.75;
        if (tipo === 0) { g.beginPath(); g.arc(cx, cy, 9 + z() * 8, 0, TAU); g.stroke(); } else if (tipo === 1) { g.beginPath(); for (let k = 0; k < 5; k++) g.lineTo(cx - 22 + k * 11, cy + (k % 2 ? -8 : 8)); g.stroke(); } else if (tipo === 2) { g.beginPath(); g.moveTo(cx, cy - 11); g.lineTo(cx + 11, cy + 8); g.lineTo(cx - 11, cy + 8); g.closePath(); g.stroke(); } else if (tipo === 3) { caja(g, cx - 2, cy - 12, 4, 24, c); caja(g, cx - 12, cy - 2, 24, 4, c); } else { for (let k = 0; k < 3; k++) bola(g, cx + k * 9 - 9, cy + (k % 2) * 6, 3.5, c); }
        g.globalAlpha = 1;
      }
      caja(g, x0 * M, 6 * M, (x1 - x0) * M, 1.6 * M, grad(g, 0, 6 * M, 0, 7.6 * M, "rgba(0,0,0,.45)", "rgba(0,0,0,0)"));
      // el tapete de baile se pinta aparte (se prende cuando te paras)
    }
    function pisoCi(g, x0, y0, x1, y1) {
      if (y0 < 26) { caja(g, x0 * M, y0 * M, (x1 - x0) * M, (Math.min(26, y1) - y0) * M, "#1c1020"); for (let y = Math.floor(y0 * 2) / 2; y < Math.min(26, y1); y += 0.5) for (let x = Math.floor(x0 * 2) / 2; x < x1; x += 0.5) bola(g, (x + 0.25) * M, (y + 0.25) * M, 1.6, "rgba(255,190,120,.1)");
        FILAS.forEach(y => { caja(g, x0 * M, (y - 1.25) * M, (x1 - x0) * M, 1.7 * M, "rgba(60,25,50,.45)"); caja(g, x0 * M, (y + 0.45) * M, (x1 - x0) * M, 3, "rgba(255,255,255,.07)"); [25.75, 30.25, 4.6, 51.4].forEach(x => bola(g, x * M, (y + 0.4) * M, 3.4, "#fbbf24")); });
        caja(g, x0 * M, 10 * M, (x1 - x0) * M, 1.6 * M, grad(g, 0, 10 * M, 0, 11.6 * M, "rgba(0,0,0,.5)", "rgba(0,0,0,0)")); }
      if (y1 > 26 && y0 < 28.6) caja(g, x0 * M, Math.max(26, y0) * M, (x1 - x0) * M, (Math.min(28.6, y1) - Math.max(26, y0)) * M, "#120a0e");
      if (y1 > 28.6) { const a = Math.max(28.6, y0); caja(g, x0 * M, a * M, (x1 - x0) * M, (y1 - a) * M, "#7a1220");
        for (let j = Math.floor(a / 2) - 1; j <= y1 / 2; j++) for (let i = Math.floor(x0 / 2) - 1; i <= x1 / 2; i++) { const cx = (i * 2 + (j % 2 ? 1 : 0)) * M, cy = j * 2 * M; g.fillStyle = "#8f1d2c"; g.beginPath(); g.moveTo(cx, cy - 34); g.lineTo(cx + 34, cy); g.lineTo(cx, cy + 34); g.lineTo(cx - 34, cy); g.fill(); g.fillStyle = "#e8b04a"; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 3 : 8, an = k / 10 * TAU - Math.PI / 2; g.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); } g.fill(); }
        caja(g, x0 * M, 28.6 * M, (x1 - x0) * M, 1.4 * M, grad(g, 0, 28.6 * M, 0, 30 * M, "rgba(0,0,0,.4)", "rgba(0,0,0,0)")); red(g, 24.6 * M, 48.6 * M, 6.8 * M, 1.3 * M, 8, "#3f0a12"); }
    }
    const PISOS = { su: pisoSu, mq: pisoMq, ci: pisoCi }, LADO = { su: "#4a1442", mq: "#1a0f35", ci: "#2a0f16" };

    /* ================= LAS PAREDES DEL FONDO (se pintan una vez) ================= */
    const TEES = ["#f472b6", "#38bdf8", "#facc15", "#a3e635", "#f8fafc", "#1e293b", "#fb923c", "#c084fc", "#ef4444"];
    function cubiculos(g, x, y, nx, ny, cw, ch, sem) { const z = azarDe(sem); red(g, x - 8, y - 8, nx * cw + 16, ny * ch + 16, 6, "#8b5a3c"); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const px = x + i * cw, py = y + j * ch; caja(g, px + 5, py + 5, cw - 10, ch - 10, "#fbeef4"); caja(g, px + 5, py + 5, cw - 10, 6, "rgba(0,0,0,.12)"); const n = 2 + ((z() * 3) | 0); for (let k = 0; k < n; k++) { const yy = py + ch - 8 - (k + 1) * 9; red(g, px + 10 + z() * 6, yy, cw - 28, 8, 3, TEES[(z() * TEES.length) | 0]); caja(g, px + cw / 2 - 6, yy + 2, 12, 1.5, "rgba(0,0,0,.25)"); } } }
    function paredSu(g, W, H) {
      caja(g, 0, 0, W, H, grad(g, 0, 0, 0, H, "#f4bfd9", "#fbe1ee")); for (let x = 0; x < W; x += 0.6 * M) caja(g, x, 18, 1.5, H - 18, "rgba(134,25,143,.08)");
      caja(g, 0, 0, W, 14, "#6b1d5c"); caja(g, 0, 14, W, 4, "#c026d3"); const wy = H - 1.5 * M; caja(g, 0, wy, W, 1.5 * M, "#fdf4f8"); for (let x = 0; x < W; x += 1.2 * M) orilla(g, x + 8, wy + 10, 1.2 * M - 16, 1.5 * M - 22, 2, "rgba(134,25,143,.3)"); caja(g, 0, wy - 6, W, 6, "#86198f"); caja(g, 0, H - 10, W, 10, "#3b0a35");
      cubiculos(g, 0.9 * M, 1.1 * M, 6, 3, 2 * M, 1.05 * M, 11);
      // póster: NUEVA TEMPORADA
      red(g, 14 * M, 0.9 * M, 5 * M, 3.2 * M, 6, "#1e1b4b"); g.fillStyle = grad(g, 14 * M, 0.9 * M, 19 * M, 4.1 * M, "#7c3aed", "#db2777", "#f59e0b"); g.fill(); api.avatar(g, { nombre: "", piel: "#1e1b4b", pelo: "#1e1b4b", peinado: "largo", ropa: "#1e1b4b", pantalon: "#1e1b4b", accesorio: "lentes", mochila: false, prenda: "chamarra" }, { x: 16.5 * M, y: 3.6 * M, dir: "down", esc: 1.4 }); letra(g, "NUEVA", 16.5 * M, 1.25 * M, 4.4 * M, 30, "#fff", TIT, { borde: "#1e1b4b", gr: 5 }); letra(g, "TEMPORADA", 16.5 * M, 3.85 * M, 4.4 * M, 26, "#fde047", TIT, { borde: "#1e1b4b", gr: 5 }); orilla(g, 14 * M, 0.9 * M, 5 * M, 3.2 * M, 4, "#fff");
      // la barra de la pared, con ropa colgada (atrás de los maniquíes)
      caja(g, 19.8 * M, 1.9 * M, 8.4 * M, 5, "#9ca3af"); for (let k = 0; k < 14; k++) prenda(g, 20.3 * M + k * 0.58 * M, 2.05 * M, 0.66 * M, 1.05 * M, TEES[(k * 5) % TEES.length]);
      // póster: LIQUIDACIÓN
      red(g, 29 * M, 0.9 * M, 5.4 * M, 3.2 * M, 6, "#facc15"); g.save(); g.translate(31.7 * M, 2.5 * M); g.rotate(-0.06); letra(g, "LIQUIDACIÓN", 0, -0.75 * M, 5 * M, 34, "#dc2626", TIT, { borde: "#fff", gr: 6 }); letra(g, "TODO DEBE IRSE", 0, 0.05 * M, 5 * M, 22, "#111827", TIT); letra(g, "(menos nosotros)", 0, 0.7 * M, 4 * M, 20, "#111827", TXT, { peso: "700" }); g.restore(); orilla(g, 29 * M, 0.9 * M, 5.4 * M, 3.2 * M, 4, "#dc2626");
      // repisas de bolsas y zapatos arriba de los probadores
      for (let k = 0; k < 9; k++) { const x = 36.3 * M + k * 1.25 * M; red(g, x, 1.5 * M, 0.9 * M, 0.75 * M, 5, ["#86198f", "#f472b6", "#0f172a"][k % 3]); caja(g, x + 0.2 * M, 1.5 * M - 8, 0.5 * M, 9, "rgba(0,0,0,.3)"); } caja(g, 36 * M, 2.28 * M, 12 * M, 6, "#8b5a3c");
    }
    function prenda(g, x, y, w, h, c) {
      g.fillStyle = c; g.beginPath(); g.moveTo(x - w * 0.22, y); g.lineTo(x - w * 0.5, y + h * 0.17); g.lineTo(x - w * 0.42, y + h * 0.38); g.lineTo(x - w * 0.31, y + h * 0.31); g.lineTo(x - w * 0.31, y + h); g.lineTo(x + w * 0.31, y + h); g.lineTo(x + w * 0.31, y + h * 0.31); g.lineTo(x + w * 0.42, y + h * 0.38); g.lineTo(x + w * 0.5, y + h * 0.17); g.lineTo(x + w * 0.22, y); g.quadraticCurveTo(x, y + h * 0.15, x - w * 0.22, y); g.fill(); g.strokeStyle = "rgba(0,0,0,.38)"; g.lineWidth = 1.6; g.stroke();
      g.strokeStyle = "#6b7280"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x, y - 8); g.arc(x + 3, y - 8, 3, Math.PI, 0); g.stroke();
    }
    function peluche(g, x, y, c, s = 1) { bola(g, x, y - 12 * s, 13 * s, c, 12 * s); bola(g, x, y - 29 * s, 10 * s, c); bola(g, x - 7 * s, y - 37 * s, 4 * s, c); bola(g, x + 7 * s, y - 37 * s, 4 * s, c); bola(g, x, y - 10 * s, 7 * s, "rgba(255,255,255,.35)", 6 * s); bola(g, x - 3.5 * s, y - 30 * s, 1.8 * s, "#111"); bola(g, x + 3.5 * s, y - 30 * s, 1.8 * s, "#111"); }
    function paredMq(g, W, H) {
      caja(g, 0, 0, W, H, grad(g, 0, 0, 0, H, "#07041a", "#1d1140")); const z = azarDe(9); for (let k = 0; k < 160; k++) bola(g, z() * W, z() * H * 0.8, 0.6 + z() * 1.4, `rgba(255,255,255,${0.2 + z() * 0.5})`);
      caja(g, 0, H - 12, W, 12, "#0b0618");
      // los premios: tres repisas de peluches
      red(g, 0.5 * M, 0.7 * M, 13 * M, 4.6 * M, 8, "#1e1b4b"); for (let r = 0; r < 3; r++) { const y = 1.95 * M + r * 1.3 * M; caja(g, 0.7 * M, y, 12.6 * M, 6, "#7c3aed"); for (let i = 0; i < 14; i++) peluche(g, 1.2 * M + i * 0.88 * M, y, ["#f472b6", "#38bdf8", "#facc15", "#a3e635", "#fb923c", "#c084fc"][(i + r * 2) % 6], 0.82); }
      letra(g, "PREMIOS", 7 * M, 0.45 * M, 6 * M, 26, "#fde047", TIT, { borde: "#1e1b4b", gr: 4 });
      // el tablero de récords
      red(g, 14.6 * M, 0.8 * M, 6 * M, 4.2 * M, 10, "#030712"); orilla(g, 14.6 * M, 0.8 * M, 6 * M, 4.2 * M, 5, "#22d3ee"); letra(g, "★ RÉCORDS ★", 17.6 * M, 1.35 * M, 5.6 * M, 30, "#fde047", TIT);
      const J = global.Mini ? global.Mini.JUEGOS : {}; ["paquetes", "vibora", "pegale", "axel"].forEach((id, i) => { const q = J[id]; if (!q) return; const y = 2.1 * M + i * 0.7 * M; letra(g, q.n, 17.6 * M, y, 5.4 * M, 19, q.c, TXT, { peso: "800" }); letra(g, (q.rec && q.rec[0] ? q.rec[0][0] + " · " + q.rec[0][1] : "—"), 17.6 * M, y + 0.3 * M, 5.6 * M, 14, "#e2e8f0", TXT); });
      // carteles viejos
      { const x = 42.4, c = "#f472b6"; red(g, (x - 1.3) * M, 1 * M, 2.6 * M, 3.6 * M, 6, "#111827"); orilla(g, (x - 1.3) * M, 1 * M, 2.6 * M, 3.6 * M, 4, c); letra(g, "INSERT", x * M, 2.2 * M, 2.3 * M, 30, c, TIT); letra(g, "COIN", x * M, 3.4 * M, 2.3 * M, 30, "#fff", TIT); }
    }
    function paredCi(g, W, H) {
      caja(g, 0, 0, W, H, "#140a10");
      const cortina = (x0, x1) => { for (let x = x0; x < x1; x += 26) { const q = g.createLinearGradient(x, 0, x + 26, 0); q.addColorStop(0, "#5b0f1d"); q.addColorStop(0.5, "#b91c3a"); q.addColorStop(1, "#5b0f1d"); g.fillStyle = q; g.fillRect(x, 0, 26, H - 14); } };
      cortina(0, 16.6 * M); cortina(39.4 * M, W); caja(g, 0, H - 14, W, 14, "#2a0a12");
      red(g, 16.6 * M, 0.25 * M, 22.8 * M, 9.6 * M, 6, "#09090b"); orilla(g, 16.6 * M, 0.25 * M, 22.8 * M, 9.6 * M, 6, "#3f3f46");
      for (let x = 0; x < W; x += 52) { g.fillStyle = "#991b1b"; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 52, 0); g.lineTo(x + 52, 22); g.quadraticCurveTo(x + 26, 46, x, 22); g.fill(); bola(g, x + 26, 34, 4, "#facc15"); }
      caja(g, 0, 0, W, 8, "#facc15");
    }
    const PAREDES = { su: paredSu, mq: paredMq, ci: paredCi };
    Object.keys(CUARTOS).forEach(z => { const R = CUARTOS[z]; pon(z, R.w / 2, R.p, R.w, (g, px, py, t) => { const x0 = px - R.w / 2 * M, y0 = py - R.p * M; g.drawImage(una("pared-" + z, R.w * M, R.p * M, (q, w, h) => PAREDES[z](q, w, h)), x0, y0); vivo[z](g, x0, y0, t); }, { orden: R.p - 0.05, mini: false }); });

    // lo que se mueve en la pared del fondo
    const screens = {}; let sigPantalla = 0, sigTrailer = 0, cvTrailer = null;
    const vivo = {
      su(g, x0, y0, t) { const f = t % 5200 < 120 ? 0.4 : 1; g.save(); g.globalAlpha = f; letra(g, "SUBURRIA", x0 + 24 * M, y0 + 1.05 * M, 12 * M, 1.25 * M, "#fff", TIT, { brillo: "#f0abfc", blur: 26 }); g.restore(); caja(g, x0 + 18.4 * M, y0 + 1.75 * M, 11.2 * M, 4, "#f0abfc"); },
      mq(g, x0, y0, t) { const k = Math.sin(t / 260) > -0.85 ? 1 : 0.35; g.save(); g.globalAlpha = k; letra(g, "MAQUINITAS", x0 + 32 * M, y0 + 1.15 * M, 13 * M, 1.3 * M, "#fff", TIT, { brillo: "#f472b6", blur: 26 }); g.restore(); [[0.35, "#22d3ee"], [5.7, "#f472b6"]].forEach(([y, c], i) => { g.save(); g.shadowColor = c; g.shadowBlur = 16; caja(g, x0, y0 + y * M, 44 * M, 4, c); g.restore(); if (i === 0) for (let k2 = 0; k2 < 12; k2++) bola(g, x0 + ((t / 9 + k2 * 160) % (44 * M)), y0 + y * M + 2, 3, "#fff"); }); },
      ci(g, x0, y0, t) {
        if (!cvTrailer) cvTrailer = lienzo(500, 210); const tt = T(); if (t > sigTrailer && tt && tt.trailer) { sigTrailer = t + 66; const q = cvTrailer.getContext("2d"); q.clearRect(0, 0, 500, 210); try { tt.trailer(q, 500, 210, t / 1000); } catch (e) { caja(q, 0, 0, 500, 210, "#000"); } }
        const sx = x0 + 17.3 * M, sy = y0 + 0.6 * M, sw = 21.4 * M, sh = 9 * M; g.drawImage(cvTrailer, sx, sy, sw, sh); g.save(); g.globalAlpha = 0.18; for (let y = 0; y < sh; y += 6) caja(g, sx, sy + y, sw, 2, "#000"); g.restore(); halo(g, x0 + 28 * M, y0 + 5 * M, 14 * M, "180,200,255", 0.12);
      } };

    /* ================= SUBURRIA ================= */
    const R0 = global.Ropa || { PRENDAS: {}, GORROS: {} }, colDe = (id, k) => (R0.PRENDAS[id] && R0.PRENDAS[id].col) || TEES[k % TEES.length];
    const PERCHAS = [["playeras", "PLAYERAS · $80+", 7, 11.6, ["rayas", "cuadros", "hawaiana", "jersey"]], ["abrigo", "SUDADERAS · $170+", 7, 17.4, ["sudadera", "esqueleto", "chamarra", "overol"]], ["gala", "DE GALA · $340+", 14.6, 11.6, ["traje", "rosa", "capa", "traje"]]];
    PERCHAS.forEach(([k, tit, x, y, ids]) => {
      pon("su", x, y, 3, (g, px, py) => { sombra(g, px, py + 2, 1.9 * M, 10); [-1, 1].forEach(s => { caja(g, px + s * 1.6 * M - 2.5, py - 1.95 * M, 5, 1.95 * M, "#9ca3af"); caja(g, px + s * 1.6 * M - 12, py - 4, 24, 6, "#6b7280"); }); caja(g, px - 1.7 * M, py - 1.95 * M, 3.4 * M, 5, "#d1d5db");
        for (let n = 0; n < 9; n++) prenda(g, px - 1.42 * M + n * 0.355 * M, py - 1.82 * M, 0.56 * M, 1.05 * M, colDe(ids[n % ids.length], n)); red(g, px - 1.05 * M, py - 2.55 * M, 2.1 * M, 0.42 * M, 6, "#fff"); g.strokeStyle = "#86198f"; g.lineWidth = 2; g.stroke(); letra(g, tit, px, py - 2.34 * M, 1.95 * M, 14, "#86198f", TXT, { peso: "800" }); },
        { s: [x - 1.75, y - 0.32, x + 1.75, y + 0.16] });
      toca("su", "ad-su-" + k, `el perchero de ${tit.split(" ·")[0].toLowerCase()}`, "Ver la ropa en", x, y + 0.6, 1.9, 0.8, () => { const t = T(); if (t) t.percha(k); });
    });
    // el perchero redondo de liquidación
    pon("su", 14.6, 17.6, 2, (g, px, py, t) => { sombra(g, px, py + 2, 1.5 * M, 12); for (let k = 0; k < 18; k++) { const a = k / 18 * TAU + 0.2, x = px + Math.cos(a) * 1.15 * M, y = py - 1.15 * M + Math.sin(a) * 0.45 * M; if (Math.sin(a) < 0) red(g, x - 7, y, 14, 0.95 * M, 4, TEES[k % TEES.length]); } caja(g, px - 3, py - 2.1 * M, 6, 2.1 * M, "#9ca3af"); bola(g, px, py - 1.15 * M, 1.2 * M, "rgba(0,0,0,0)"); g.strokeStyle = "#d1d5db"; g.lineWidth = 5; g.beginPath(); g.ellipse(px, py - 1.2 * M, 1.2 * M, 0.45 * M, 0, 0, TAU); g.stroke(); for (let k = 0; k < 18; k++) { const a = k / 18 * TAU + 0.2, x = px + Math.cos(a) * 1.15 * M, y = py - 1.15 * M + Math.sin(a) * 0.45 * M; if (Math.sin(a) >= 0) red(g, x - 7, y, 14, 0.95 * M, 4, TEES[(k + 3) % TEES.length]); }
      g.save(); g.translate(px, py - 2.45 * M); g.rotate(-0.08); red(g, -1.05 * M, -0.25 * M, 2.1 * M, 0.5 * M, 4, "#dc2626"); letra(g, "LIQUIDACIÓN", 0, 0, 1.9 * M, 16, "#fff", TIT); g.restore(); }, { s: [13.3, 17.2, 15.9, 17.8] });
    toca("su", "ad-su-liq", "el perchero de liquidación", "Revisar", 14.6, 18.4, 1.6, 0.8, () => di("Liquidación", "🏷️", [cual(LIQUIDA)]));
    const LIQUIDA = ["*Puras tallas XXS y XXXL. Nada en medio. Como la vida.*", "*Encuentras una playera que dice «I ♥ PATAS ZONE». Patas Zone abrió hace dos semanas.*", "*Una chamarra con una manga. La etiqueta dice «diseño».*", "*Un suéter navideño con un pato. Cuesta $3. No te lo llevas por respeto al pato.*"];
    // la mesa de los gorros
    const cabeza = (g, x, y, tipo) => { caja(g, x - 2, y - 4, 4, 34, "#9ca3af"); bola(g, x, y + 30, 12, "#6b7280", 4); bola(g, x, y - 12, 11, "#f1f5f9", 14); bola(g, x - 4, y - 14, 1.6, "#cbd5e1"); bola(g, x + 4, y - 14, 1.6, "#cbd5e1");
      if (tipo === "copa") { caja(g, x - 10, y - 46, 20, 22, "#111827"); caja(g, x - 10, y - 30, 20, 4, "#dc2626"); bola(g, x, y - 24, 17, "#111827", 4); } else if (tipo === "charro") { bola(g, x, y - 24, 26, "#d6b98a", 7); bola(g, x, y - 32, 11, "#d6b98a", 11); g.strokeStyle = "#a16207"; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - 24, 22, 5, 0, 0, TAU); g.stroke(); } else if (tipo === "gato") { [-1, 1].forEach(s => { g.fillStyle = "#f9a8d4"; g.beginPath(); g.moveTo(x + s * 4, y - 23); g.lineTo(x + s * 11, y - 38); g.lineTo(x + s * 13, y - 20); g.fill(); }); caja(g, x - 12, y - 22, 24, 3, "#f472b6"); } else { bola(g, x, y - 15, 15, "#dc2626", 16); caja(g, x - 11, y - 18, 22, 8, "#0f172a"); bola(g, x - 5, y - 17, 3, "rgba(255,255,255,.5)", 2); } };
    pon("su", 30, 20.8, 3, (g, px, py) => { sombra(g, px, py + 2, 2.4 * M, 10); red(g, px - 2.3 * M, py - 1.05 * M, 4.6 * M, 0.62 * M, 6, "#f5f5f4"); caja(g, px - 2.3 * M, py - 0.45 * M, 4.6 * M, 0.45 * M, "#d6d3d1"); caja(g, px - 2.3 * M, py - 0.45 * M, 4.6 * M, 3, "#a8a29e"); ["copa", "charro", "gato", "casco"].forEach((q, i) => cabeza(g, px - 1.65 * M + i * 1.1 * M, py - 1.65 * M, q)); red(g, px - 1.2 * M, py - 3.15 * M, 2.4 * M, 0.42 * M, 6, "#fff"); g.strokeStyle = "#86198f"; g.lineWidth = 2; g.stroke(); letra(g, "GORROS · $70+", px, py - 2.94 * M, 2.2 * M, 14, "#86198f", TXT, { peso: "800" }); }, { s: [27.6, 20, 32.4, 20.9] });
    toca("su", "ad-su-gorros", "la mesa de los gorros", "Ver los gorros en", 30, 21.5, 2.4, 0.8, () => { const t = T(); if (t) t.percha("cabeza"); });
    // los maniquíes en su tarima
    pon("su", 24, 12, 4, (g, px, py, t) => { bola(g, px, py - 0.32 * M, 3.4 * M, "#d8b4fe", 1.2 * M); bola(g, px, py - 0.5 * M, 3.3 * M, "#faf5ff", 1.12 * M); g.save(); g.shadowColor = "#e879f9"; g.shadowBlur = 14 + Math.sin(t / 500) * 6; g.strokeStyle = "#f0abfc"; g.lineWidth = 3; g.beginPath(); g.ellipse(px, py - 0.5 * M, 3.1 * M, 1.02 * M, 0, 0, TAU); g.stroke(); g.restore(); MANIQ.forEach(([dx, ap]) => api.avatar(g, ap, { x: px + dx * M, y: py - 0.55 * M, dir: "down", esc: 1.04 })); }, { s: [20.8, 10.6, 27.2, 12.1] });
    toca("su", "ad-su-maniq", "los maniquíes", "Ver", 24, 12.9, 3, 0.8, () => di("Los maniquíes", "🕴️", [cual(["*El del traje te ve fijo. Los maniquíes no deberían ver fijo.*", "*El de la hawaiana trae la etiqueta colgando: $140. Él no está a la venta. Creo.*", "*El del casco tiene pose de que ya se va. Lleva ahí desde la inauguración.*"]), "*Lo que traen puesto está en los percheros y en la mesa de los gorros.*"]));
    // los probadores
    const cabinaX = i => 37.9 + i * 4;
    pon("su", 42, 13.6, 8, (g, px, py, t) => {
      const X0 = px - 6 * M, tt = T(), dentro = tt && tt.cabina ? tt.cabina() : -1; caja(g, X0, py - 7.6 * M, 12 * M, 5 * M, "#3b0d36"); for (let k = 0; k < 4; k++) caja(g, X0 + k * 4 * M - 4, py - 7.6 * M, 8, 5 * M, "#24071f"); caja(g, X0, py - 2.62 * M, 12 * M, 0.7 * M, "#1e0519"); letra(g, "PROBADORES · MÁXIMO 6 PRENDAS", px, py - 2.27 * M, 11 * M, 20, "#fff", TIT, { brillo: "#f0abfc", blur: 12 });
      for (let i = 0; i < 3; i++) { const bx = X0 + i * 4 * M, cerrada = dentro === i || t < S.cortina[i], w = 4 * M; caja(g, bx, py - 1.92 * M, w, 1.92 * M, "#2a0a26"); red(g, bx + w * 0.55, py - 1.7 * M, w * 0.28, 1.2 * M, 6, "#cbd5e1"); caja(g, bx + w * 0.2, py - 0.5 * M, w * 0.22, 0.4 * M, "#7c2d12");
        const ancho = cerrada ? w - 14 : 0.75 * M; for (let k = 0; k * 12 < ancho; k++) { const q = g.createLinearGradient(bx + 7 + k * 12, 0, bx + 19 + k * 12, 0); q.addColorStop(0, "#581c87"); q.addColorStop(0.5, "#a855f7"); q.addColorStop(1, "#581c87"); g.fillStyle = q; g.fillRect(bx + 7 + k * 12, py - 1.9 * M, Math.min(12, ancho - k * 12), 1.86 * M); }
        caja(g, bx + 4, py - 1.96 * M, w - 8, 5, "#d4d4d8"); caja(g, bx, py - 1.96 * M, 7, 1.96 * M, "#f5f5f4"); bola(g, bx + w / 2, py - 2.05 * M, 12, "#fde047"); letra(g, String(i + 1), bx + w / 2, py - 2.05 * M, 16, 16, "#3b0d36", TIT); }
      caja(g, X0 + 12 * M - 7, py - 1.96 * M, 7, 1.96 * M, "#f5f5f4"); }, { s: [35.8, 6, 48, 13.7] });
    for (let i = 0; i < 3; i++) toca("su", "ad-su-prob" + i, "el probador " + (i + 1), "Entrar a", cabinaX(i), 14.3, 1.7, 0.8, () => { const t = T(); if (t) t.probador(i); });
    // el espejo grande
    pon("su", 33.8, 15.6, 2, (g, px, py, t) => { sombra(g, px, py + 1, 0.9 * M, 8); red(g, px - 0.78 * M, py - 2.75 * M, 1.56 * M, 2.75 * M, 14, "#c8a24a"); g.strokeStyle = "#7c5a14"; g.lineWidth = 2; g.stroke(); red(g, px - 0.62 * M, py - 2.6 * M, 1.24 * M, 2.45 * M, 10, grad(g, px - 0.6 * M, py - 2.6 * M, px + 0.6 * M, py, "#e2e8f0", "#94a3b8", "#cbd5e1"));
      const lx = jug.x - 33.8, ly = jug.y - (base("su") + 15.6); if (SP.modo === "su" && Math.abs(lx) < 2.6 && ly > 0 && ly < 5) { g.save(); red(g, px - 0.62 * M, py - 2.6 * M, 1.24 * M, 2.45 * M, 10); g.clip(); api.avatar(g, api.yo ? api.yo() : {}, { x: px - lx * 10, y: py - 0.35 * M, dir: "down", esc: 0.86 }); g.restore(); }
      g.save(); g.globalAlpha = 0.45; g.strokeStyle = "#fff"; g.lineWidth = 4; g.beginPath(); g.moveTo(px - 0.4 * M, py - 2.3 * M); g.lineTo(px - 0.1 * M, py - 2.55 * M); g.moveTo(px - 0.5 * M, py - 1.8 * M); g.lineTo(px + 0.05 * M, py - 2.3 * M); g.stroke(); g.restore(); }, { s: [33, 15.3, 34.6, 15.7] });
    toca("su", "ad-su-espejo", "el espejo", "Verte en", 33.8, 16.4, 1.3, 0.8, () => di("El espejo", "🪞", [cual(["*Te ves. Te ves bien. Bueno, te ves.*", "*Haces la pose de los maniquíes. Un señor te aplaude bajito.*", "*Te acomodas el pelo. Se desacomoda solo, por rebeldía.*", "*El espejo es de los que adelgazan. Sales de aquí con autoestima prestada.*"])]));
    // la caja
    pon("su", 7.5, 25.1, 6, (g, px, py, t) => { const x0 = px - 5.5 * M; sombra(g, px, py + 3, 5.8 * M, 14); red(g, x0, py - 1.62 * M, 11 * M, 0.8 * M, 6, "#fafaf9"); caja(g, x0, py - 0.86 * M, 11 * M, 0.86 * M, "#86198f"); for (let k = 0; k < 11; k++) caja(g, x0 + k * M + 18, py - 0.86 * M, 3, 0.86 * M, "rgba(255,255,255,.12)"); letra(g, "SUBURRIA", px, py - 0.43 * M, 5 * M, 26, "#f0abfc", TIT);
      red(g, px - 2.4 * M, py - 2.5 * M, 1.3 * M, 0.95 * M, 6, "#1f2937"); caja(g, px - 2.25 * M, py - 2.38 * M, 1 * M, 0.42 * M, "#022c22"); letra(g, t % 1600 < 800 ? "$0.00" : "HOLA", px - 1.75 * M, py - 2.17 * M, 0.9 * M, 13, "#4ade80", TXT, { peso: "800" });
      for (let k = 0; k < 3; k++) { const bx = x0 + 0.5 * M + k * 0.55 * M; red(g, bx, py - 2.3 * M, 0.5 * M, 0.7 * M, 4, "#86198f"); caja(g, bx + 6, py - 2.42 * M, 0.5 * M - 12, 6, "#f0abfc"); }
      const cx = x0 + 9.4 * M; bola(g, cx, py - 1.85 * M, 0.85 * M, "#a16207", 0.35 * M); ["#dc2626", "#1d4ed8", "#facc15", "#111827"].forEach((c, i) => bola(g, cx - 0.5 * M + i * 0.33 * M, py - 2.05 * M, 11, c, 8)); bola(g, cx, py - 1.72 * M, 0.85 * M, "#ca8a04", 0.22 * M); letra(g, "CANASTA DE LA ENTRADA", cx, py - 1.25 * M, 2.2 * M, 11, "#fde68a", TXT, { peso: "800" });
      [x0 + 3.2 * M, x0 + 7.8 * M].forEach(x => caja(g, x, py - 4.5 * M, 2, 2 * M, "#71717a")); red(g, x0 + 2.6 * M, py - 3.1 * M, 5.8 * M, 0.75 * M, 8, "#0f172a"); letra(g, "CAJA", x0 + 5.5 * M, py - 2.72 * M, 5 * M, 30, "#fff", TIT, { brillo: "#f0abfc", blur: 14 }); }, { s: [1.9, 22.6, 13.1, 25.2] });
    toca("su", "ad-su-caja", "la caja", "Pagar en", 7.5, 25.9, 5.4, 0.8, () => { const t = T(); if (t) t.caja(); });
    // el frente: muro bajo, sensores y la puerta
    pon("su", 24, 32, 30, (g, px, py, t) => { const L = px - 24 * M, suena = t - S.alarma < 2600; [[0, 20.5], [27.5, 48]].forEach(([a, b]) => { caja(g, L + a * M, py - 0.7 * M, (b - a) * M, 0.7 * M, "#5b1650"); caja(g, L + a * M, py - 0.7 * M, (b - a) * M, 5, "#c026d3"); });
      [20.9, 27.1].forEach(x => { const roja = suena && t % 300 < 150; red(g, L + x * M - 7, py - 1.8 * M, 14, 1.8 * M, 6, roja ? "#ef4444" : "#cbd5e1"); if (roja) halo(g, L + x * M, py - 1.2 * M, 2 * M, "255,60,60", 0.6); for (let k = 0; k < 4; k++) bola(g, L + x * M, py - 1.6 * M + k * 0.32 * M, 2.4, roja ? "#fff" : "#38bdf8"); });
      caja(g, L + 21.2 * M, py - 0.12 * M, 5.6 * M, 0.12 * M, "rgba(186,230,253,.65)"); }, { orden: 32.2, mini: false });
    toca("su", "ad-su-sal", "a Patas Zone", "Salir", 24, 31.3, 2.6, 0.9, () => salir("su"));
    const planta = (z, x, y, s = 1) => pon(z, x, y, 2, (g, px, py, t) => { sombra(g, px, py + 2, 0.6 * M * s, 8); g.fillStyle = "#e7e5e4"; g.beginPath(); g.moveTo(px - 0.42 * M * s, py - 0.8 * M * s); g.lineTo(px + 0.42 * M * s, py - 0.8 * M * s); g.lineTo(px + 0.3 * M * s, py); g.lineTo(px - 0.3 * M * s, py); g.fill(); for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * 0.32 + Math.sin(t / 1300 + k) * 0.04; g.save(); g.translate(px, py - 0.8 * M * s); g.rotate(a); bola(g, 0.6 * M * s, 0, 0.62 * M * s, k % 2 ? "#15803d" : "#22c55e", 0.18 * M * s); g.restore(); } }, { s: [x - 0.4 * s, y - 0.3, x + 0.4 * s, y + 0.1] });
    [[1.2, 7.2], [46.6, 30.6], [1.2, 30.6], [34.8, 7.2]].forEach(([x, y]) => planta("su", x, y));

    // ----- la gente de SUBURRIA -----
    const yesi = N("yesi", "Yesi", "su", 7.5, 23.7, { ropa: "#86198f", pantalon: "#1f2937", peinado: "cola", accesorio: "ninguno" }, ["Bienvenido a SUBURRIA."], { deNoche: true }); if (yesi) yesi.alHablar = () => { const t = T(); if (t) t.caja(); };
    N("chema", "Don Chema", "su", 18.8, 30, { ropa: "#1e293b", pantalon: "#0f172a", accesorio: "gorra", peinado: "corto" }, () => [cual(["Buenas. Aquí cuidamos que nadie se lleve nada sin pagar. Y que nadie se pruebe más de seis cosas.", "Si suenan los sensores, no corra. Yo ya no corro. Mejor platicamos.", "Llevo veinte años de guardia. Antes cuidaba un banco. Aquí hay más acción.", "¿Ve los maniquíes? En la noche cambian de pose. Yo no digo nada. Nomás le aviso."])], { deNoche: true });
    N("pao", "Pao", "su", 34.6, 13, { ropa: "#f472b6", pantalon: "#f8fafc", peinado: "largo", accesorio: "ninguno" }, () => [cual(["¿Cuántas prendas? Máximo seis. Con todo y gorro.", "El probador 2 tiene la mejor luz. El 3 tiene un fantasma. El 1 está bien.", "Si algo no le queda, no es usted: es la talla. Bueno, a veces sí es usted."])], { deNoche: true });
    ruta("su", [[10, 21], [20, 20.4], [31, 23.6], [36, 27], [20, 27.6], [10, 27]], 1, 3, false, FRASES.su); ruta("su", [[18.6, 9.2], [18.6, 15], [11, 15], [3, 13], [3, 9]], 0, 2, false, FRASES.su);

    /* ================= MAQUINITAS ================= */
    const JUE = ["paquetes", "vibora", "pegale", "axel"], GX = [23, 27, 31, 35];
    const gabinete = (g, px, py, t, c, nombre, pantalla, apagada) => { const w = 2.9 * M, h = 3.5 * M, x0 = px - w / 2, top = py - h; sombra(g, px, py + 2, 1.7 * M, 10); halo(g, px, top + 1.4 * M, 2.3 * M, apagada ? "80,80,80" : "200,120,255", 0.18);
      red(g, x0, top, w, h, 8, "#1f1b2e"); caja(g, x0 + 6, top + 0.6 * M, 8, h - 0.7 * M, c); caja(g, x0 + w - 14, top + 0.6 * M, 8, h - 0.7 * M, c);
      red(g, x0 + 6, top + 6, w - 12, 0.5 * M, 4, apagada ? "#3f3f46" : c); letra(g, nombre, px, top + 6 + 0.25 * M, w - 26, 17, "#fff", TIT, { borde: "#000", gr: 3 });
      red(g, x0 + 16, top + 0.78 * M, w - 32, 1.45 * M, 6, "#000"); if (pantalla) g.drawImage(pantalla, x0 + 22, top + 0.78 * M + 6, w - 44, 1.45 * M - 12); else { caja(g, x0 + 22, top + 0.78 * M + 6, w - 44, 1.45 * M - 12, "#18181b"); letra(g, "FUERA DE SERVICIO", px, top + 1.5 * M, w - 50, 14, "#ef4444", TXT, { peso: "800" }); }
      g.fillStyle = "#2e2a45"; g.beginPath(); g.moveTo(x0 + 2, top + 2.35 * M); g.lineTo(x0 + w - 2, top + 2.35 * M); g.lineTo(x0 + w + 6, top + 2.8 * M); g.lineTo(x0 - 6, top + 2.8 * M); g.fill(); caja(g, px - 0.75 * M - 2, top + 2.3 * M, 4, 0.3 * M, "#111"); bola(g, px - 0.75 * M, top + 2.3 * M, 7, "#ef4444"); ["#facc15", "#22d3ee", "#f472b6"].forEach((q, i) => bola(g, px + 0.1 * M + i * 0.36 * M, top + 2.55 * M, 6, q, 4));
      red(g, px - 0.3 * M, top + 3.0 * M, 0.6 * M, 0.3 * M, 3, "#0a0a0a"); if (!apagada && t % 1000 < 600) bola(g, px, top + 3.15 * M, 3.5, "#fb923c"); };
    const pantallaDe = id => { let q = screens[id]; if (!q) q = screens[id] = lienzo(480, 270); return q; };
    function refrescaPantallas(t) { if (t < sigPantalla || !global.Mini) return; sigPantalla = t + 70; const id = JUE[Math.floor(t / 70) % 4], def = global.Mini.JUEGOS[id]; if (!def) return; const cv = pantallaDe(id), q = cv.getContext("2d"); q.save(); q.scale(0.5, 0.5); caja(q, 0, 0, 960, 540, grad(q, 0, 0, 0, 540, def.c2 || "#111", "#000")); try { def.portada(q, t / 1000); } catch (e) {} if (t % 1200 < 800) letra(q, "INSERT COIN", 480, 488, 600, 40, "#E2FF3B", TIT); q.globalAlpha = 0.2; for (let y = 0; y < 540; y += 6) caja(q, 0, y, 960, 2, "#000"); q.restore(); }
    JUE.forEach((id, i) => { const x = GX[i]; pon("mq", x, 9.2, 3, (g, px, py, t) => { refrescaPantallas(t); const def = global.Mini && global.Mini.JUEGOS[id]; gabinete(g, px, py, t, def ? def.c : "#888", def ? def.n : "?", screens[id] || null, false); }, { s: [x - 1.45, 6, x + 1.45, 9.25] }); toca("mq", "ad-mq-" + id, (global.Mini && global.Mini.JUEGOS[id] ? global.Mini.JUEGOS[id].n : id), "Jugar", x, 9.9, 1.5, 0.8, () => { const t = T(); if (t) t.maquina(id); }); });
    pon("mq", 39.3, 9.2, 3, (g, px, py, t) => gabinete(g, px, py, t, "#52525b", "PATO RALLY 2", null, true), { s: [37.85, 6, 40.75, 9.25] });
    toca("mq", "ad-mq-roto", "PATO RALLY 2", "Ver", 39.3, 9.9, 1.4, 0.8, () => di("PATO RALLY 2", "🦆", [cual(["*Tiene un letrero: «FUERA DE SERVICIO». Abajo, con otra letra: «desde el 2009». Abajo, con otra: «ya ni modo».*", "*Le picas al botón. La pantalla dice «GAME OVER» sin haber empezado. Ya te pasó en la vida.*"])]));
    // la isla del centro: tres maquinitas de puro adorno y el tapete de baile
    const ISLA = [["TORTAS FURY", "#ef4444", 16.8], ["DUELO DE PATOS", "#22c55e", 21.6], ["BAILA O MUERE", "#e879f9", 26.4]];
    ISLA.forEach(([n, c, x]) => { const scr = lienzo(240, 135); let ult = 0; pon("mq", x, 17.2, 3, (g, px, py, t) => { if (t > ult) { ult = t + 120; const q = scr.getContext("2d"); caja(q, 0, 0, 240, 135, "#0a0a0a"); const k = t / 1000; if (n === "BAILA O MUERE") { ["←", "↓", "↑", "→"].forEach((a, i) => { const y = 135 - ((k * 90 + i * 40) % 160); letra(q, a, 40 + i * 54, y, 50, 40, ["#f472b6", "#22d3ee", "#a3e635", "#facc15"][i], TIT); }); } else if (n === "TORTAS FURY") { bola(q, 70 + Math.sin(k * 6) * 14, 80, 22, "#d97706", 14); bola(q, 170 - Math.sin(k * 6) * 14, 80, 22, "#d97706", 14); letra(q, "VS", 120, 40, 80, 30, "#fde047", TIT); } else { bola(q, 60 + (k * 60) % 140, 90, 14, "#fde047"); bola(q, 70 + (k * 60) % 140, 86, 5, "#f97316"); caja(q, 0, 108, 240, 27, "#14532d"); } letra(q, "NO ACEPTA FICHAS", 120, 18, 220, 16, "#fff", TXT, { peso: "800" }); } gabinete(g, px, py, t, c, n, scr, false); }, { s: [x - 1.45, 14.6, x + 1.45, 17.25] }); });
    pon("mq", 26.4, 17.6, 2, (g, px, py, t) => { const en = SP.modo === "mq" && Math.abs(jug.x - 26.4) < 1.4 && jug.y - base("mq") > 17.6 && jug.y - base("mq") < 20.4; red(g, px - 1.4 * M, py, 2.8 * M, 2.6 * M, 8, "#27272a"); ["←", "↓", "↑", "→"].forEach((a, i) => { const x = px - 1.05 * M + (i % 2) * 2.1 * M - (i % 2) * 0.1 * M, y = py + 0.35 * M + Math.floor(i / 2) * 1.2 * M, on = en && Math.floor(t / 180 + i) % 3 === 0; red(g, x - 0.4 * M + (i % 2 ? -0.3 * M : 0), y, 0.95 * M, 0.95 * M, 6, on ? ["#f472b6", "#22d3ee", "#a3e635", "#facc15"][i] : "#3f3f46"); letra(g, a, x + (i % 2 ? -0.3 * M : 0) + 0.075 * M, y + 0.47 * M, 0.8 * M, 26, on ? "#fff" : "#71717a", TIT); }); }, { orden: 17.5 });
    ISLA.forEach(([n, , x]) => toca("mq", "ad-mq-isla-" + x, n, "Jugar", x, 17.9, 1.4, 0.7, () => di(n, "🕹️", [cual(n === "BAILA O MUERE" ? ["*Te subes al tapete. Las flechas van más rápido que tus pies. Tus pies van más rápido que tu dignidad.*", "*La máquina dice «¡PERFECTO!» aunque no estás bailando. Le caes bien.*"] : n === "TORTAS FURY" ? ["*No acepta fichas. Acepta monedas de 1987. Nadie tiene.*", "*En la pantalla, dos tortas pelean. Gana la de jamón. Siempre gana la de jamón.*"] : ["*Un pato le gana a otro pato. No entiendes las reglas. Los patos tampoco.*", "*Dice «2 JUGADORES». Miras a tu alrededor. Estás solo. La máquina también.*"])])));
    // LA GARRA
    pon("mq", 4, 16.5, 3, (g, px, py, t) => { const x0 = px - 1.3 * M; sombra(g, px, py + 2, 1.5 * M, 10); red(g, x0, py - 1.1 * M, 2.6 * M, 1.1 * M, 6, "#db2777"); red(g, x0 + 0.2 * M, py - 0.75 * M, 0.6 * M, 0.36 * M, 3, "#0a0a0a"); bola(g, x0 + 0.5 * M, py - 0.57 * M, 3, t % 800 < 400 ? "#fb923c" : "#7c2d12");
      caja(g, x0, py - 3.3 * M, 2.6 * M, 2.2 * M, "rgba(165,243,252,.16)"); for (let k = 0; k < 12; k++) peluche(g, x0 + 0.3 * M + (k % 6) * 0.4 * M, py - 1.15 * M - Math.floor(k / 6) * 0.25 * M, ["#f472b6", "#38bdf8", "#facc15", "#a3e635"][k % 4], 0.6);
      const cx = px + Math.sin(t / 1700) * 0.8 * M, baja = Math.max(0, Math.sin(t / 900)) * 0.9 * M; caja(g, cx - 1, py - 3.2 * M, 2, 0.3 * M + baja, "#e5e7eb"); [-1, 1].forEach(s => { g.strokeStyle = "#e5e7eb"; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, py - 2.9 * M + baja); g.lineTo(cx + s * 12, py - 2.7 * M + baja); g.lineTo(cx + s * 7, py - 2.55 * M + baja); g.stroke(); });
      orilla(g, x0, py - 3.3 * M, 2.6 * M, 2.2 * M, 4, "#f9a8d4"); red(g, x0 - 4, py - 3.85 * M, 2.6 * M + 8, 0.55 * M, 6, "#9d174d"); letra(g, "LA GARRA", px, py - 3.58 * M, 2.3 * M, 22, "#fff", TIT, { brillo: "#f472b6", blur: 10 }); }, { s: [2.7, 15.4, 5.3, 16.55] });
    toca("mq", "ad-mq-garra", "LA GARRA", "Jugar a", 4, 17.2, 1.4, 0.8, () => { const t = T(); if (t) t.garra(); });
    // la mesa de hockey
    pon("mq", 36, 23.8, 4, (g, px, py, t) => { sombra(g, px, py + 2, 3 * M, 12); [-2.3, 2.3].forEach(s => caja(g, px + s * M - 5, py - 0.8 * M, 10, 0.8 * M, "#27272a")); red(g, px - 2.7 * M, py - 2.6 * M, 5.4 * M, 1.9 * M, 12, "#1d4ed8"); red(g, px - 2.55 * M, py - 2.48 * M, 5.1 * M, 1.66 * M, 10, "#f8fafc"); caja(g, px - 2, py - 2.48 * M, 4, 1.66 * M, "#ef4444"); g.strokeStyle = "#ef4444"; g.lineWidth = 3; g.beginPath(); g.ellipse(px, py - 1.65 * M, 0.45 * M, 0.3 * M, 0, 0, TAU); g.stroke(); [-1, 1].forEach(s => caja(g, px + s * 2.55 * M - (s > 0 ? 6 : 0), py - 1.95 * M, 6, 0.6 * M, "#111"));
      const k = (t / 700) % 2, u = k < 1 ? k : 2 - k, x = px - 2.2 * M + u * 4.4 * M, y = py - 1.65 * M + Math.sin(t / 300) * 0.45 * M; bola(g, x, y, 8, "#111827"); bola(g, px - 2.15 * M, py - 1.65 * M + Math.sin(t / 340) * 0.5 * M, 12, "#dc2626"); bola(g, px + 2.15 * M, py - 1.65 * M + Math.cos(t / 320) * 0.5 * M, 12, "#16a34a"); }, { s: [33.3, 21.4, 38.7, 23.9] });
    toca("mq", "ad-mq-hockey", "la reta de hockey", "Ver", 36, 24.6, 2.6, 0.8, () => di("Hockey de mesa", "🏒", [cual(["*Kevin y Brayan llevan 40 minutos empatados. Ninguno ha parpadeado.*", "Kevin: «El que pierda se queda sin cumpleaños.» Brayan: «Ya acordamos que no se apuesta eso.»", "*El disco sale volando y te pega en la espinilla. Kevin: «¡Eso cuenta!»*"])]));
    // el mostrador de fichas
    pon("mq", 7, 9.7, 7, (g, px, py, t) => { sombra(g, px, py + 3, 6.6 * M, 14); red(g, px - 6.4 * M, py - 1.5 * M, 12.8 * M, 0.62 * M, 6, "#312e81"); caja(g, px - 6.4 * M, py - 0.9 * M, 12.8 * M, 0.9 * M, "rgba(14,116,144,.55)"); for (let i = 0; i < 12; i++) peluche(g, px - 5.9 * M + i * 1.05 * M, py - 0.12 * M, ["#f472b6", "#38bdf8", "#facc15", "#a3e635"][i % 4], 0.55); orilla(g, px - 6.4 * M, py - 0.9 * M, 12.8 * M, 0.9 * M, 3, "#67e8f9");
      red(g, px + 3.6 * M, py - 2.35 * M, 1.3 * M, 0.9 * M, 6, "#facc15"); bola(g, px + 4.25 * M, py - 1.95 * M, 9, "#a16207"); letra(g, "$→🪙", px + 4.25 * M, py - 2.2 * M, 1.1 * M, 12, "#111", TXT, { peso: "800" });
      [px - 4 * M, px + 4 * M].forEach(x => caja(g, x, py - 4.8 * M, 2, 2.2 * M, "#71717a")); red(g, px - 4.6 * M, py - 3.6 * M, 9.2 * M, 0.85 * M, 8, "#030712"); letra(g, "FICHAS · PREMIOS", px, py - 3.17 * M, 8.6 * M, 30, "#fff", TIT, { brillo: "#22d3ee", blur: 14 }); }, { s: [0, 6, 13.5, 9.75] });
    toca("mq", "ad-mq-fichas", "el mostrador", "Cambiar fichas en", 7, 10.4, 5.8, 0.8, () => { const t = T(); if (t) t.fichas(); });
    toca("mq", "ad-mq-rec", "los récords", "Ver", 17.6, 6.9, 2.9, 0.9, () => { const t = T(); if (t) t.records(); });
    pon("mq", 22, 30, 24, (g, px, py, t) => { const L = px - 22 * M; [[0, 19.5], [24.5, 44]].forEach(([a, b]) => { caja(g, L + a * M, py - 0.7 * M, (b - a) * M, 0.7 * M, "#1e1b4b"); g.save(); g.shadowColor = "#22d3ee"; g.shadowBlur = 10; caja(g, L + a * M, py - 0.7 * M, (b - a) * M, 4, "#22d3ee"); g.restore(); }); letra(g, "SALIDA", px, py - 1.1 * M, 3 * M, 22, "#4ade80", TIT, { brillo: "#22c55e", blur: 12 }); }, { orden: 30.2, mini: false });
    toca("mq", "ad-mq-sal", "a Patas Zone", "Salir", 22, 29.3, 2.6, 0.9, () => salir("mq"));
    const fichas = N("fichas", "El Fichas", "mq", 7, 8.3, { ropa: "#22d3ee", pantalon: "#1e1b4b", peinado: "corto", accesorio: "lentes" }, ["¿Fichas?"], { deNoche: true }); if (fichas) fichas.alHablar = () => { const t = T(); if (t) t.fichas(); };
    N("kevin", "Kevin", "mq", 32.5, 23, { ropa: "#dc2626", pantalon: "#1f2937", peinado: "corto", accesorio: "gorra" }, () => [cual(["No me hables. Estoy en la final. Llevamos 40 minutos en la final.", "Si gano, Brayan me da su lugar en la fila del cine. Si pierdo, me muero."])], { deNoche: true });
    N("brayan", "Brayan", "mq", 39.5, 23, { ropa: "#16a34a", pantalon: "#1f2937", peinado: "rizado", accesorio: "ninguno" }, () => [cual(["Kevin hace trampa. No sé cómo, pero hace.", "Mi mamá viene por mí a las ocho. Son las ocho desde hace una hora."])], { deNoche: true });
    ruta("mq", [[9, 13], [12, 20.5], [22, 23.5], [30, 20.5], [33, 12.4], [20, 12.2]], 1, 3, false, FRASES.mq);

    /* ================= CINÉPOLVO ================= */
    const publico = []; { const z = azarDe(404); FILAS.forEach((y, r) => MITADES.forEach(([a, b], m) => { const n = Math.floor((b - a) / 0.95); for (let k = 0; k < n; k++) if (z() < 0.2) publico.push({ r, m, k, ap: api.avatarAl ? api.avatarAl(5000 + r * 97 + m * 31 + k) : null }); })); }
    FILAS.forEach((y, r) => MITADES.forEach(([a, b], m) => { const n = Math.floor((b - a) / 0.95);
      pon("ci", (a + b) / 2, y + 0.35, (b - a) / 2 + 1, (g, px, py) => { const x0 = px - (b - a) / 2 * M; publico.filter(q => q.r === r && q.m === m && q.ap).forEach(q => { api.avatar(g, q.ap, { x: x0 + (q.k + 0.5) * 0.95 * M, y: py - 0.3 * M, dir: "up", sentado: true, esc: 0.95 }); });
        for (let k = 0; k < n; k++) { const x = x0 + k * 0.95 * M; red(g, x + 3, py - 1.2 * M, 0.95 * M - 6, 0.82 * M, 10, "#9f1239"); caja(g, x + 6, py - 1.12 * M, 0.95 * M - 12, 4, "rgba(255,255,255,.18)"); caja(g, x, py - 0.62 * M, 5, 0.6 * M, "#18181b"); bola(g, x + 2.5, py - 0.66 * M, 4, "#3f3f46"); } caja(g, x0 + n * 0.95 * M - 2, py - 0.62 * M, 5, 0.6 * M, "#18181b"); }, { s: [a, y - 0.15, a + n * 0.95, y + 0.4] });
      toca("ci", `ad-ci-f${r}${m}`, `la fila ${"ABCDEF"[r]}`, "Sentarte en", (a + b) / 2, y + 0.95, (b - a) / 2, 0.5, () => { const t = T(); if (t) t.butaca(); }); }));
    // el muro entre la sala y el vestíbulo (se ve desde el vestíbulo)
    const CARTELES = [[4.6, 0], [10.4, 1], [16.2, 2]];
    pon("ci", 28, 28.6, 30, (g, px, py, t) => { const L = px - 28 * M, top = py - 3.6 * M, enSala = SP.modo === "ci" && jug.y - base("ci") < 28.4; g.save(); if (enSala) g.globalAlpha *= 0.3;
      [[0, 25], [31, 56]].forEach(([a, b]) => { caja(g, L + a * M, top, (b - a) * M, 3.6 * M, "#3a1218"); for (let x = a; x < b; x += 1.5) caja(g, L + x * M, top + 0.4 * M, 3, 3.2 * M, "rgba(0,0,0,.25)"); caja(g, L + a * M, top, (b - a) * M, 0.35 * M, "#facc15"); caja(g, L + a * M, py - 0.2 * M, (b - a) * M, 0.2 * M, "#1c0609"); });
      caja(g, L + 25 * M, top, 6 * M, 0.95 * M, "#1c0609"); red(g, L + 25.6 * M, top + 0.12 * M, 4.8 * M, 0.7 * M, 6, "#000"); letra(g, "SALA 1", px, top + 0.47 * M, 4.4 * M, 30, "#fde047", TIT, { brillo: "#f59e0b", blur: 14 });
      const tt = T(), P = global.Tiendas ? global.Tiendas.PELIS : []; CARTELES.forEach(([x, i]) => { const cx = L + x * M, p = P[i]; red(g, cx - 1.1 * M, top + 0.55 * M, 2.2 * M, 2.85 * M, 4, "#111"); if (p && tt && tt.cartel) g.drawImage(una("cartel-" + p.id, 400, 556, q => tt.cartel(q, p)), cx - 0.98 * M, top + 0.66 * M, 1.96 * M, 2.62 * M); for (let k = 0; k < 14; k++) { const on = Math.floor(t / 220 + k) % 3 !== 0; bola(g, cx - 1.05 * M + (k % 7) * 0.35 * M, top + (k < 7 ? 0.55 : 3.4) * M, 3.4, on ? "#fde68a" : "#78350f"); } });
      red(g, L + 22 * M - 1.1 * M, top + 0.55 * M, 2.2 * M, 2.85 * M, 4, "#0f172a"); letra(g, "PRÓXIMAMENTE", L + 22 * M, top + 1.3 * M, 2 * M, 16, "#fde047", TIT); letra(g, "LA GORDA 3", L + 22 * M, top + 1.9 * M, 2 * M, 22, "#f97316", TIT); letra(g, "(si nos alcanza)", L + 22 * M, top + 2.5 * M, 2 * M, 13, "#e2e8f0", TXT, { peso: "700" });
      red(g, L + 33 * M, top + 0.7 * M, 2.4 * M, 2.9 * M, 4, "#57534e"); bola(g, L + 34.9 * M, top + 2.2 * M, 4, "#facc15"); red(g, L + 33.4 * M, top + 0.95 * M, 1.6 * M, 0.5 * M, 4, "#fff"); letra(g, "BAÑOS", L + 34.2 * M, top + 1.2 * M, 1.5 * M, 15, "#111", TIT);
      red(g, L + 39 * M, top + 0.6 * M, 14 * M, 1.4 * M, 8, "#111827"); letra(g, "PALOMITAS $35 · REFRESCO $25 · NACHOS $40", L + 46 * M, top + 1.3 * M, 13.2 * M, 22, "#fde68a", TIT, { brillo: "#f59e0b", blur: 8 });
      const h = api.hora ? api.hora() : 12; bola(g, L + 37 * M, top + 1.6 * M, 0.6 * M, "#f8fafc"); g.strokeStyle = "#111"; g.lineWidth = 3; [[(h % 12) / 12, 0.32], [(h % 1), 0.48]].forEach(([k, r]) => { const an = k * TAU - Math.PI / 2; g.beginPath(); g.moveTo(L + 37 * M, top + 1.6 * M); g.lineTo(L + 37 * M + Math.cos(an) * r * M, top + 1.6 * M + Math.sin(an) * r * M); g.stroke(); });
      g.restore(); }, { orden: 28.6, mini: false });
    solido("ci", 0, 26, 25, 28.6); solido("ci", 31, 26, 56, 28.6);
    CARTELES.forEach(([x, i]) => toca("ci", "ad-ci-cartel" + i, "el cartel", "Ver", x, 29.4, 1.2, 0.8, () => { const p = global.Tiendas && global.Tiendas.PELIS[i]; if (p) di(p.t, "🎬", [`«${p.t}» · ${p.s}. Dura ${p.min}.`, ["*La función es en la Sala 1. Los boletos, en la taquilla.*", "*Alguien le dibujó bigote al protagonista. Le queda.*", "*Abajo dice «basada en hechos reales». No dice cuáles.*"][i]]); }));
    toca("ci", "ad-ci-banos", "la puerta del baño", "Tocar", 34.2, 29.4, 1.3, 0.8, () => di("Baños", "🚻", [cual(["*Tocas.* «¡OCUPADO!» *La voz suena como de 2019.*", "*Tocas.* «¡Un ratito!» *Lleva diciendo eso desde que abrió el cine.*", "*Hay un letrero: «Favor de no tirar palomitas al escusado». Alguien escribió abajo: «¿por qué no?».*"])]));
    // la taquilla
    pon("ci", 7, 34.7, 6, (g, px, py, t) => { const x0 = px - 5 * M; sombra(g, px, py + 3, 5.4 * M, 14); red(g, x0, py - 4.3 * M, 10 * M, 1.45 * M, 6, "#7f1d1d"); caja(g, x0, py - 4.3 * M, 10 * M, 6, "#facc15"); caja(g, x0, py - 2.9 * M, 10 * M, 0.62 * M, "#facc15"); letra(g, "TAQUILLA", px, py - 2.59 * M, 6 * M, 30, "#7f1d1d", TIT);
      caja(g, x0 + 0.6 * M, py - 2.28 * M, 8.8 * M, 1.2 * M, "rgba(186,230,253,.3)"); orilla(g, x0 + 0.6 * M, py - 2.28 * M, 8.8 * M, 1.2 * M, 4, "#e5e7eb"); bola(g, px, py - 1.5 * M, 0.25 * M, "rgba(255,255,255,.4)"); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 2; g.beginPath(); g.arc(px, py - 1.5 * M, 0.25 * M, 0, TAU); g.stroke();
      caja(g, x0, py - 1.08 * M, 10 * M, 1.08 * M, "#991b1b"); red(g, x0 + 0.6 * M, py - 0.95 * M, 3.6 * M, 0.8 * M, 4, "#fef3c7"); letra(g, "BOLETO $60", x0 + 2.4 * M, py - 0.55 * M, 3.3 * M, 22, "#7f1d1d", TIT); red(g, x0 + 5.8 * M, py - 0.95 * M, 3.6 * M, 0.8 * M, 4, "#111"); letra(g, "SALA 1 · HOY", x0 + 7.6 * M, py - 0.55 * M, 3.3 * M, 18, t % 1400 < 900 ? "#4ade80" : "#166534", TXT, { peso: "800" }); }, { s: [2, 30.6, 12, 34.8] });
    toca("ci", "ad-ci-taq", "la taquilla", "Comprar boletos en", 7, 35.5, 4.6, 0.8, () => { const t = T(); if (t) t.taquilla(); });
    // la dulcería
    pon("ci", 46, 34.7, 9, (g, px, py, t) => { const x0 = px - 8 * M; sombra(g, px, py + 3, 8.4 * M, 14); red(g, x0, py - 1.6 * M, 16 * M, 0.72 * M, 6, "#fef3c7"); caja(g, x0, py - 0.9 * M, 16 * M, 0.9 * M, "#b91c1c"); for (let k = 0; k < 16; k++) caja(g, x0 + k * M, py - 0.9 * M, 0.5 * M, 0.9 * M, "rgba(255,255,255,.12)"); letra(g, "DULCERÍA", px, py - 0.45 * M, 6 * M, 28, "#fde68a", TIT);
      const mx = x0 + 2.2 * M; red(g, mx - 1.1 * M, py - 3.9 * M, 2.2 * M, 2.4 * M, 6, "#dc2626"); caja(g, mx - 0.95 * M, py - 3.45 * M, 1.9 * M, 1.7 * M, "rgba(254,249,195,.55)"); for (let k = 0; k < 26; k++) bola(g, mx - 0.85 * M + (k * 37 % 68), py - 1.85 * M - (k * 13 % 22), 5, "#fffbeb"); for (let k = 0; k < 5; k++) { const f = ((t / 600) + k * 0.2) % 1; bola(g, mx - 0.5 * M + k * 0.25 * M + Math.sin(k * 7 + t / 200) * 6, py - 2.2 * M - f * 0.9 * M, 4, "#fffbeb"); } letra(g, "POPCORN", mx, py - 3.67 * M, 2 * M, 16, "#fde047", TIT);
      const sx = x0 + 11.6 * M; red(g, sx - 1 * M, py - 3.1 * M, 2 * M, 1.6 * M, 6, "#1f2937"); ["#ef4444", "#f97316", "#22c55e", "#111827"].forEach((c, i) => { caja(g, sx - 0.8 * M + i * 0.45 * M, py - 2.9 * M, 0.35 * M, 0.5 * M, c); caja(g, sx - 0.68 * M + i * 0.45 * M, py - 2.3 * M, 4, 0.3 * M, "#9ca3af"); });
      const nx = x0 + 14.4 * M; red(g, nx - 0.8 * M, py - 2.45 * M, 1.6 * M, 0.9 * M, 6, "#f59e0b"); caja(g, nx - 0.65 * M, py - 2.3 * M, 1.3 * M, 0.5 * M, "rgba(255,255,255,.35)"); letra(g, "NACHOS", nx, py - 2.62 * M, 1.5 * M, 13, "#fff", TIT);
      red(g, x0 + 8.8 * M, py - 2.25 * M, 1 * M, 0.7 * M, 4, "#111827"); }, { s: [38, 30.6, 54, 34.8] });
    toca("ci", "ad-ci-dul", "la dulcería", "Comprar en", 46, 35.5, 7.6, 0.8, () => { const t = T(); if (t) t.dulceria(); });
    // el JP de cartón
    pon("ci", 20, 41.4, 3, (g, px, py, t) => { sombra(g, px, py + 2, 1.4 * M, 10); caja(g, px - 3, py - 1.2 * M, 6, 1.2 * M, "#78716c"); g.save(); g.translate(px, py); g.rotate(Math.sin(t / 2200) * 0.015); red(g, -1.35 * M, -4.6 * M, 2.7 * M, 3.8 * M, 8, "#fff"); red(g, -1.25 * M, -4.5 * M, 2.5 * M, 3.6 * M, 6, grad(g, 0, -4.5 * M, 0, -0.9 * M, "#082f49", "#0e7490")); const ap = api.apDe ? api.apDe("npc-jp-barbero") : null; if (ap) api.avatar(g, ap, { x: 0, y: -1.35 * M, dir: "down", esc: 1.55 }); red(g, -1.35 * M, -1.5 * M, 2.7 * M, 0.62 * M, 4, "#facc15"); letra(g, "CON TODO RESPETO", 0, -1.19 * M, 2.5 * M, 16, "#082f49", TIT); letra(g, "YA EN CINES", 0, -4.25 * M, 2.4 * M, 15, "#fde68a", TIT); g.restore(); }, { s: [19.2, 41, 20.8, 41.5] });
    toca("ci", "ad-ci-jp", "el JP de cartón", "Tomarte una foto con", 20, 42.2, 1.6, 0.8, () => { S.flash = ya(); api.son && api.son("foto"); setTimeout(() => di("La foto", "📸", [["*¡Foto!* El JP de cartón sale mejor que tú. Tiene mejor ángulo.", "*¡Foto!* Abajo del cartón alguien escribió: «con todo respeto, ya lo vi tres veces».", "*¡Foto!* Juras que el cartón te guiñó el ojo.", "*¡Foto!* La subes. JP le da like en dos segundos. Luego quita el like. Luego lo vuelve a poner."][S.foto++ % 4]]), 420); });
    // las vallas de terciopelo de la fila
    [[22.6, 29.4, 22.6, 33.2], [33.4, 29.4, 33.4, 33.2]].forEach(([x, y0, , y1]) => { pon("ci", x, y1, 2, (g, px, py) => { const top = (y0 - y1) * M; [0, top].forEach(dy => { caja(g, px - 3, py + dy - 1 * M, 6, 1 * M, "#d4a017"); bola(g, px, py + dy - 1 * M, 6, "#facc15"); bola(g, px, py + dy, 10, "#a16207", 4); }); g.strokeStyle = "#9f1239"; g.lineWidth = 6; g.beginPath(); g.moveTo(px, py + top - 0.9 * M); g.quadraticCurveTo(px + 10, py + top / 2 - 0.4 * M, px, py - 0.9 * M); g.stroke(); }, { s: [x - 0.2, y0, x + 0.2, y1] }); });
    // bancas, plantas y el frente
    [[38, 44.6], [14, 46]].forEach(([x, y]) => pon("ci", x, y, 3, (g, px, py) => { sombra(g, px, py + 2, 2 * M, 8); red(g, px - 1.9 * M, py - 0.95 * M, 3.8 * M, 0.5 * M, 6, "#7f1d1d"); red(g, px - 1.9 * M, py - 0.5 * M, 3.8 * M, 0.42 * M, 6, "#991b1b"); [-1.6, 1.6].forEach(s => caja(g, px + s * M - 3, py - 0.1 * M, 6, 0.3 * M, "#27272a")); }, { s: [x - 1.9, y - 0.4, x + 1.9, y + 0.1] }));
    [[1.4, 30.4], [54.6, 30.4], [1.4, 48.4], [54.6, 48.4]].forEach(([x, y]) => planta("ci", x, y, 1.1));
    pon("ci", 28, 50, 30, (g, px, py) => { const L = px - 28 * M; [[0, 25], [31, 56]].forEach(([a, b]) => { caja(g, L + a * M, py - 0.7 * M, (b - a) * M, 0.7 * M, "#3a1218"); caja(g, L + a * M, py - 0.7 * M, (b - a) * M, 5, "#facc15"); }); caja(g, L + 25.2 * M, py - 0.12 * M, 5.6 * M, 0.12 * M, "rgba(186,230,253,.6)"); }, { orden: 50.2, mini: false });
    toca("ci", "ad-ci-sal", "a Patas Zone", "Salir", 28, 49.3, 2.6, 0.9, () => salir("ci"));
    // la gente del cine
    const marisol = N("marisol", "Marisol", "ci", 7, 34, { ropa: "#991b1b", pantalon: "#111827", peinado: "cola", accesorio: "ninguno" }, ["¿Para qué función?"], { deNoche: true }); if (marisol) marisol.alHablar = () => { const t = T(); if (t) t.taquilla(); };
    const palom = N("palomitas", "El Palomitas", "ci", 45.4, 33.3, { ropa: "#fde68a", pantalon: "#7f1d1d", peinado: "corto", accesorio: "gorra" }, ["¿Palomitas?"], { deNoche: true }); if (palom) palom.alHablar = () => { const t = T(); if (t) t.dulceria(); };
    N("tacho", "Don Tacho", "ci", 23.6, 30.2, { ropa: "#7f1d1d", pantalon: "#111827", peinado: "corto", accesorio: "lentes", pelo: "#9ca3af" }, () => { const t = T(), b = t && t.tieneBoleto && t.tieneBoleto(); return b ? [cual(["Pásele, joven. Sala 1. Siéntese donde quiera, menos en la fila F: ahí se sienta mi compadre.", "Boleto, boleto… *Lo rompe a la mitad con mucha ceremonia.* Que la disfrute."])] : [cual(["Boleto, joven. Sin boleto no hay película. Con boleto, a veces.", "La taquilla está ahí a la izquierda. Marisol no muerde. A veces."])]; }, { deNoche: true });
    ruta("ci", [[14, 38], [28, 39.4], [42, 38], [45, 45.6], [28, 46.4], [12, 45.6]], 1, 3, false, FRASES.ci);

    /* ================= LAS PUERTAS ================= */
    function salir(z) {
      const t = T(); if (z === "su" && t && t.canasta && t.canasta().length) { const n = t.alarma(); S.alarma = ya(); return setTimeout(() => di("Don Chema", "🚨", ["*¡PIIII! ¡PIIII! ¡PIIII!*", "Joven. Joven. Eso no está pagado.", `*Regresas ${n === 1 ? "la prenda" : `las ${n} prendas`} a su lugar, con mucha dignidad.*`, "No pasa nada. A todos nos pasa. A mí me pasó ayer. Lo que se lleve, se paga en la caja."]), 350); }
      if (t && t.en && t.en("salir", CUARTOS[z].tk)) return; api.ir("pkO" + z);
    }

    /* ================= CADA CUADRO ================= */
    function paso(t) {
      const z = SP.modo, R = CUARTOS[z]; if (z !== S.antes) { S.antes = z; S.llego = R ? { z, t: t + 650 } : null; } if (!R) return;
      if (S.llego && t > S.llego.t) { const q = S.llego; S.llego = null; const tt = T(); if (tt && tt.entro && q.z === z) tt.entro(R.tk); }
      if (z === "ci") { const v = jug.y - base("ci"), tt = T(); if (v < 28.5 && v > 25.4 && jug.x > 24.8 && jug.x < 31.2 && !(tt && tt.tieneBoleto && tt.tieneBoleto())) { jug.y = base("ci") + 29.2; if (api.para) api.para(); if (t > S.sigB) { S.sigB = t + 2600; di("Don Tacho", "🎟️", [cual(["Boleto, joven. Sin boleto no hay película.", "Uy, no. ¿Y su boleto? La taquilla está a la izquierda.", "Con todo respeto, como dice el de la película: boleto."])]); } } }
    }
    function dibuja(dyn, g, t) {
      const z = SP.modo; if (!CUARTOS[z]) return; const tt = T(); let txt = "";
      if (z === "su" && tt && tt.canasta) { const n = tt.canasta().length; if (n) txt = `🛍️ ${n}`; } else if (z === "mq" && tt && tt.nFichas) txt = `🪙 ${tt.nFichas()}`; else if (z === "ci" && tt && tt.tieneBoleto && tt.tieneBoleto()) txt = "🎟️ Sala 1";
      if (txt) dyn.push({ k: 1e8, h: 205, fn: () => { const px = jug.x * M, py = jug.y * M - 2.25 * M; g.save(); g.font = `800 15px ${TXT}`; const w = g.measureText(txt).width + 18; red(g, px - w / 2, py - 12, w, 24, 12, "rgba(0,18,11,.85)"); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, px, py + 1); g.restore(); } });
      const f = (t - S.flash) / 700; if (f >= 0 && f < 1) dyn.push({ k: 1e9, h: 1e9, fn: () => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(255,255,255,${(1 - f) ** 2})`; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); } });
    }
    function piso(g, z, a, b, c, d, tapiza) {
      const R = CUARTOS[z], b0 = base(z); caja(g, a * M, b * M, (c - a) * M, (d - b) * M, "#0b0a0e"); tapiza(Math.max(0, a), Math.min(R.w - 0.001, c), Math.max(R.p, b - b0), Math.min(R.h, d - b0));
      [[-0.7, 0], [R.w, R.w + 0.7]].forEach(([p, q]) => { caja(g, p * M, b0 * M, (q - p) * M, (R.h + 0.2) * M, LADO[z]); caja(g, (p < 0 ? q - 0.1 : p) * M, b0 * M, 0.1 * M, R.h * M, "rgba(255,255,255,.16)"); });
      if (z === "ci") [10.5, 15, 19.5, 24, 33, 40, 46].forEach(y => [0.25, R.w - 0.25].forEach(x => halo(g, x * M, (b0 + y) * M, 1.6 * M, y < 26 ? "255,170,90" : "255,215,150", 0.5)));
    }

    const suelos = {}; Object.keys(CUARTOS).forEach(z => { suelos[z] = { pinta: PISOS[z], h: CUARTOS[z].h, p: CUARTOS[z].p }; });
    const PUNTOS = { probador0: ["su", cabinaX(0), 14.5], probador1: ["su", cabinaX(1), 14.5], probador2: ["su", cabinaX(2), 14.5], caja: ["su", 9.6, 26.6], fichas: ["mq", 9, 10.8], taquilla: ["ci", 9.4, 36], sala: ["ci", 28, 24.4] };
    return { CUARTOS, PUERTA, SALIDA, suelos, piso, paso, dibuja, es: z => !!CUARTOS[z], ancho: z => (CUARTOS[z] ? CUARTOS[z].w : 0), fondo: z => (CUARTOS[z] ? [0, CUARTOS[z].h + 0.4] : null),
      punto: n => { const q = PUNTOS[n]; return q ? [q[1], base(q[0]) + q[2]] : null; }, cortina: (i, ms) => { S.cortina[i] = ya() + ms; }, nombre: (z, v) => (z === "ci" ? (v < 26.5 ? "CINÉPOLVO · Sala 1" : "CINÉPOLVO") : CUARTOS[z] ? CUARTOS[z].n : null) };
  }
  global.Adentro = { CUARTOS, PUERTA, SALIDA, ZONA_DE, crear };
})(typeof window !== "undefined" ? window : globalThis);
