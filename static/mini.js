/* 🕹️ MINIJUEGOS: el motor (una sola ventana) y los juegos. Los usan las MAQUINITAS (tiendas.js), las chambas (chamba.js) y las retas con tus compas (compas.js).
     Va ANTES de mapa.js.
     ►► Para agregar un juego: copia uno de JUEGOS. `nace(K)` regresa { puntos, fin, pasa(dt, t), pinta(g, t), tecla(k), clic(x, y) }. El lienzo mide 960 × 540. */
(function (global) {
  "use strict";
  const W = 960, H = 540, TAU = Math.PI * 2, GORDA = 'ArchivoP3,"Arial Black",Impact,sans-serif', FLACA = 'BarlowP3,"Arial Narrow",sans-serif';
  const LIMA = "#E2FF3B", TINTA = "#00120B", VERDE = "#19E584", ROJO = "#ff3b5f", LIN = "#16120f";
  const az = (a, b) => a + Math.random() * (b - a), cual = l => l[Math.floor(Math.random() * l.length)], acot = (v, a, b) => Math.max(a, Math.min(b, v));
  const bola = (g, x, y, r, c, ry = r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, r), Math.max(0, ry), 0, 0, TAU); g.fill(); }, caja = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const red = (g, x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, Math.max(0, w), h, r); if (c) { g.fillStyle = c; g.fill(); } }, linea = (g, c = LIN, w = 3) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  const grad = (g, y0, y1, ...c) => { const q = g.createLinearGradient(0, y0, 0, y1); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; };
  function letra(g, t, x, y, tam, c = "#fff", o = {}) {
    g.save(); g.translate(x, y); if (o.giro) g.rotate(o.giro); if (o.chueca) g.transform(1, 0, -0.14, 1, 0, 0); g.font = `${o.peso || (o.flaca ? 800 : 400)} ${tam}px ${o.flaca ? FLACA : GORDA}`; g.textAlign = o.al || "center"; g.textBaseline = "middle";
    if (o.max) { const w = g.measureText(t).width; if (w > o.max) g.scale(o.max / w, o.max / w); } if (o.borde) { g.strokeStyle = o.borde; g.lineWidth = o.gr || 7; g.lineJoin = "round"; g.strokeText(t, 0, 0); } g.fillStyle = c; g.fillText(t, 0, 0); g.restore();
  }
  const papel = (g, x, y, w, h, c, giro = 0) => { g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(giro); g.fillStyle = c; g.beginPath(); g.moveTo(-w / 2 + 8, -h / 2); g.lineTo(w / 2, -h / 2 + 4); g.lineTo(w / 2 - 10, h / 2); g.lineTo(-w / 2, h / 2 - 5); g.closePath(); g.fill(); g.restore(); };

  /* ================= LOS DIBUJOS QUE SE REPITEN ================= */
  function ojo(g, x, y, r, mira = 0, oro = false) {                // el Centinela, en chiquito
    const t = performance.now() / 120; g.save(); g.translate(x, y);
    [-1, 1].forEach(s => { g.fillStyle = oro ? "#b45309" : "#7f1d1d"; g.beginPath(); g.moveTo(s * r * 0.8, 0); g.quadraticCurveTo(s * r * 1.7, -r * (0.8 + Math.sin(t) * 0.2), s * r * 1.9, r * 0.1); g.quadraticCurveTo(s * r * 1.4, r * 0.2, s * r * 0.7, r * 0.4); g.fill(); linea(g, LIN, 2.5); });
    bola(g, 0, 0, r, oro ? "#fde047" : "#fecaca"); linea(g, LIN, 3); g.strokeStyle = oro ? "#ca8a04" : "#dc2626"; g.lineWidth = 2;
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + 0.4; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95); g.quadraticCurveTo(Math.cos(a + 0.3) * r * 0.8, Math.sin(a + 0.3) * r * 0.8, Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62); g.stroke(); }
    bola(g, mira * r * 0.25, 0, r * 0.52, oro ? "#a16207" : "#991b1b"); bola(g, mira * r * 0.35, 0, r * 0.28, "#0a0a0a"); bola(g, mira * r * 0.35 - r * 0.12, -r * 0.14, r * 0.1, "#fff"); g.restore();
  }
  function torta(g, x, y, r, oro = false) {
    g.save(); g.translate(x, y); red(g, -r, r * 0.05, r * 2, r * 0.6, r * 0.28, oro ? "#eab308" : "#c98743"); linea(g, LIN, 2.5); caja(g, -r * 0.95, -r * 0.08, r * 1.9, r * 0.2, "#4ade80"); caja(g, -r * 0.9, r * 0.06, r * 1.8, r * 0.14, "#f472b6");
    g.fillStyle = oro ? "#fde047" : "#e0a35c"; g.beginPath(); g.moveTo(-r, -r * 0.05); g.quadraticCurveTo(-r, -r * 0.85, 0, -r * 0.85); g.quadraticCurveTo(r, -r * 0.85, r, -r * 0.05); g.closePath(); g.fill(); linea(g, LIN, 2.5);
    g.fillStyle = "rgba(255,255,255,.5)"; [[-0.4, -0.5], [0.1, -0.62], [0.45, -0.35]].forEach(([a, b]) => { g.beginPath(); g.ellipse(a * r, b * r, r * 0.1, r * 0.05, 0.4, 0, TAU); g.fill(); }); g.restore();
  }
  function paquete(g, x, y, r, c, t, tipo) {
    const b = Math.sin(t * 6 + x) * 2; g.save(); g.translate(x, y + b); red(g, -r, -r * 0.8, r * 2, r * 1.6, 4, c); linea(g, LIN, 3); caja(g, -r * 0.18, -r * 0.8, r * 0.36, r * 1.6, "rgba(255,245,210,.75)"); caja(g, -r * 0.18, -r * 0.8, 2, r * 1.6, "rgba(0,0,0,.2)");
    [-1, 1].forEach(s => { bola(g, s * r * 0.45, -r * 0.1, r * 0.26, "#fff"); linea(g, LIN, 2); bola(g, s * r * 0.45 + Math.sin(t * 2) * 2, -r * 0.05, r * 0.12, "#111"); g.strokeStyle = LIN; g.lineWidth = 3; g.beginPath(); g.moveTo(s * r * 0.2, -r * 0.48); g.lineTo(s * r * 0.72, -r * 0.6 + (tipo ? 5 : 0)); g.stroke(); const p = Math.sin(t * 8 + s) * 4; g.beginPath(); g.moveTo(s * r * 0.5, r * 0.8); g.lineTo(s * (r * 0.6 + p), r * 1.15); g.stroke(); }); g.restore();
  }
  const flecha = (g, x, y, r, dir, c, borde) => { g.save(); g.translate(x, y); g.rotate([Math.PI, Math.PI / 2, -Math.PI / 2, 0][dir]); g.beginPath(); g.moveTo(r, 0); g.lineTo(0, -r); g.lineTo(0, -r * 0.42); g.lineTo(-r, -r * 0.42); g.lineTo(-r, r * 0.42); g.lineTo(0, r * 0.42); g.lineTo(0, r); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } g.lineJoin = "round"; linea(g, borde || LIN, 4); g.restore(); };
  function vaso(g, x, y, e, capas, popote) {
    g.save(); g.translate(x, y); g.scale(e, e); const forma = () => { g.beginPath(); g.moveTo(-34, -46); g.lineTo(34, -46); g.lineTo(25, 40); g.lineTo(-25, 40); g.closePath(); }; forma(); g.save(); g.fillStyle = "rgba(255,255,255,.55)"; g.fill(); g.clip();
    const n = Math.max(3, capas.length); capas.forEach((c, i) => { const h = 78 / n; caja(g, -40, 40 - (i + 1) * h, 80, h + 1, c); caja(g, -40, 40 - (i + 1) * h, 80, 3, "rgba(255,255,255,.35)"); }); caja(g, -26, -46, 8, 90, "rgba(255,255,255,.4)"); g.restore(); forma(); linea(g, LIN, 4);
    if (popote) { g.strokeStyle = "#ef4444"; g.lineWidth = 6; g.beginPath(); g.moveTo(6, -30); g.lineTo(18, -78); g.stroke(); } g.restore();
  }

  /* ================= LOS JUEGOS ================= */
  const IZQ = k => k === "arrowleft" || k === "a", DER = k => k === "arrowright" || k === "d", ARR = k => k === "arrowup" || k === "w", ABA = k => k === "arrowdown" || k === "s", SI = k => k === "e" || k === " " || k === "enter";
  const JUEGOS = {
    paquetes: { n: "PAQUETES DEL ESPACIO", c: "#22d3ee", c2: "#0b1a3a", seg: 80, ayuda: "← → o el mouse para moverte. Disparas solo. Tienes 3 vidas.", rec: [["VALERIA", 3200], ["ERICK G.", 2400], ["RICHIE", 1700], ["HORMIGA", 900], ["DON CARLOS", 120]],
      portada(g, t) { for (let k = 0; k < 5; k++) paquete(g, 170 + k * 155, 190 + Math.sin(t * 2 + k) * 22, 42, ["#c98a4b", "#b45309", "#d97706"][k % 3], t, k % 2); },
      nace(K) {
        const j = { puntos: 0, vidas: 3, fin: false }, E = Array.from({ length: 90 }, () => [az(0, W), az(0, H), az(0.4, 2.4)]); let x = W / 2, tiros = [], malos = [], caen = [], ola = 0, dir = 1, sig = 0, inv = 0, ovni = null, sigO = 9, carga = 0, poder = 0;
        const nueva = () => { ola++; malos = []; const f = Math.min(5, 2 + ola); for (let a = 0; a < f; a++) for (let b = 0; b < 8; b++) malos.push({ x: 160 + b * 82, y: 90 + a * 52 - 220, yf: 90 + a * 52, tipo: a === 0 ? 2 : a < 3 ? 1 : 0 }); dir = 1; K.texto(W / 2, 250, "OLA " + ola, LIMA, 60); K.son("sube"); }; nueva();
        const peganme = () => { j.vidas--; inv = 1.6; K.sacude(14); K.chispas(x, 480, ROJO, 24); K.tono(110, 0.25, 0.8); };
        const atina = q => {
          if (ovni && Math.abs(q.x - ovni.x) < 40 && Math.abs(q.y - 46) < 24) { q.y = -99; j.puntos += 150; K.chispas(ovni.x, 46, "#f472b6", 26); K.texto(ovni.x, 70, "+150", "#f472b6", 34); poder = 5; ovni = null; K.son("ficha"); return; }
          const i = malos.findIndex(m => Math.abs(m.x - q.x) < 27 && Math.abs(m.y - q.y) < 22); if (i < 0) return; const b = malos.splice(i, 1)[0]; q.y = -99; j.puntos += [10, 20, 30][b.tipo]; K.chispas(b.x, b.y, ["#c98a4b", "#f59e0b", "#fb7185"][b.tipo], 12); K.tono(220 + Math.random() * 90, 0.05, 0.4);
        };
        j.pasa = dt => {
          if (K.usaRaton) x += acot(K.raton.x - x, -900 * dt, 900 * dt); let m = 0; K.teclas.forEach(k => { if (IZQ(k)) m--; if (DER(k)) m++; }); if (m) { K.usaRaton = false; x += m * 520 * dt; } x = acot(x, 40, W - 40); E.forEach(q => { q[1] += q[2] * 50 * dt; if (q[1] > H) { q[1] = 0; q[0] = az(0, W); } });
          carga -= dt; poder -= dt; if (carga <= 0) { const p = poder > 0; carga = p ? 0.16 : 0.34; tiros.push({ x: x - (p ? 12 : 0), y: 455 }); if (p) tiros.push({ x: x + 12, y: 455 }); K.tono(880, 0.03, 0.2); }
          const vel = (34 + ola * 10) * (1 + (1 - malos.length / 40) * 1.3); let borde = false; malos.forEach(q => { q.y += (q.yf - q.y) * Math.min(1, dt * 5); q.x += dir * vel * dt; if (q.x < 40 || q.x > W - 40) borde = true; }); if (borde) { dir *= -1; malos.forEach(q => { q.yf += 18; q.x += dir * 4; }); }
          if (malos.some(q => q.y > 430)) j.vidas = 0; sig -= dt; if (sig <= 0 && malos.length) { sig = az(0.4, 1.3) / (1 + ola * 0.16); const q = cual(malos); caen.push({ x: q.x, y: q.y + 20, v: 190 + ola * 14 }); }
          sigO -= dt; if (sigO <= 0 && !ovni) { sigO = az(11, 18); ovni = { x: -60 }; } if (ovni) { ovni.x += 170 * dt; if (ovni.x > W + 60) ovni = null; }
          tiros.forEach(q => { q.y -= 640 * dt; atina(q); }); tiros = tiros.filter(q => q.y > -20); inv -= dt; caen.forEach(q => { q.y += q.v * dt; if (inv <= 0 && Math.abs(q.x - x) < 24 && Math.abs(q.y - 480) < 22) { q.y = 999; peganme(); } }); caen = caen.filter(q => q.y < H + 20);
          if (j.vidas <= 0) { K.chispas(x, 480, "#fff", 50); j.fin = true; } else if (!malos.length) nueva();
        };
        j.pinta = (g, t) => {
          caja(g, 0, 0, W, H, grad(g, 0, H, "#060714", "#0e1a44", "#3b1466")); E.forEach(q => { g.globalAlpha = 0.3 + q[2] * 0.28; caja(g, q[0], q[1], q[2], q[2] * 3, "#cfe7ff"); }); g.globalAlpha = 1;
          g.strokeStyle = "rgba(34,211,238,.25)"; g.lineWidth = 2; for (let k = 0; k < 8; k++) { const y = 505 + k * k * 0.9; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } for (let k = -10; k < 11; k++) { g.beginPath(); g.moveTo(W / 2 + k * 60, 505); g.lineTo(W / 2 + k * 130, H); g.stroke(); }
          malos.forEach(q => paquete(g, q.x, q.y, 21, ["#c98a4b", "#d97706", "#fb7185"][q.tipo], t, q.tipo === 2)); caen.forEach(q => { red(g, q.x - 4, q.y - 10, 8, 20, 4, ROJO); red(g, q.x - 2, q.y - 8, 4, 12, 2, "#fff"); }); tiros.forEach(q => { red(g, q.x - 3, q.y - 13, 6, 26, 3, LIMA); red(g, q.x - 1, q.y - 10, 2, 16, 1, "#fff"); });
          if (ovni) { g.save(); g.translate(ovni.x, 46 + Math.sin(t * 8) * 4); bola(g, 0, -6, 18, "#a5f3fc", 14); linea(g); bola(g, 0, 4, 38, "#be185d", 13); linea(g); for (let k = -2; k < 3; k++) bola(g, k * 13, 6, 3.4, Math.floor(t * 8 + k) % 2 ? LIMA : "#fff"); g.restore(); }
          if (inv > 0 && Math.floor(t * 14) % 2) return; g.save(); g.translate(x, 480); g.fillStyle = "#fb923c"; g.beginPath(); g.moveTo(-9, 18); g.lineTo(0, 34 + Math.sin(t * 40) * 8); g.lineTo(9, 18); g.fill(); g.fillStyle = "#e5e7eb"; g.beginPath(); g.moveTo(0, -30); g.lineTo(15, 4); g.lineTo(32, 20); g.lineTo(-32, 20); g.lineTo(-15, 4); g.closePath(); g.fill(); linea(g); bola(g, 0, -4, 8, "#22d3ee", 11); linea(g, LIN, 2.5); caja(g, -30, 13, 12, 7, ROJO); caja(g, 18, 13, 12, 7, ROJO); if (poder > 0) bola(g, 0, 0, 40 + Math.sin(t * 20) * 4, "rgba(226,255,59,.22)"); g.restore();
        }; return j;
      } },

    vibora: { n: "LA VÍBORA TORTERA", c: "#84cc16", c2: "#14321a", seg: 70, ayuda: "Flechas o WASD. Cómete las tortas, no te muerdas ni te estampes.", rec: [["DON CARLOS", 900], ["MAYRRANO", 720], ["CHIN-CHIN", 480], ["RICHIE", 300], ["FRANKY", 90]],
      portada(g, t) { for (let k = 12; k >= 0; k--) { const x = 230 + k * 42, y = 190 + Math.sin(t * 3 + k * 0.5) * 34; bola(g, x, y, 27 - k * 0.6, k % 2 ? "#65a30d" : "#a3e635"); linea(g); } const y = 178 + Math.sin(t * 3) * 34; bola(g, 222, y, 7, "#fff"); linea(g, LIN, 2); bola(g, 219, y, 3.4, "#111"); torta(g, 130, 200, 34); },
      nace(K) {
        const j = { puntos: 0, fin: false, f: 0 }, C = 30, N = 30, M = 15, ox = 30, oy = 72; let v = [[8, 7], [7, 7], [6, 7], [5, 7]], d = [1, 0], cola = [], com = [20, 7], oro = null, tOro = 0, ac = 0, n = 0, crece = 0, ant = v.map(q => q.slice());
        const libre = () => { let q; do q = [Math.floor(az(0, N)), Math.floor(az(0, M))]; while (v.some(s => s[0] === q[0] && s[1] === q[1])); return q; }, cen = q => [ox + q[0] * C + 15, oy + q[1] * C + 15];
        const gira = (x, y) => { if (!x && !y) return; const u = cola[cola.length - 1] || d; if ((u[0] === -x && u[1] === -y) || (u[0] === x && u[1] === y)) return; if (cola.length < 3) cola.push([x, y]); };
        j.tecla = k => { if (IZQ(k)) gira(-1, 0); if (DER(k)) gira(1, 0); if (ARR(k)) gira(0, -1); if (ABA(k)) gira(0, 1); }; j.clic = (x, y) => { const [hx, hy] = cen(v[0]); if (Math.abs(x - hx) > Math.abs(y - hy)) gira(Math.sign(x - hx), 0); else gira(0, Math.sign(y - hy)); };
        j.pasa = dt => {
          ac += dt; const cada = Math.max(0.065, 0.145 - n * 0.0028); if (oro && (tOro -= dt) <= 0) oro = null; if (ac < cada) { j.f = ac / cada; return; } ac = 0; j.f = 0; if (cola.length) d = cola.shift(); ant = v.map(q => q.slice()); const c = [v[0][0] + d[0], v[0][1] + d[1]], [px, py] = cen(v[0]);
          if (c[0] < 0 || c[1] < 0 || c[0] >= N || c[1] >= M || v.slice(0, -1).some(q => q[0] === c[0] && q[1] === c[1])) { j.fin = true; K.sacude(16); K.tono(98, 0.4, 0.9); K.chispas(px, py, "#a3e635", 40); return; }
          v.unshift(c); if (c[0] === com[0] && c[1] === com[1]) { n++; crece += 2; j.puntos += 10 + Math.floor(n / 5) * 5; com = libre(); K.chispas(px, py, "#f59e0b", 14); K.texto(px, py - 14, "ÑAM", LIMA, 24); K.tono(523 + (n % 8) * 60, 0.08, 0.6); if (n % 6 === 0) { oro = libre(); tOro = 6; } }
          else if (oro && c[0] === oro[0] && c[1] === oro[1]) { j.puntos += 60; crece += 1; oro = null; K.chispas(px, py, "#fde047", 34); K.texto(px, py - 14, "+60", "#fde047", 34); K.son("ficha"); }
          if (crece > 0) { crece--; ant.push(ant[ant.length - 1]); } else v.pop();
        };
        j.pinta = (g, t) => {
          caja(g, 0, 0, W, H, "#0c2412"); for (let a = 0; a < N; a++) for (let b = 0; b < M; b++) caja(g, ox + a * C, oy + b * C, C, C, (a + b) % 2 ? "#2f6b2f" : "#357a35"); g.beginPath(); g.rect(ox - 4, oy - 4, N * C + 8, M * C + 8); linea(g, LIMA, 6);
          { const [x, y] = cen(com); bola(g, x + 2, y + 10, 12, "rgba(0,0,0,.25)", 4); torta(g, x, y + Math.sin(t * 5) * 2, 14); } if (oro && (tOro > 2 || Math.floor(t * 8) % 2)) { const [x, y] = cen(oro); bola(g, x, y, 22 + Math.sin(t * 8) * 3, "rgba(253,224,71,.35)"); torta(g, x, y, 16, true); }
          const pos = v.map((q, i) => { const [x0, y0] = cen(ant[i] || ant[ant.length - 1] || q), [x1, y1] = cen(q); return [x0 + (x1 - x0) * j.f, y0 + (y1 - y0) * j.f]; }); g.lineJoin = g.lineCap = "round"; [[LIN, 29], ["#4d7c0f", 23], ["#a3e635", 12]].forEach(([c, w]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pos.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }); for (let i = 2; i < pos.length; i += 2) bola(g, pos[i][0], pos[i][1], 4, "#365314");
          const [x, y] = pos[0]; g.save(); g.translate(x, y); g.rotate(Math.atan2(d[1], d[0])); if (t % 1.2 < 0.4) { g.strokeStyle = ROJO; g.lineWidth = 3; g.beginPath(); g.moveTo(16, 0); g.lineTo(28, 0); g.lineTo(33, -4); g.moveTo(28, 0); g.lineTo(33, 4); g.stroke(); } bola(g, 2, 0, 17, "#84cc16", 15); linea(g); [-1, 1].forEach(s => { bola(g, 6, s * 7, 5, "#fff"); linea(g, LIN, 2); bola(g, 8, s * 7, 2.4, "#111"); }); g.restore();
        }; return j;
      } },

    pegale: { n: "PÉGALE AL CENTINELA", c: "#f43f5e", c2: "#3a0d18", seg: 45, ayuda: "Clic en los ojos, o flechas para apuntar y E para pegar. A JP no le pegues.", rec: [["GLAZER", 1250], ["EL CAPI", 980], ["BRANDON", 640], ["TAVO", 410], ["DAVID PRO", 0]],
      portada(g, t) { [0, 1, 2].forEach(k => { const x = 260 + k * 220, y = 224 - Math.max(0, Math.sin(t * 2.4 + k * 1.7)) * 74; bola(g, x, 224, 78, "#12040a", 20); g.save(); g.beginPath(); g.rect(x - 110, 40, 220, 188); g.clip(); ojo(g, x, y, 44, Math.sin(t * 3), k === 1); g.restore(); g.beginPath(); g.ellipse(x, 226, 78, 20, 0, 0, Math.PI); linea(g, "#fb7185", 8); }); },
      nace(K) {
        const j = { puntos: 0, resta: 45, fin: false }, P = []; for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) P.push({ x: 250 + a * 230, y: 190 + b * 140, k: null, s: 0, t: 0, dura: 1, pego: 0 }); let sig = 0.4, sel = 4, combo = 0, golpe = -9, conTec = false;
        const dale = i => {
          const q = P[i], t = performance.now() / 1000; golpe = t; K.sacude(5); if (!q.k || q.s < 0.25 || q.pego) { combo = 0; K.tono(140, 0.06, 0.4); return; } q.pego = t;
          if (q.k === "jp") { combo = 0; j.puntos = Math.max(0, j.puntos - 50); K.texto(q.x, q.y - 60, cual(["¡HERMANO!", "¡CON TODO RESPETO!", "¡ÓRALE, CABRÓN!"]), ROJO, 34); K.tono(98, 0.3, 0.9); K.sacude(16); return; }
          combo++; const p = (q.k === "oro" ? 60 : 20) + Math.min(30, combo * 2); j.puntos += p; K.texto(q.x, q.y - 60, "+" + p, q.k === "oro" ? "#fde047" : "#fff", 34); K.chispas(q.x, q.y - 30, q.k === "oro" ? "#fde047" : ROJO, 18); K.tono(330 + Math.min(20, combo) * 24, 0.07, 0.7);
        };
        j.tecla = k => { const n = "789456123".indexOf(k); conTec = true; if (n >= 0) { sel = n; dale(n); } else if (IZQ(k)) sel = sel % 3 ? sel - 1 : sel + 2; else if (DER(k)) sel = sel % 3 < 2 ? sel + 1 : sel - 2; else if (ARR(k)) sel = (sel + 6) % 9; else if (ABA(k)) sel = (sel + 3) % 9; else if (SI(k)) dale(sel); };
        j.clic = (x, y) => { conTec = false; let m = 0, md = 1e9; P.forEach((q, i) => { const d = Math.hypot(q.x - x, q.y - 30 - y); if (d < md) { md = d; m = i; } }); if (md < 85) { sel = m; dale(m); } };
        j.pasa = dt => {
          const u = 1 - j.resta / 45; sig -= dt; if (sig <= 0) { sig = az(0.35, 0.75) * (1 - u * 0.5); const l = P.filter(q => !q.k); if (l.length > 3) { const r = Math.random(), q = cual(l), k = r < 0.14 ? "jp" : r < 0.26 ? "oro" : "ojo"; Object.assign(q, { k, t: 0, s: 0, pego: 0, dura: (k === "oro" ? 0.75 : 1.25) * (1 - u * 0.4) }); } }
          P.forEach(q => { if (!q.k) return; q.t += dt; const a = 0.14; q.s = q.pego ? Math.max(0, q.s - dt * 6) : q.t < a ? q.t / a : q.t < q.dura + a ? 1 : Math.max(0, 1 - (q.t - q.dura - a) / a); if (q.s <= 0 && q.t > a) { if (!q.pego && q.k !== "jp") combo = 0; q.k = null; } });
        };
        j.pinta = (g, t) => {
          caja(g, 0, 0, W, H, grad(g, 0, H, "#4c0519", "#9f1239", "#4c0519")); g.save(); g.translate(W / 2, H / 2); g.fillStyle = "rgba(255,255,255,.045)"; for (let k = 0; k < 20; k += 2) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 900, k / 20 * TAU + t * 0.08, (k + 1) / 20 * TAU + t * 0.08); g.fill(); } g.restore();
          P.forEach((q, i) => {
            bola(g, q.x, q.y + 6, 84, "#1a0509", 24); bola(g, q.x, q.y + 2, 76, "#0a0103", 18);
            if (q.k && q.s > 0) { g.save(); g.beginPath(); g.rect(q.x - 110, q.y - 170, 220, 174); g.ellipse(q.x, q.y + 4, 76, 18, 0, 0, Math.PI); g.clip(); const gol = q.pego ? 0.6 : 1; g.translate(q.x, q.y + 44 - q.s * 78); g.scale(1 / Math.sqrt(gol), gol); if (q.k === "jp") K.avatar(g, K.ap("npc-jp-barbero"), { x: 0, y: 66, dir: "down", esc: 2.3 }); else ojo(g, 0, 0, 40, Math.sin(t * 5 + i), q.k === "oro"); g.restore(); if (q.pego) letra(g, "¡PUM!", q.x + 52, q.y - 64, 26, "#fff", { borde: TINTA, giro: 0.2 }); }
            g.beginPath(); g.ellipse(q.x, q.y + 6, 84, 24, 0, 0, Math.PI); linea(g, "#5b1022", 10); g.beginPath(); g.ellipse(q.x, q.y + 8, 84, 24, 0, 0, Math.PI); linea(g, "#fb7185", 3); if (conTec && i === sel) { g.save(); g.setLineDash([12, 8]); g.lineDashOffset = -t * 40; g.beginPath(); g.ellipse(q.x, q.y + 2, 96, 34, 0, 0, TAU); linea(g, LIMA, 5); g.restore(); }
          });
          const dt = performance.now() / 1000 - golpe, mx = conTec ? P[sel].x : K.raton.x, my = conTec ? P[sel].y - 30 : K.raton.y; g.save(); g.translate(mx + 46, my - 10); g.rotate(dt < 0.12 ? -0.9 + dt * 4 : 0.35); red(g, -6, -10, 12, 92, 5, "#b45309"); linea(g); red(g, -40, -42, 80, 40, 10, "#fbbf24"); linea(g, LIN, 4); caja(g, -38, -34, 76, 7, "#fff7"); g.restore(); if (combo > 2) letra(g, "COMBO ×" + combo, 120, 110, 34, LIMA, { borde: TINTA, giro: -0.1, chueca: true });
        }; return j;
      } },

    axel: { n: "AXEL AXEL REVOLUTION", c: "#e879f9", c2: "#2e0b45", seg: 48, ayuda: "Pisa la flecha cuando llegue arriba: ← ↓ ↑ → (o A S W D).", rec: [["AXEL H. N.", 9800], ["LA FANY", 6100], ["EL CHIRRIS", 4300], ["BRANDON", 2500], ["EL PREFECTO", 400]],
      portada(g, t) { [0, 1, 2, 3].forEach(k => flecha(g, 270 + k * 140, 190 + Math.abs(Math.sin(t * 4 + k * 0.8)) * -34, 48, k, ["#f472b6", "#38bdf8", "#a3e635", "#fbbf24"][k], LIN)); },
      nace(K) {
        const BEAT = 60 / 126, j = { puntos: 0, resta: 48, fin: false }, X = [330, 430, 530, 630], COL = ["#f472b6", "#38bdf8", "#a3e635", "#fbbf24"], Y0 = 96, VEL = 330, T0 = 1.4, notas = []; let combo = 0, vida = 1, juicio = null, reloj = 0, sigB = 0; const pisa = [-9, -9, -9, -9];
        { let ult = 0; for (let b = 0; b < 92; b++) { const u = b / 92, p = b % 4 === 3 && u > 0.35 ? 2 : 1; if (u < 0.1 && b % 2) continue; for (let k = 0; k < p; k++) { let c = Math.floor(az(0, 4)); if (c === ult && Math.random() < 0.6) c = (c + 1) % 4; ult = c; notas.push({ t: T0 + (b + k / p) * BEAT, c }); } if (u > 0.5 && b % 8 === 0) notas.push({ t: T0 + b * BEAT, c: (ult + 2) % 4 }); } }
        const toca = c => { pisa[c] = reloj; let m = null; notas.forEach(q => { if (q.c === c && !q.ya && Math.abs(q.t - reloj) < 0.17 && (!m || Math.abs(q.t - reloj) < Math.abs(m.t - reloj))) m = q; }); if (!m) return; m.ya = true; const e = Math.abs(m.t - reloj), [n, p, col] = e < 0.05 ? ["¡PERFECTO!", 100, LIMA] : e < 0.1 ? ["¡CHIDO!", 60, "#7dd3fc"] : ["EQUIS", 25, "#e5e7eb"]; combo++; j.puntos += p + Math.min(50, combo); vida = Math.min(1, vida + 0.02); juicio = { n, col, t: reloj }; K.chispas(X[c], Y0, COL[c], 12); K.tono([659, 587, 784, 880][c], 0.09, 0.5); };
        j.tecla = k => { const c = IZQ(k) ? 0 : ABA(k) ? 1 : ARR(k) ? 2 : DER(k) ? 3 : -1; if (c >= 0) toca(c); }; j.clic = x => { let m = 0; X.forEach((q, i) => { if (Math.abs(q - x) < Math.abs(X[m] - x)) m = i; }); toca(m); };
        j.pasa = dt => {
          reloj += dt; while (reloj > T0 + sigB * BEAT - 0.02) { const b = sigB++; K.tono(62, 0.11, 0.9); if (b % 2) K.ruido(0.05, 0.25); K.tono([110, 110, 131, 98][(b >> 2) % 4], 0.14, 0.3, "sawtooth"); }
          notas.forEach(q => { if (!q.ya && reloj - q.t > 0.17) { q.ya = q.mal = true; combo = 0; vida -= 0.09; juicio = { n: "¡PISASTE A AXEL!", col: ROJO, t: reloj }; } }); if (vida <= 0) j.fin = true;
        };
        j.pinta = (g, t) => {
          const bt = (reloj - T0) / BEAT, lat = 1 - (bt % 1 + 1) % 1; caja(g, 0, 0, W, H, grad(g, 0, H, "#1a0530", "#5b1380", "#18042b"));
          for (let a = 0; a < 16; a++) for (let b = 0; b < 4; b++) { const on = (a * 3 + b * 5 + Math.floor(bt) + 50) % 5 === 0, y = 400 + b * 36, z0 = 1 + b * 0.18, z1 = 1 + (b + 1) * 0.18; g.fillStyle = on ? COL[(a + b) % 4] : "rgba(255,255,255,.05)"; g.globalAlpha = on ? 0.35 + lat * 0.4 : 1; g.beginPath(); g.moveTo(W / 2 + (a - 8) * 62 * z0, y); g.lineTo(W / 2 + (a - 7) * 62 * z0 - 3, y); g.lineTo(W / 2 + (a - 7) * 62 * z1 - 3, y + 33); g.lineTo(W / 2 + (a - 8) * 62 * z1, y + 33); g.fill(); } g.globalAlpha = 1;
          g.save(); g.globalCompositeOperation = "lighter"; [["#f472b6", 120], ["#38bdf8", 840], ["#a3e635", 480]].forEach(([c, x], k) => { const a = Math.sin(t * 1.3 + k * 2) * 0.5; g.fillStyle = c; g.globalAlpha = 0.13 + lat * 0.1; g.beginPath(); g.moveTo(x, -10); g.lineTo(x + Math.sin(a) * 620 - 90, H); g.lineTo(x + Math.sin(a) * 620 + 90, H); g.fill(); }); g.restore();
          const baila = (ap, x, f) => K.avatar(g, ap, { x, y: 440 - lat * 12, dir: ["down", "left", "down", "right"][(Math.floor(bt * f) % 4 + 4) % 4], esc: 3.4, mov: true, paso: reloj * 9, brazos: "arriba", brazosT: reloj * 6 }); baila(K.ap("david-baile"), 160, 1); baila(K.yo(), 800, combo > 3 ? 1 : 0.5);
          caja(g, 275, 0, 410, H, "rgba(0,0,0,.5)"); X.forEach((x, c) => { const p = reloj - pisa[c] < 0.12; flecha(g, x, Y0, 36 + lat * 3 + (p ? 5 : 0), c, p ? "#fff" : "rgba(255,255,255,.14)", "#fff"); }); notas.forEach(q => { if (q.ya && !q.mal) return; const y = Y0 + (q.t - reloj) * VEL; if (y < -60 || y > H + 60) return; g.globalAlpha = q.mal ? 0.25 : 1; flecha(g, X[q.c], y, 34, q.c, COL[q.c]); g.globalAlpha = 1; });
          red(g, 290, 14, 380, 18, 4, "#12040a"); red(g, 293, 17, 374 * Math.max(0, vida), 12, 3, vida < 0.3 ? ROJO : LIMA); if (juicio && reloj - juicio.t < 0.5) letra(g, juicio.n, W / 2, 250 - (reloj - juicio.t) * 40, 46, juicio.col, { borde: TINTA, gr: 10, giro: -0.06, max: 400 }); if (combo > 3) letra(g, "×" + combo, W / 2, 306, 40, "#fff", { borde: TINTA, gr: 9 });
        }; return j;
      } },

    /* ---------- LAS CHAMBAS ---------- */
    loxo: { n: "CAJA 1 DEL LOXO", c: "#dc2626", c2: "#3a0a08", ayuda: "Pícale a cada producto para cobrarlo. Luego da el cambio exacto y pícale a ENTREGAR.", seg: 90, chamba: true,
      portada(g, t) { red(g, 330, 110, 300, 170, 12, "#374151"); linea(g, LIN, 5); red(g, 356, 130, 248, 60, 6, "#052e16"); if (t % 1 < 0.6) letra(g, "$ 12.50", 480, 161, 38, "#4ade80"); for (let k = 0; k < 8; k++) red(g, 360 + (k % 4) * 60, 204 + (k >> 2) * 32, 50, 24, 5, k === 7 ? "#4ade80" : "#e5e7eb"); },
      nace(K) {
        const j = { puntos: 0, resta: 90, fin: false, bien: 0, mal: 0 }, COSA = [["AGUA", 12, "#38bdf8"], ["PAPITAS", 18, "#facc15"], ["GALLETAS", 20, "#b45309"], ["CAFÉ", 25, "#78350f"], ["TORTA", 35, "#f59e0b"], ["CHICLES", 8, "#f472b6"], ["REFRESCO", 22, "#dc2626"], ["SOPA", 16, "#fb923c"], ["PILAS", 45, "#1e293b"]], DICE = ["Buenas.", "Ando de prisa, joven.", "¿Tiene cambio de a 500?", "¿Esto es todo lo que hay?", "Me da una bolsita.", "Es para mi hijo.", "¿Y la promoción?", "Su letrero parpadea."], DINERO = [200, 100, 50, 20, 10, 5, 2, 1];
        let cl = null, fase = "cosas", doy = 0, n = 0, flash = 0; const total = () => cl.l.reduce((s, q) => s + q.p, 0);
        const nuevo = () => { n++; const l = [], k = 2 + Math.floor(az(0, Math.min(4, 1.5 + n * 0.4))); for (let i = 0; i < k; i++) { const c = cual(COSA); l.push({ n: c[0], p: c[1], c: c[2], x: 300 + i * 92, ok: false }); } cl = { ap: K.alAzar(), l, pac: 1, dice: cual(DICE), x: -120 }; fase = "cosas"; doy = 0; const t = total(); cl.pago = cual([50, 100, 200, 500].filter(v => v >= t).slice(0, 2)); }; nuevo();
        const manda = (txt, col) => { cl.va = true; cl.dice = txt; K.texto(cl.x + 60, 170, txt, col, 26); setTimeout(() => { if (!j.fin) nuevo(); }, 650); };
        const cobra = q => { q.ok = true; flash = 1; K.tono(1320, 0.07, 0.6); if (cl.l.every(c => c.ok)) { fase = "cambio"; cl.dice = `Pago con $${cl.pago}.`; } };
        const entrega = () => { if (fase !== "cambio" || cl.va) return; const d = doy - cl.pago + total(); if (!d) { const p = 25 + Math.round(cl.pac * 15); j.puntos += p; j.bien++; K.son("ficha"); K.chispas(700, 300, "#facc15", 26); manda("Gracias. +" + p, LIMA); } else { j.mal++; K.sacude(12); K.tono(110, 0.25, 0.8); manda(d > 0 ? "¡Me dio de más! Adiós." : "¡Me está robando!", ROJO); } };
        const bot = DINERO.map((v, i) => ({ v, x: 560 + (i % 4) * 96, y: 388 + (i >> 2) * 66, w: 88, h: 56 }));
        j.clic = (x, y) => { if (cl.va) return; if (fase === "cosas") { const q = cl.l.find(c => !c.ok && Math.abs(c.x - x) < 44 && Math.abs(316 - y) < 60); if (q) cobra(q); return; } const b = bot.find(q => x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h); if (b) { doy += b.v; K.tono(700 + b.v, 0.05, 0.5); } else if (x > 400 && x < 545 && y > 388 && y < 446) { doy = 0; K.tono(200, 0.08, 0.5); } else if (x > 400 && x < 545 && y > 452 && y < 512) entrega(); };
        j.tecla = k => { if (cl.va) return; if (fase === "cosas") { const q = SI(k) && cl.l.find(c => !c.ok); if (q) cobra(q); return; } const i = "12345678".indexOf(k); if (i >= 0) { doy += DINERO[i]; K.tono(700 + DINERO[i], 0.05, 0.5); } else if (k === "backspace" || k === "x") doy = 0; else if (SI(k)) entrega(); };
        j.pasa = dt => { flash = Math.max(0, flash - dt * 4); cl.x += ((cl.va ? -160 : 140) - cl.x) * Math.min(1, dt * 7); if (!cl.va && (cl.pac -= dt / 24) <= 0) { j.mal++; manda("Mejor voy al otro Loxo.", ROJO); } };
        j.pinta = (g, t) => {
          caja(g, 0, 0, W, 264, grad(g, 0, 264, "#fef3c7", "#fde68a")); for (let k = 0; k < 4; k++) { const y = 30 + k * 52; for (let i = 0; i < 15; i++) { const c = COSA[(i * 7 + k * 3) % COSA.length], h = 26 + (i * 5 + k) % 3 * 4; red(g, 308 + i * 42, y + 40 - h, 30, h, 4, c[2]); caja(g, 312 + i * 42, y + 24, 22, 5, "rgba(255,255,255,.6)"); } caja(g, 300, y + 40, 640, 8, "#b91c1c"); } papel(g, 380, -6, 380, 46, "#b91c1c"); letra(g, "LOXO", 570, 18, 34, "#fde047", { chueca: true });
          K.avatar(g, cl.ap, { x: cl.x, y: 300, dir: cl.va ? "left" : "right", esc: 4.1, mov: Math.abs(cl.x - (cl.va ? -160 : 140)) > 6, paso: t * 12 }); caja(g, 0, 262, W, 130, grad(g, 262, 392, "#7f1d1d", "#b91c1c")); caja(g, 0, 262, W, 10, "#fca5a5"); red(g, 240, 278, 480, 84, 8, "#1f2937"); linea(g, LIN, 4); for (let k = 0; k < 13; k++) caja(g, 246 + ((k * 36 + t * 40) % 468), 282, 3, 76, "rgba(255,255,255,.08)");
          cl.l.forEach(q => { g.save(); g.translate(q.x, 316); if (q.ok) { g.globalAlpha = 0.32; g.scale(0.85, 0.85); } red(g, -34, -40, 68, 76, 9, q.c); linea(g, LIN, 4); red(g, -29, -16, 58, 22, 3, "#fff"); letra(g, q.n, 0, -4, 15, LIN, { max: 54, flaca: true }); letra(g, "$" + q.p, 0, 22, 18, "#fff", { borde: LIN, gr: 5 }); g.restore(); if (q.ok) letra(g, "✓", q.x, 310, 40, "#4ade80", { borde: LIN }); });
          red(g, 750, 190, 196, 178, 12, "#374151"); linea(g, LIN, 5); red(g, 764, 206, 168, 62, 5, flash ? "#14532d" : "#052e16"); letra(g, "$" + cl.l.filter(q => q.ok).reduce((s, q) => s + q.p, 0), 922, 244, 40, "#4ade80", { al: "right" }); letra(g, "TOTAL", 774, 220, 14, "#86efac", { al: "left", flaca: true }); for (let k = 0; k < 12; k++) red(g, 766 + (k % 4) * 42, 280 + (k / 4 | 0) * 26, 36, 20, 4, "#d1d5db");
          red(g, 24, 58, 258, 70, 14, "#fff"); linea(g, LIN, 4); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(120, 126); g.lineTo(150, 126); g.lineTo(130, 150); g.fill(); letra(g, cl.dice, 153, 94, 22, LIN, { max: 238, flaca: true }); red(g, 24, 38, 258, 14, 5, TINTA); red(g, 27, 41, 252 * Math.max(0, cl.pac), 8, 3, cl.pac < 0.3 ? ROJO : VERDE);
          caja(g, 0, 380, W, 160, "#1c1917"); if (fase === "cosas") { letra(g, "COBRA CADA PRODUCTO", W / 2, 452, 40, LIMA, { chueca: true }); return; }
          papel(g, 24, 392, 350, 124, "#fff", -0.015); letra(g, `Te dio $${cl.pago}`, 44, 418, 25, LIN, { al: "left", flaca: true }); letra(g, `Son $${total()}`, 44, 448, 25, LIN, { al: "left", flaca: true }); letra(g, "Le das $" + doy, 44, 486, 33, "#b91c1c", { al: "left" }); [["BORRAR", 388, "#57534e"], ["ENTREGAR", 454, "#16a34a"]].forEach(([m, y, c]) => { red(g, 400, y, 145, 56, 8, c); linea(g, "#000", 3); letra(g, m, 472, y + 29, 24, "#fff", { max: 130 }); });
          bot.forEach((b, i) => { red(g, b.x, b.y, b.w, b.h, b.v > 10 ? 6 : 28, ["#4ade80", "#f87171", "#f0abfc", "#93c5fd", "#fbbf24", "#e5e7eb", "#e5e7eb", "#e5e7eb"][i]); linea(g, "#000", 3); letra(g, "$" + b.v, b.x + b.w / 2, b.y + b.h / 2 + 1, 27, LIN); letra(g, String(i + 1), b.x + 12, b.y + 12, 13, "rgba(0,0,0,.6)", { flaca: true }); });
        }; return j;
      } },

    cremas: { n: "LA BARRA DE EL CREMAS", c: "#f9a8d4", c2: "#3b1a2a", ayuda: "Arma la bebida en el orden de la comanda y pícale a SERVIR. Números 1 al 8 o clic.", seg: 90, chamba: true,
      portada(g, t) { [["#78350f", 300], ["#fb7185", 480], ["#c08a4a", 660]].forEach(([c, x], k) => vaso(g, x, 200 + Math.sin(t * 3 + k) * 10, 1.6, [c, "#f5ead6", "#fffaf0"], k === 1)); },
      nace(K) {
        const j = { puntos: 0, resta: 90, fin: false, bien: 0, mal: 0 }, ING = [["CAFÉ", "#5b3a1e"], ["LECHE", "#f5ead6"], ["CHOCOLATE", "#78350f"], ["FRESA", "#fb7185"], ["HIELO", "#bae6fd"], ["CREMA", "#fffdf6"], ["GALLETA", "#c08a4a"], ["CHISPAS", "#a855f7"]], REC = [["CAFÉ CON LECHE", [0, 1]], ["MOKA", [0, 2, 1]], ["CAFÉ HELADO", [0, 4, 1]], ["FRAPPÉ", [4, 0, 1, 5]], ["MALTEADA ROSA", [1, 3, 5]], ["GALLETOSA", [1, 6, 5, 6]], ["LA DE MAYRRANO", [2, 3, 1, 5, 6]], ["UNICORNIO", [1, 3, 4, 5, 7]], ["EL DESVELADO", [0, 0, 0]]];
        let cola = [], mano = [], sig = 0, n = 0; const llega = () => { n++; cola.push({ ap: K.alAzar(), r: REC[Math.floor(az(0, Math.min(REC.length, 3 + n * 0.7)))], pac: 1, x: W + 80 }); }, usa = i => { if (mano.length < 5) { mano.push(i); K.tono(400 + i * 60, 0.06, 0.5); K.chispas(480, 300, ING[i][1], 8); } };
        const sirve = () => {
          const c = cola[0]; if (!c || !mano.length) return; if (c.r[1].length === mano.length && c.r[1].every((q, i) => q === mano[i])) { const p = 20 + c.r[1].length * 5 + Math.round(c.pac * 12); j.puntos += p; j.bien++; K.texto(c.x, 190, "+" + p, LIMA, 38); K.son("ficha"); K.chispas(c.x, 200, "#f9a8d4", 24); cola.shift(); }
          else { j.mal++; c.pac -= 0.25; K.texto(480, 220, cual(["¡Eso no es!", "¿Qué es esto?", "Sabe a calcetín."]), ROJO, 32); K.sacude(9); K.tono(120, 0.2, 0.7); } mano = [];
        };
        const bot = ING.map((q, i) => ({ i, x: 24 + (i % 4) * 150, y: 396 + (i >> 2) * 68, w: 142, h: 60 })); j.clic = (x, y) => { const b = bot.find(q => x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h); if (b) usa(b.i); else if (x > 640 && x < 780 && y > 396) { mano = []; K.tono(180, 0.1, 0.5); } else if (x > 790 && y > 396) sirve(); };
        j.tecla = k => { const i = "12345678".indexOf(k); if (i >= 0) usa(i); else if (k === "x" || k === "backspace") mano = []; else if (SI(k)) sirve(); };
        j.pasa = dt => { sig -= dt; if (sig <= 0 && cola.length < 4) { llega(); sig = Math.max(3.6, 7.5 - n * 0.22); } cola.forEach((c, i) => { c.x += (150 + i * 220 - c.x) * Math.min(1, dt * 5); c.pac -= dt / (30 + i * 10); }); const v = cola.findIndex(c => c.pac <= 0); if (v >= 0) { K.texto(cola[v].x, 190, "¡Ya me voy!", ROJO, 30); K.tono(130, 0.2, 0.7); cola.splice(v, 1); j.mal++; if (!v) mano = []; } };
        j.pinta = (g, t) => {
          caja(g, 0, 0, W, 270, grad(g, 0, 270, "#fce7f3", "#f9a8d4")); for (let k = 0; k < 12; k++) caja(g, k * 80, 0, 40, 270, "rgba(255,255,255,.22)"); for (let k = 0; k < 7; k++) { caja(g, 59 + k * 140, 0, 2, 36, "#831843"); bola(g, 60 + k * 140, 42, 10, "#fff7d1"); } papel(g, 300, 2, 360, 42, "#831843"); letra(g, "EL CREMAS", 480, 24, 32, "#fff", { chueca: true });
          cola.slice().reverse().forEach(c => { const i = cola.indexOf(c); K.avatar(g, c.ap, { x: c.x, y: 296, dir: "down", esc: 2.7, mov: Math.abs(c.x - 150 - i * 220) > 5, paso: t * 10 }); });
          caja(g, 0, 270, W, 116, grad(g, 270, 386, "#be185d", "#831843")); caja(g, 0, 262, W, 16, "#fdf2f8"); caja(g, 0, 276, W, 4, "rgba(0,0,0,.25)");
          cola.forEach((c, i) => { const x = c.x, act = !i; papel(g, x - 92, 58, 184, 76, act ? "#fff" : "#f5d0e3", act ? -0.03 : 0.02); letra(g, c.r[0], x, 79, 21, LIN, { max: 160 }); c.r[1].forEach((q, k) => { const a = x - (c.r[1].length - 1) * 14 + k * 28; bola(g, a, 109, 11, ING[q][1]); linea(g, LIN, 2.5); if (act && k < mano.length) letra(g, mano[k] === q ? "✓" : "✕", a, 109, 20, mano[k] === q ? "#16a34a" : "#dc2626", { borde: "#fff", gr: 4 }); }); red(g, x - 72, 138, 144, 10, 4, TINTA); red(g, x - 70, 140, 140 * Math.max(0, c.pac), 6, 2, c.pac < 0.3 ? ROJO : VERDE); });
          bola(g, 480, 374, 60, "rgba(0,0,0,.3)", 9); vaso(g, 480, 330, 1.05, mano.map(q => ING[q][1]), false);
          caja(g, 0, 386, W, 154, "#1c1017"); bot.forEach(b => { const [m, c] = ING[b.i], osc = [0, 2, 7].includes(b.i); red(g, b.x, b.y, b.w, b.h, 8, c); linea(g, "#000", 3); letra(g, m, b.x + b.w / 2 + 6, b.y + 31, 21, osc ? "#fff" : LIN, { max: 112 }); letra(g, String(b.i + 1), b.x + 13, b.y + 14, 15, osc ? "#fffc" : "#000a", { flaca: true }); }); [["TIRAR", 640, 140, "#57534e"], ["SERVIR", 790, 150, "#16a34a"]].forEach(([m, x, w, c]) => { red(g, x, 396, w, 128, 10, c); linea(g, "#000", 3); letra(g, m, x + w / 2, 460, 30, "#fff", { max: w - 16 }); });
        }; return j;
      } },
  };

  /* ================= LA VENTANA Y EL MOTOR ================= */
  const CSS = `
  .mn-dlg { width:min(1080px,97vw); max-width:97vw; max-height:97vh; } .mn-dlg .ee-dlg-caja { padding:12px 18px 16px; }
  .mn-cab { display:flex; align-items:center; gap:14px; margin-bottom:10px; } .mn-cab h2 { flex:1; margin:0; font:400 clamp(20px,2.6vw,32px)/1 var(--p3-gorda); letter-spacing:-.05em; transform:skewX(-8deg); } .mn-cab b { font:400 24px/1 var(--p3-gorda); color:var(--p3-lima); letter-spacing:-.04em; }
  .mn-tapa { position:relative; width:min(100%,calc((97vh - 160px) * 16 / 9)); margin:0 auto; aspect-ratio:16/9; background:#000; box-shadow:0 0 0 4px var(--p3-tinta),0 0 0 8px var(--mc,#19E584); } .mn-tapa canvas { display:block; width:100%; height:100%; touch-action:none; outline:none; }
  .mn-fin { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; gap:26px; background:rgba(0,18,11,.8); padding:12px; animation:mn-in .25s both; } .mn-fin[hidden] { display:none; } @keyframes mn-in { from { opacity:0; transform:scale(1.06); } }
  .mn-nota { text-align:center; } .mn-nota big { display:block; font:400 clamp(44px,8vw,96px)/.85 var(--p3-gorda); color:var(--p3-lima); letter-spacing:-.06em; transform:rotate(-4deg); } .mn-nota p { margin:14px 0 0; font:800 20px/1.15 var(--p3-flaca); color:#fff; max-width:340px; }
  .mn-rec { list-style:none; margin:0; padding:0; min-width:250px; } .mn-rec li { display:flex; gap:10px; align-items:baseline; padding:5px 16px 5px 8px; margin-bottom:4px; background:rgba(0,0,0,.62); color:#fff; font:800 19px/1 var(--p3-flaca); clip-path:polygon(0 0,100% 0,calc(100% - 9px) 100%,0 100%); } .mn-rec li i { font:400 18px/1 var(--p3-gorda); color:var(--mc,#19E584); font-style:normal; width:26px; } .mn-rec li span { flex:1; } .mn-rec li.mn-tu { background:var(--p3-lima); color:var(--p3-tinta); } .mn-rec li.mn-tu i { color:var(--p3-tinta); }
  .mn-pie { display:flex; align-items:center; gap:10px; min-height:46px; margin-top:14px; } .mn-pie p { flex:1; margin:0; font:600 17px/1.2 var(--p3-flaca); color:#cdeedd; } .mn-pie span { flex:0 0 auto; }
  @media (max-width:700px) { .mn-fin { flex-direction:column; gap:8px; overflow:auto; justify-content:flex-start; } .mn-rec li { font-size:15px; } .mn-pie { flex-wrap:wrap; } } @media (prefers-reduced-motion:reduce) { .mn-fin { animation:none; } }`;

  function crear(api) {                                            // api: raiz, esc, ponDlg, abrir, alCerrar, son, tono, ruido, calma, avatar, ap(id), yo(), alAzar(), leer, escribir
    const st = document.createElement("style"); st.textContent = CSS; api.raiz.appendChild(st); const CLAVE = "espacio.maquinitas.v1", est = Object.assign({ rec: {}, veces: {} }, api.leer(CLAVE, null) || {}), guarda = () => api.escribir(CLAVE, est);
    const dlg = document.createElement("dialog"); dlg.className = "ee-dlg mn-dlg"; dlg.setAttribute("aria-labelledby", "mnTit"); api.ponDlg(dlg);
    let J = null, def = null, op = {}, fase = "", raf = 0, ant = 0, T = 0, chis = [], txts = [], tiembla = 0, tFase = 0, id0 = "", cv, g, K, riv = 0;
    const tabla = id => { const l = (JUEGOS[id].rec || []).map(([n, p]) => ({ n, p })); if (est.rec[id] > 0) l.push({ n: (api.yo().nombre || "TÚ").toUpperCase(), p: est.rec[id], tu: true }); return l.sort((a, b) => b.p - a.p || (a.tu ? -1 : 1)); }, lugar = id => { const i = tabla(id).findIndex(q => q.tu); return i < 0 ? 0 : i + 1; };
    const htmlTabla = id => `<ol class="mn-rec" style="--mc:${JUEGOS[id].c}">${tabla(id).slice(0, 6).map((q, i) => `<li class="${q.tu ? "mn-tu" : ""}"><i>${i + 1}</i><span>${api.esc(q.n)}</span>${q.p}</li>`).join("")}</ol>`;
    function nuevo() { chis = []; txts = []; tiembla = 0; T = 0; riv = 0; K.usaRaton = true; K.teclas.clear(); J = def.nace(K); }
    function juega(id, o = {}) {                                   // o: { rival: { n, ap, meta }, alTerminar(puntos | null, juego), alFin(puntos, juego, lugar), resumen(puntos, juego) → texto, paga() → sí/no, unaVez, titulo }
      def = JUEGOS[id]; if (!def) return; op = o; id0 = id; fase = "intro"; tFase = performance.now();
      dlg.innerHTML = `<div class="ee-dlg-caja" style="--mc:${def.c}"><div class="mn-cab"><h2 id="mnTit">${api.esc(o.titulo || def.n)}</h2><b data-mn-p></b><button type="button" class="ee-cerrar" data-mn="x" aria-label="Cerrar">&times;</button></div><div class="mn-tapa"><canvas width="${W}" height="${H}" tabindex="0" aria-label="${api.esc(def.n)}"></canvas><div class="mn-fin" hidden></div></div><div class="mn-pie"><p>${api.esc(def.ayuda)}</p><span data-mn-b></span></div></div>`;
      cv = dlg.querySelector("canvas"); g = cv.getContext("2d");
      K = { W, H, teclas: new Set(), raton: { x: W / 2, y: H / 2 }, usaRaton: true, son: api.son, tono: api.tono, ruido: api.ruido, avatar: (q, a, x) => { if (a) api.avatar(q, a, x); }, ap: api.ap, yo: api.yo, alAzar: api.alAzar,
        chispas: (x, y, c, n) => { for (let i = 0; i < n; i++) { const a = az(0, TAU), v = az(60, 340); chis.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, c, t: 0, d: az(0.3, 0.75), r: az(2, 6) }); } if (chis.length > 260) chis.splice(0, chis.length - 260); }, texto: (x, y, t, c, n = 30) => { txts.push({ x, y, t, c, n, e: 0 }); }, sacude: n => { tiembla = Math.max(tiembla, n); } };
      nuevo(); const punto = ev => { const r = cv.getBoundingClientRect(); K.raton.x = (ev.clientX - r.left) * W / r.width; K.raton.y = (ev.clientY - r.top) * H / r.height; K.usaRaton = true; }; cv.addEventListener("pointermove", punto); cv.addEventListener("pointerdown", ev => { ev.preventDefault(); cv.focus(); punto(ev); if (fase === "intro") arranca(); else if (fase === "va" && J.clic) J.clic(K.raton.x, K.raton.y); });
      api.abrir(dlg); cv.focus(); cancelAnimationFrame(raf); ant = performance.now(); raf = requestAnimationFrame(cuadro);
    }
    function arranca() { if (performance.now() - tFase < 250) return; nuevo(); fase = "va"; dlg.querySelector(".mn-fin").hidden = true; dlg.querySelector("[data-mn-b]").innerHTML = ""; api.son("ok"); cv.focus(); }
    function acaba() {
      fase = "fin"; const p = Math.round(J.puntos), antes = est.rec[id0] || 0, record = !def.chamba && p > antes, sola = op.unaVez || def.chamba; est.veces[id0] = (est.veces[id0] || 0) + 1; if (record) est.rec[id0] = p; guarda(); const r = op.rival, gano = r && p >= r.meta, lug = def.chamba ? 0 : lugar(id0), caja2 = dlg.querySelector(".mn-fin"); api.son(r ? (gano ? "sube" : "cierra") : record ? "sube" : "ok");
      const txt = op.resumen ? op.resumen(p, J) : r ? (gano ? `Le ganaste a ${r.n} (${r.meta}).` : `${r.n} hizo ${r.meta}. Te ganó.`) : record ? (lug === 1 ? "¡PRIMER LUGAR! Tu nombre se queda hasta arriba." : `¡Nuevo récord! Vas en el lugar ${lug}.`) : `Tu récord es ${antes}.`;
      caja2.innerHTML = `<div class="mn-nota"><big>${p}</big><p>${api.esc(txt)}</p></div>${def.chamba ? "" : htmlTabla(id0)}`; caja2.hidden = false; const b = dlg.querySelector("[data-mn-b]"); b.innerHTML = `${sola ? "" : '<button type="button" class="ee-btn" data-mn="otra">Otra vez</button> '}<button type="button" class="ee-btn${sola ? "" : " ee-btn--sec"}" data-mn="sale">${sola ? "Listo" : "Salir"}</button>`; setTimeout(() => { const q = b.querySelector("button"); if (q && fase === "fin") q.focus(); }, 500); if (op.alFin) op.alFin(p, J, lug); if (api.record && record) api.record(id0, lug, p);
    }
    function cuadro(t) {
      if (!dlg.open || !cv.isConnected) return; raf = requestAnimationFrame(cuadro); const dt = Math.max(0, Math.min(0.04, (t - ant) / 1000)); ant = t; const s = t / 1000;
      if (fase === "va") { T += dt; if (J.resta != null) { J.resta = Math.max(0, J.resta - dt); if (J.resta <= 0) J.fin = true; } J.pasa(dt, s); if (op.rival) riv = Math.max(riv, op.rival.meta * Math.min(1, T / def.seg) * (0.94 + Math.sin(T * 0.8) * 0.06)); if (J.fin) acaba(); }
      chis = chis.filter(q => (q.t += dt) < q.d); chis.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 620 * dt; }); txts = txts.filter(q => (q.e += dt) < 0.9); tiembla = Math.max(0, tiembla - dt * 40);
      g.save(); if (tiembla > 0.3 && !api.calma()) g.translate(az(-1, 1) * tiembla, az(-1, 1) * tiembla); if (fase === "intro") intro(s); else J.pinta(g, s); chis.forEach(q => { g.globalAlpha = 1 - q.t / q.d; caja(g, q.x - q.r / 2, q.y - q.r / 2, q.r, q.r, q.c); }); if (fase !== "intro") txts.forEach(q => { const k = Math.min(1, q.e / 0.12); g.globalAlpha = q.e > 0.6 ? (0.9 - q.e) / 0.3 : 1; letra(g, q.t, acot(q.x, 110, W - 110), q.y - q.e * 46, q.n * (1.6 - 0.6 * k), q.c, { borde: TINTA, gr: 8, giro: -0.05 }); }); g.restore(); if (fase !== "intro") hud();
      const e = dlg.querySelector("[data-mn-p]"), tx = fase === "intro" ? (est.rec[id0] ? "RÉCORD " + est.rec[id0] : "") : String(Math.round(J.puntos)); if (e.textContent !== tx) e.textContent = tx;
    }
    function intro(s) {
      caja(g, 0, 0, W, H, grad(g, 0, H, def.c2, "#000")); g.save(); g.translate(W / 2, 220); g.fillStyle = def.c; g.globalAlpha = 0.1; for (let k = 0; k < 24; k += 2) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 900, k / 24 * TAU + s * 0.12, (k + 1) / 24 * TAU + s * 0.12); g.fill(); } g.restore(); def.portada(g, s); papel(g, 50, 310, 860, 100, TINTA, -0.05); letra(g, def.n, W / 2, 361, 66, "#fff", { max: 780, giro: -0.05, chueca: true }); if (s % 1 < 0.65) letra(g, "PÍCALE PARA EMPEZAR", W / 2, 470, 30, LIMA, { flaca: true });
      if (op.rival) letra(g, "RETA CONTRA " + op.rival.n.toUpperCase(), W / 2, 56, 34, LIMA, { borde: TINTA, giro: -0.02, max: 800 });
    }
    function hud() {
      if (J.vidas != null) for (let k = 0; k < J.vidas; k++) letra(g, "♥", 34 + k * 34, 32, 32, ROJO, { borde: "#fff", gr: 4 }); if (J.resta != null) { const r = Math.ceil(J.resta); papel(g, W - 112, 10, 100, 44, r <= 10 && Math.floor(J.resta * 4) % 2 ? ROJO : TINTA); letra(g, String(r), W - 62, 33, 32, r <= 10 ? "#fff" : LIMA); }
      if (op.rival) { const r = op.rival, x = 12, y = J.vidas != null ? 56 : 12; papel(g, x, y, 220, 50, TINTA); letra(g, r.n.toUpperCase(), x + 54, y + 16, 17, "#fff", { al: "left", flaca: true, max: 150 }); letra(g, String(Math.round(fase === "fin" ? r.meta : riv)), x + 54, y + 35, 20, ROJO, { al: "left" }); g.save(); g.beginPath(); g.arc(x + 27, y + 25, 20, 0, TAU); g.fillStyle = "#14532d"; g.fill(); g.clip(); if (r.ap) api.avatar(g, r.ap, { x: x + 27, y: y + 94, dir: "down", esc: 1.9 }); g.restore(); }
    }
    const sale = () => { if (!fase) return; const p = J ? Math.round(J.puntos) : 0, f = op.alTerminar, hecho = fase === "fin"; cancelAnimationFrame(raf); fase = ""; if (J) J.fin = true; if (dlg.open) dlg.close(); if (f) { op = {}; f(hecho ? p : null, J); } };
    dlg.addEventListener("click", ev => { const b = ev.target.closest("[data-mn]"); if (!b) return; if (b.dataset.mn === "otra") { if (op.paga && !op.paga()) return; tFase = 0; arranca(); } else sale(); }); dlg.addEventListener("cancel", ev => { ev.preventDefault(); sale(); }); dlg.addEventListener("close", api.alCerrar);
    dlg.addEventListener("keydown", ev => { const k = ev.key.toLowerCase(); if (k === "escape" || k === "tab" || /^f\d+$/.test(k) || ev.ctrlKey || ev.metaKey || fase === "fin" || ev.target.closest("button")) return; ev.preventDefault(); ev.stopPropagation(); if (fase === "intro") { if (SI(k) && !ev.repeat) arranca(); return; } K.teclas.add(k); if (!ev.repeat && J.tecla) J.tecla(k); }); dlg.addEventListener("keyup", ev => { if (K) K.teclas.delete(ev.key.toLowerCase()); });
    return { juega, dlg, est, tabla, lugar, htmlTabla, fase: () => fase, __: () => ({ J, K, arranca, acaba, sale }) };
  }
  global.Mini = { JUEGOS, crear, letra, papel, red, caja, bola, linea, grad, ojo, torta, paquete, flecha, vaso, W, H };
})(typeof window !== "undefined" ? window : globalThis);
