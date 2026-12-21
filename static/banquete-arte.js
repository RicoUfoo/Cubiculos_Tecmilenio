/* 🍽️ EL BANQUETE · dibujos de la pelea contra La Aglomeración (comida, mesas, parrillas, los tres pisos y la panza).
   Todo se pinta UNA vez en un lienzo guardado y luego solo se copia, para que la pelea no se trabe.
   Lo usa banquete.js. Va ANTES de banquete.js y de mapa.js. 1 casilla = 40 px. */
(() => {
  "use strict";
  const TAU = Math.PI * 2, TINTA = "#2a0f14", S = 40;
  const H = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const lienzo = (w, h) => { const cv = document.createElement("canvas"); cv.width = Math.ceil(w); cv.height = Math.ceil(h); return cv; };
  const guardados = {};
  const sprite = (k, w, h, f) => { if (guardados[k]) return guardados[k]; const cv = lienzo(w, h); f(cv.getContext("2d"), w, h); return (guardados[k] = cv); };

  const linea = (g, w = 5, col = TINTA) => { g.lineWidth = w; g.strokeStyle = col; g.lineJoin = g.lineCap = "round"; g.stroke(); };
  const bola = (g, x, y, r, luz, medio, sombra) => { const q = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); q.addColorStop(0, luz); q.addColorStop(0.55, medio); q.addColorStop(1, sombra); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const brillito = (g, x, y, rx, ry, rot = -0.6, a = 0.6) => { g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };

  /* ---------- COMIDA: cada una mide 128×128 y se dibuja centrada ---------- */
  const PLATILLOS = {
    mole(g) { bola(g, -12, -6, 26, "#8a4b2a", "#5a2a14", "#351408"); for (let i = 0; i < 22; i++) { g.fillStyle = "#f6e7c8"; g.beginPath(); g.ellipse(-12 + (H(i, 1) - 0.5) * 38, -6 + (H(i, 2) - 0.5) * 38, 2.2, 1.2, H(i, 3) * 3, 0, TAU); g.fill(); }
      g.fillStyle = "#fffaf0"; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(20 + (H(i, 4) - 0.5) * 26, 18 + (H(i, 5) - 0.5) * 22, 3.4, 1.8, H(i, 6) * 3, 0, TAU); g.fill(); g.strokeStyle = "rgba(120,90,50,.35)"; g.lineWidth = 0.8; g.stroke(); } },
    pizza(g) { g.beginPath(); g.moveTo(0, 32); g.lineTo(-27, -20); g.quadraticCurveTo(0, -36, 27, -20); g.closePath(); g.fillStyle = "#f7c04a"; g.fill(); linea(g, 3, "#8a4a12");
      g.beginPath(); g.moveTo(-28, -20); g.quadraticCurveTo(0, -38, 28, -20); g.lineWidth = 9; g.strokeStyle = "#c77d2c"; g.lineCap = "round"; g.stroke();
      [[-7, -10, 7], [10, -6, 6], [1, 9, 6]].forEach(([x, y, r]) => { bola(g, x, y, r, "#f0705a", "#c7301f", "#8f1a10"); }); g.fillStyle = "#3f8f3a"; [[-14, -16], [4, -2], [6, 18]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 3.6, 2, 1, 0, TAU); g.fill(); }); },
    sushi(g) { [[-15, -12], [13, -13], [0, 13], [-21, 14], [21, 12]].forEach(([x, y], i) => { g.fillStyle = "#16261c"; g.beginPath(); g.arc(x, y, 11.5, 0, TAU); g.fill(); g.fillStyle = "#fbf7ee"; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); g.fillStyle = ["#ff8a5c", "#7cc05a", "#e2483b", "#ffb347", "#ff8a5c"][i]; g.beginPath(); g.arc(x, y, 4.6, 0, TAU); g.fill(); brillito(g, x - 4, y - 5, 2.4, 1.2); }); },
    pozole(g) { bola(g, 0, 0, 34, "#e2532f", "#b32b17", "#7a1409"); for (let i = 0; i < 15; i++) { const a = H(i, 7) * TAU, r = Math.sqrt(H(i, 8)) * 27; bola(g, Math.cos(a) * r, Math.sin(a) * r, 4.6, "#fffdf2", "#f2e3bb", "#cbb27a"); }
      [[-12, 9], [14, -11]].forEach(([x, y]) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); g.lineWidth = 2.4; g.strokeStyle = "#d8265c"; g.stroke(); }); g.fillStyle = "#63b54b"; for (let i = 0; i < 9; i++) { g.save(); g.translate((H(i, 9) - 0.5) * 42, (H(i, 10) - 0.5) * 42); g.rotate(H(i, 11) * 3); g.fillRect(-5, -1.3, 10, 2.6); g.restore(); } },
  };
  const COMIDA = {
    taco(g) {
      g.beginPath(); g.arc(0, 16, 46, Math.PI, 0); g.closePath(); g.fillStyle = "#d9932f"; g.fill(); linea(g);
      for (let i = 0; i < 9; i++) { const a = Math.PI + (i + 0.5) / 9 * Math.PI, r = 44; g.fillStyle = i % 2 ? "#5cb344" : "#7fd05b"; g.beginPath(); g.arc(Math.cos(a) * r, 14 + Math.sin(a) * r * 0.98, 10, 0, TAU); g.fill(); linea(g, 2.4, "#2c5d22"); }
      for (let i = 0; i < 8; i++) { const a = Math.PI + (i + 0.5) / 8 * Math.PI, r = 35; bola(g, Math.cos(a) * r, 14 + Math.sin(a) * r, 9, "#a65a34", "#7a3a1c", "#4a1f0d"); }
      [[-24, -14], [2, -25], [26, -11]].forEach(([x, y]) => { g.fillStyle = "#e33a2c"; g.beginPath(); g.roundRect(x - 6, y - 5, 12, 10, 3); g.fill(); linea(g, 2.2, "#7d1510"); });
      const q = g.createLinearGradient(0, -22, 0, 18); q.addColorStop(0, "#ffd873"); q.addColorStop(0.6, "#f2b23c"); q.addColorStop(1, "#d0851f");
      g.beginPath(); g.arc(0, 18, 39, Math.PI, 0); g.closePath(); g.fillStyle = q; g.fill(); linea(g);
      g.fillStyle = "rgba(150,82,16,.55)"; for (let i = 0; i < 13; i++) { const a = Math.PI + H(i, 12) * Math.PI, r = 8 + H(i, 13) * 26; g.beginPath(); g.ellipse(Math.cos(a) * r, 14 + Math.sin(a) * r, 2.4, 1.5, a, 0, TAU); g.fill(); }
      g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 4; g.beginPath(); g.arc(0, 18, 32, Math.PI * 1.15, Math.PI * 1.45); g.stroke();
    },
    chile(g) {
      g.beginPath(); g.moveTo(-42, -10); g.bezierCurveTo(-30, -30, 14, -26, 48, 22); g.bezierCurveTo(16, 24, -34, 26, -42, -10); g.closePath();
      const q = g.createLinearGradient(0, -24, 0, 24); q.addColorStop(0, "#ff6a4d"); q.addColorStop(0.5, "#d81f1f"); q.addColorStop(1, "#8d0c14"); g.fillStyle = q; g.fill(); linea(g);
      g.beginPath(); g.moveTo(-40, -10); g.quadraticCurveTo(-54, -14, -56, -30); g.lineWidth = 11; g.strokeStyle = TINTA; g.stroke(); g.lineWidth = 6; g.strokeStyle = "#54a83e"; g.stroke();
      g.strokeStyle = "rgba(255,255,255,.65)"; g.lineWidth = 5; g.beginPath(); g.moveTo(-26, -13); g.quadraticCurveTo(0, -16, 20, 2); g.stroke();
    },
    tomate(g) {
      bola(g, 0, 4, 40, "#ff8466", "#e0301e", "#97120e"); g.beginPath(); g.arc(0, 4, 40, 0, TAU); linea(g);
      g.fillStyle = "#4f9c38"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - 0.3, r = i % 2 ? 7 : 24; g.lineTo(Math.cos(a) * r, -22 + Math.sin(a) * r * 0.5); } g.closePath(); g.fill(); linea(g, 3.4); brillito(g, -16, -6, 9, 5);
    },
    pan(g) {
      const q = g.createLinearGradient(0, -28, 0, 28); q.addColorStop(0, "#ffd58b"); q.addColorStop(0.5, "#dd9338"); q.addColorStop(1, "#a35c19"); g.fillStyle = q;
      g.beginPath(); g.moveTo(-54, 0); g.bezierCurveTo(-34, -36, 34, -36, 54, 0); g.bezierCurveTo(34, 36, -34, 36, -54, 0); g.closePath(); g.fill(); linea(g);
      g.beginPath(); g.moveTo(-30, 4); g.quadraticCurveTo(0, -16, 30, 2); g.lineWidth = 9; g.strokeStyle = "#8d4c14"; g.stroke(); g.lineWidth = 4.5; g.strokeStyle = "#ffe6b5"; g.stroke(); brillito(g, -20, -15, 10, 4, -0.3);
    },
    torta(g) {
      const pan = (y, alto, arr) => { g.beginPath(); if (arr) { g.moveTo(-50, y); g.bezierCurveTo(-50, y - alto * 1.5, 50, y - alto * 1.5, 50, y); } else { g.moveTo(-50, y); g.bezierCurveTo(-48, y + alto * 1.3, 48, y + alto * 1.3, 50, y); } g.closePath(); const q = g.createLinearGradient(0, y - 26, 0, y + 22); q.addColorStop(0, "#ffdb94"); q.addColorStop(1, "#c57a2a"); g.fillStyle = q; g.fill(); linea(g); };
      pan(16, 20, false);
      const capa = (y, h, col, ond, bor) => { g.beginPath(); g.moveTo(-53, y); for (let x = -53; x <= 53; x += 4) g.lineTo(x, y + h + Math.sin(x * 0.28) * ond); g.lineTo(53, y); g.closePath(); g.fillStyle = col; g.fill(); linea(g, 2.6, bor); };
      capa(6, 10, "#f39ab0", 3, "#a3435c"); capa(1, 7, "#ffd24a", 3.4, "#b27c10"); capa(-5, 7, "#74c653", 4, "#2f6d25"); capa(-9, 4, "#e8402f", 1, "#8a1812"); pan(-8, 23, true);
      g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 5; g.beginPath(); g.moveTo(-32, -25); g.quadraticCurveTo(-14, -35, 8, -35); g.stroke();
      g.globalCompositeOperation = "destination-out"; [[52, -14, 13], [57, 4, 12], [47, 22, 11]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }); g.globalCompositeOperation = "source-over";
    },
    agua(g) {
      g.beginPath(); g.moveTo(-24, -36); g.lineTo(24, -36); g.lineTo(18, 42); g.lineTo(-18, 42); g.closePath(); const q = g.createLinearGradient(0, -36, 0, 42); q.addColorStop(0, "#ff7799"); q.addColorStop(1, "#a30f3c"); g.fillStyle = q; g.fill(); linea(g);
      g.fillStyle = "rgba(255,255,255,.55)"; [[-8, -20, 0.3], [9, -13, -0.4], [-3, 1, 0.7]].forEach(([x, y, r]) => { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.roundRect(-7, -7, 14, 14, 3); g.fill(); linea(g, 1.6, "rgba(255,255,255,.9)"); g.restore(); });
      g.beginPath(); g.moveTo(6, -34); g.lineTo(18, -62); g.lineWidth = 9; g.strokeStyle = TINTA; g.stroke(); g.lineWidth = 5; g.strokeStyle = "#fff3cf"; g.stroke(); g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 4; g.beginPath(); g.moveTo(-16, -26); g.lineTo(-13, 22); g.stroke();
    },
    elote(g) {
      g.beginPath(); g.moveTo(0, 30); g.lineTo(0, 60); g.lineWidth = 12; g.strokeStyle = TINTA; g.stroke(); g.lineWidth = 7; g.strokeStyle = "#e2b77a"; g.stroke();
      g.beginPath(); g.ellipse(0, -8, 22, 44, 0, 0, TAU); g.fillStyle = "#ffcf3d"; g.fill(); g.save(); g.clip(); for (let y = -50; y < 40; y += 9) for (let x = -22; x < 24; x += 9) { bola(g, x + (Math.round(y / 9) % 2 ? 4 : 0), y, 5, "#fff0a0", "#ffc933", "#d18f12"); } g.restore(); g.beginPath(); g.ellipse(0, -8, 22, 44, 0, 0, TAU); linea(g);
      [[-1, 1], [1, 1]].forEach(([s]) => { g.beginPath(); g.moveTo(s * 2, 40); g.bezierCurveTo(s * 34, 34, s * 34, 0, s * 26, -14); g.bezierCurveTo(s * 20, 10, s * 12, 20, s * 2, 40); g.closePath(); g.fillStyle = "#79bd4c"; g.fill(); linea(g, 4); });
      g.strokeStyle = "#fffef6"; g.lineWidth = 6; g.beginPath(); g.moveTo(-14, -34); g.quadraticCurveTo(0, -26, 12, -38); g.stroke(); g.fillStyle = "#d2301f"; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc((H(i, 14) - 0.5) * 32, -10 + (H(i, 15) - 0.5) * 62, 1.6, 0, TAU); g.fill(); }
    },
  };
  Object.keys(PLATILLOS).forEach(k => { COMIDA["plato-" + k] = g => {
    g.fillStyle = "#fbfaf6"; g.beginPath(); g.arc(0, 0, 54, 0, TAU); g.fill(); linea(g); const q = g.createRadialGradient(-12, -14, 10, 0, 0, 54); q.addColorStop(0, "rgba(255,255,255,0)"); q.addColorStop(1, "rgba(60,70,110,.28)"); g.fillStyle = q; g.fill();
    g.lineWidth = 4; g.strokeStyle = "#2f6fb5"; g.beginPath(); g.arc(0, 0, 47, 0, TAU); g.stroke(); g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 42.5, 0, TAU); g.stroke();
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.fillStyle = "#2f6fb5"; g.beginPath(); g.arc(Math.cos(a) * 50.5, Math.sin(a) * 50.5, 1.6, 0, TAU); g.fill(); }
    g.fillStyle = "rgba(40,40,70,.12)"; g.beginPath(); g.arc(0, 0, 38, 0, TAU); g.fill(); PLATILLOS[k](g); }; });
  const comida = k => sprite("c-" + k, 128, 128, g => { g.translate(64, 64); COMIDA[k](g); });

  const cuchillo = () => sprite("cuchillo", 200, 60, g => {
    g.translate(0, 30); g.beginPath(); g.moveTo(66, -17); g.lineTo(150, -17); g.quadraticCurveTo(186, -12, 197, 8); g.quadraticCurveTo(150, 22, 66, 17); g.closePath();
    const q = g.createLinearGradient(0, -18, 0, 20); q.addColorStop(0, "#8c98a8"); q.addColorStop(0.42, "#dfe6ee"); q.addColorStop(0.5, "#ffffff"); q.addColorStop(0.56, "#a9b5c4"); q.addColorStop(1, "#f3f7fb"); g.fillStyle = q; g.fill(); linea(g, 4);
    g.fillStyle = "#b98a3c"; g.beginPath(); g.roundRect(56, -14, 13, 28, 3); g.fill(); linea(g, 3.4);
    const m = g.createLinearGradient(0, -13, 0, 13); m.addColorStop(0, "#5a3524"); m.addColorStop(1, "#24120b"); g.fillStyle = m; g.beginPath(); g.roundRect(5, -12, 54, 24, 9); g.fill(); linea(g, 4); [17, 32, 47].forEach(x => bola(g, x, 0, 3.6, "#ffe9b0", "#c79a44", "#70501a")); });

  // la tapa plateada con su plato: los obstáculos de la mesa giratoria
  const domo = i => sprite("domo" + i % 4, 150, 150, g => {
    g.translate(75, 78); g.fillStyle = "#f7f5ef"; g.beginPath(); g.ellipse(0, 12, 66, 50, 0, 0, TAU); g.fill(); linea(g); g.lineWidth = 3.5; g.strokeStyle = "#b5893b"; g.beginPath(); g.ellipse(0, 12, 59, 44, 0, 0, TAU); g.stroke();
    g.beginPath(); g.moveTo(-48, 12); g.bezierCurveTo(-50, -62, 50, -62, 48, 12); g.bezierCurveTo(30, 31, -30, 31, -48, 12); g.closePath();
    const q = g.createLinearGradient(-48, 0, 48, 0); q.addColorStop(0, "#6f7b8c"); q.addColorStop(0.25, "#f4f8fc"); q.addColorStop(0.45, "#b7c2cf"); q.addColorStop(0.7, "#8693a4"); q.addColorStop(0.9, "#dfe7ef"); q.addColorStop(1, "#5c6675"); g.fillStyle = q; g.fill(); linea(g);
    bola(g, 0, -49, 9, "#ffeab0", "#d6a63e", "#7f5a15"); g.beginPath(); g.arc(0, -49, 9, 0, TAU); linea(g, 4); g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 6; g.beginPath(); g.moveTo(-30, -2); g.quadraticCurveTo(-29, -30, -13, -38); g.stroke();
    g.strokeStyle = ["#d9467a", "#3f9d6b", "#e08a2a", "#5a6fd0"][i % 4]; g.lineWidth = 6; g.beginPath(); g.moveTo(-46, 11); g.bezierCurveTo(-28, 29, 28, 29, 46, 11); g.stroke(); });

  /* ---------- MESA CON MANTEL (vista de arriba, 3 casillas) y su versión en ruinas ---------- */
  const mesa = i => sprite("mesa" + i % 3, 260, 270, g => {
    const c1 = ["#c9305c", "#2f8f83", "#d08a1d"][i % 3], c2 = ["#fff1ea", "#f5fff6", "#fff6dd"][i % 3]; g.translate(130, 122);
    g.fillStyle = "rgba(20,6,10,.4)"; g.beginPath(); g.ellipse(6, 22, 112, 108, 0, 0, TAU); g.fill();
    const orilla = (dy, r, k) => { g.beginPath(); for (let j = 0; j <= 96; j++) { const a = j / 96 * TAU, rr = r + Math.abs(Math.sin(a * 12)) * k; g.lineTo(Math.cos(a) * rr, dy + Math.sin(a) * rr * 0.97); } g.closePath(); };
    orilla(14, 98, 9); g.fillStyle = "#7c1b38"; if (i % 3 === 1) g.fillStyle = "#17524c"; if (i % 3 === 2) g.fillStyle = "#7d4e0d"; g.fill(); linea(g, 4.5);
    orilla(0, 97, 8); g.fillStyle = c2; g.fill(); linea(g, 4.5);
    g.save(); g.beginPath(); g.arc(0, 0, 91, 0, TAU); g.clip(); g.fillStyle = c2; g.fillRect(-100, -100, 200, 200);
    for (let x = -6; x < 6; x++) for (let y = -6; y < 6; y++) { g.globalAlpha = ((x & 1) + (y & 1)) * 0.42; g.fillStyle = c1; g.fillRect(x * 17, y * 17, 17, 17); } g.globalAlpha = 1;
    const q = g.createRadialGradient(-28, -34, 12, 0, 0, 100); q.addColorStop(0, "rgba(255,255,255,.3)"); q.addColorStop(0.6, "rgba(255,255,255,0)"); q.addColorStop(1, "rgba(50,5,25,.34)"); g.fillStyle = q; g.fillRect(-100, -100, 200, 200); g.restore();
    g.setLineDash([2, 7]); g.beginPath(); g.arc(0, 0, 92, 0, TAU); g.lineWidth = 3; g.strokeStyle = c1; g.stroke(); g.setLineDash([]);
    const platos = [["plato-pozole", -42, -30], ["plato-sushi", 44, -26], ["plato-mole", -2, 46], ["plato-pizza", 46, 34]]; platos.forEach(([k, x, y], j) => { if ((j + i) % 4 === 3) return; g.drawImage(comida(k), x - 27, y - 27, 54, 54); });
    g.drawImage(comida("agua"), -64, 18, 38, 38); bola(g, 0, -4, 9, "#fffbe6", "#f3e2b0", "#c9a75a"); g.beginPath(); g.arc(0, -4, 9, 0, TAU); linea(g, 2.6); });
  const parrilla = () => sprite("parrilla", 290, 230, g => {
    g.translate(145, 100); g.fillStyle = "rgba(0,0,0,.45)"; g.beginPath(); g.roundRect(-116, -62, 246, 168, 16); g.fill();
    let q = g.createLinearGradient(0, 40, 0, 100); q.addColorStop(0, "#7c8794"); q.addColorStop(1, "#39424d"); g.fillStyle = q; g.beginPath(); g.roundRect(-124, 30, 248, 66, 10); g.fill(); linea(g);
    for (let k = -2; k <= 2; k++) { bola(g, k * 42, 70, 11, "#f2f4f7", "#9aa5b1", "#4b545f"); g.beginPath(); g.arc(k * 42, 70, 11, 0, TAU); linea(g, 3); g.strokeStyle = "#d8232a"; g.lineWidth = 3.4; g.beginPath(); g.moveTo(k * 42, 70); g.lineTo(k * 42 + 5 * Math.cos(k), 64); g.stroke(); }
    q = g.createLinearGradient(0, -74, 0, 46); q.addColorStop(0, "#c9d2db"); q.addColorStop(1, "#808c99"); g.fillStyle = q; g.beginPath(); g.roundRect(-128, -76, 256, 122, 12); g.fill(); linea(g);
    g.save(); g.beginPath(); g.roundRect(-114, -63, 228, 96, 6); g.fillStyle = "#1a0a08"; g.fill(); g.clip(); for (let i = 0; i < 90; i++) { const x = (H(i, 21) - 0.5) * 224, y = -15 + (H(i, 22) - 0.5) * 92, r = 5 + H(i, 23) * 9; bola(g, x, y, r, H(i, 24) > 0.5 ? "#fff0a0" : "#ffb347", "#ef5a14", "rgba(90,14,4,.2)"); } g.restore();
    g.lineWidth = 6.5; for (let x = -106; x <= 108; x += 15) { g.strokeStyle = "#1d1614"; g.beginPath(); g.moveTo(x, -62); g.lineTo(x, 32); g.stroke(); g.lineWidth = 2; g.strokeStyle = "rgba(255,190,110,.65)"; g.beginPath(); g.moveTo(x - 2, -60); g.lineTo(x - 2, 30); g.stroke(); g.lineWidth = 6.5; }
    const filete = (x, y, r, s) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.beginPath(); g.moveTo(-30, 0); g.bezierCurveTo(-34, -28, 8, -32, 26, -16); g.bezierCurveTo(40, 2, 18, 26, -8, 22); g.bezierCurveTo(-24, 20, -28, 12, -30, 0); g.closePath(); g.fillStyle = "#8d3a22"; g.fill(); linea(g, 4); g.strokeStyle = "#48150a"; g.lineWidth = 4.5; for (let k = -2; k < 3; k++) { g.beginPath(); g.moveTo(k * 11 - 6, -18); g.lineTo(k * 11 + 6, 16); g.stroke(); } brillito(g, -8, -13, 9, 3.4, -0.2, 0.4); g.restore(); };
    filete(-68, -18, 0.2, 1); filete(6, -10, -0.4, 1.05); g.save(); g.translate(76, -14); g.rotate(0.8); for (let k = -1; k < 2; k++) { g.beginPath(); g.roundRect(-30, k * 16 - 6, 60, 12, 6); g.fillStyle = "#c24b2d"; g.fill(); linea(g, 3.4); brillito(g, -8, k * 16 - 2.5, 14, 1.8, 0, 0.45); } g.restore(); });

  /* ---------- LLAMA: 20 cuadros en una hoja ---------- */
  const LL = { w: 96, h: 150, n: 20 };
  const hojaLlama = () => sprite("llama", LL.w * LL.n, LL.h, g => {
    const puff = lienzo(64, 64), p = puff.getContext("2d"), q = p.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(0.4, "rgba(255,255,255,.5)"); q.addColorStop(1, "rgba(255,255,255,0)"); p.fillStyle = q; p.fillRect(0, 0, 64, 64);
    const tinte = col => { const t = lienzo(64, 64), x = t.getContext("2d"); x.drawImage(puff, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = col; x.fillRect(0, 0, 64, 64); return t; }, cols = ["#fff3b0", "#ffc94a", "#ff8a1f", "#f04410", "#9c1a08"].map(tinte);
    g.globalCompositeOperation = "lighter";
    for (let f = 0; f < LL.n; f++) { g.save(); g.beginPath(); g.rect(f * LL.w, 0, LL.w, LL.h); g.clip();
      for (let i = 0; i < 84; i++) { const k = (f / LL.n * (i % 3 ? 1 : 2) + H(i, 31)) % 1, e = k ** 1.1, x0 = (H(i, 32) + H(i, 33) - 1) * 0.34, r = LL.w * (0.13 + 0.13 * H(i, 34)) * (0.6 + 0.4 * Math.min(1, k * 4)) * (1 - k * 0.65), al = LL.h * (0.45 + 0.4 * H(i, 35)) * (1 - Math.abs(x0) * 1.5);
        g.globalAlpha = (1 - k) * Math.min(1, k * 7) * 0.34; g.drawImage(cols[Math.min(4, Math.floor(0.8 + k * 3.4 + Math.abs(x0) * 3))], f * LL.w + LL.w * (0.5 + x0 * (1 - 0.6 * e)) + Math.sin(k * 6 + i) * 8 * k - r, LL.h * 0.88 - al * e - r, r * 2, r * 2); } g.restore(); } });
  // llama parada en (x, y), w = ancho en px
  function llama(c, x, y, w, sem = 0, a = 1, alto = 1) { if (a <= 0 || w < 2) return; const f = Math.floor(performance.now() / 45 + sem * 37) % LL.n, h = w * LL.h / LL.w * alto, a0 = c.globalAlpha; c.globalAlpha = a0 * Math.min(1, a); c.drawImage(hojaLlama(), f * LL.w, 0, LL.w, LL.h, x - w / 2, y - h * 0.9, w, h); c.globalAlpha = a0; }
  const brillo = col => sprite("br" + col, 96, 96, g => { const q = g.createRadialGradient(48, 48, 0, 48, 48, 48); q.addColorStop(0, `rgba(${col},1)`); q.addColorStop(0.35, `rgba(${col},.4)`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(0, 0, 96, 96); });
  function luz(c, x, y, r, col, a = 1) { if (a <= 0) return; const o = c.globalCompositeOperation, a0 = c.globalAlpha; c.globalCompositeOperation = "lighter"; c.globalAlpha = a0 * Math.min(1, a); c.drawImage(brillo(col), x - r, y - r, r * 2, r * 2); c.globalCompositeOperation = o; c.globalAlpha = a0; }
  const humo = () => sprite("humo", 96, 96, g => { const q = g.createRadialGradient(48, 48, 4, 48, 48, 48); q.addColorStop(0, "rgba(255,255,255,.75)"); q.addColorStop(0.5, "rgba(255,255,255,.28)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 96, 96); });

  /* ---------- CHARCO DE POZOLE (3 variantes) ---------- */
  const charco = i => sprite("charco" + i % 3, 300, 280, g => {
    g.translate(150, 140); const s = i % 3, borde = (r, dy = 0) => { g.beginPath(); for (let j = 0; j <= 60; j++) { const a = j / 60 * TAU, k = 1 + 0.07 * Math.sin(a * 3 + s * 2) + 0.05 * Math.sin(a * 5 + s) + 0.03 * Math.sin(a * 9 + s * 4); g.lineTo(Math.cos(a) * r * k, dy + Math.sin(a) * r * k * 0.95); } g.closePath(); };
    borde(128, 4); g.fillStyle = "rgba(50,5,5,.45)"; g.fill(); borde(124); let q = g.createRadialGradient(-20, -26, 10, 0, 0, 128); q.addColorStop(0, "#f26a3a"); q.addColorStop(0.55, "#cf3619"); q.addColorStop(0.9, "#93190c"); q.addColorStop(1, "#6b0f08"); g.fillStyle = q; g.fill(); linea(g, 4.5, "#4f0a08");
    for (let j = 0; j < 26; j++) { const a = H(j, 40 + s) * TAU, r = Math.sqrt(H(j, 43 + s)) * 100; g.fillStyle = `rgba(255,${150 + H(j, 46) * 70 | 0},60,.34)`; g.beginPath(); g.ellipse(Math.cos(a) * r, Math.sin(a) * r, 5 + H(j, 47) * 10, 4 + H(j, 48) * 6, 0, 0, TAU); g.fill(); }
    for (let j = 0; j < 17; j++) { const a = H(j, 50 + s) * TAU, r = Math.sqrt(H(j, 53 + s)) * 98, x = Math.cos(a) * r, y = Math.sin(a) * r; g.fillStyle = "rgba(60,5,5,.4)"; g.beginPath(); g.arc(x + 2, y + 3, 9, 0, TAU); g.fill(); bola(g, x, y, 8.4, "#fffdf2", "#f3e4bd", "#c6a96c"); g.beginPath(); g.arc(x, y, 8.4, 0, TAU); linea(g, 1.8, "rgba(110,50,20,.7)"); }
    for (let j = 0; j < 4; j++) { const a = j * 1.7 + s, r = 58 + H(j, 56) * 28; g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(a); g.fillStyle = "#fffaf6"; g.beginPath(); g.ellipse(0, 0, 15, 12, 0, 0, TAU); g.fill(); linea(g, 4, "#d41f58"); g.restore(); }
    g.fillStyle = "#74c653"; for (let j = 0; j < 11; j++) { g.save(); g.translate((H(j, 57) - 0.5) * 170, (H(j, 58) - 0.5) * 160); g.rotate(H(j, 59) * 3); g.beginPath(); g.roundRect(-12, -2.4, 24, 4.8, 2.4); g.fill(); linea(g, 1.2, "#2f6d25"); g.restore(); }
    brillito(g, -44, -62, 30, 10, -0.5, 0.35); });
  const gota = () => sprite("gota", 90, 150, g => { g.beginPath(); g.moveTo(45, 4); g.bezierCurveTo(52, 60, 86, 78, 82, 108); g.bezierCurveTo(78, 140, 12, 140, 8, 108); g.bezierCurveTo(4, 78, 38, 60, 45, 4); g.closePath(); const q = g.createLinearGradient(0, 0, 0, 140); q.addColorStop(0, "#ffb08a"); q.addColorStop(0.5, "#e34a24"); q.addColorStop(1, "#97190c"); g.fillStyle = q; g.fill(); linea(g, 5); brillito(g, 28, 98, 7, 15, 0.2, 0.6); [[52, 112], [38, 122], [62, 96]].forEach(([x, y]) => bola(g, x, y, 7, "#fffdf2", "#f3e4bd", "#c6a96c")); });

  /* ---------- LOS TRES PISOS: cubren todo el coliseo (COL) a 1.5× ---------- */
  const K = 1.5;
  function pincelPiso(COL) { const w = (COL.x1 - COL.x0) * S, h = (COL.y1 - COL.y0) * S, cv = lienzo(w * K, h * K), g = cv.getContext("2d"); g.scale(K, K); return { cv, g, w, h }; }
  const granos = (g, w, h, n, cols, sem, t = 1.6) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const r = H(i, sem + 2) * t + 0.4; g.fillRect(H(i, sem) * w, H(i, sem + 1) * h, r, r); } };
  function marcoPiedra(g, x, y, w, h, t, claro, oscuro, linea1) {                                // cenefa de losetas alrededor del campo
    const loza = (a, b, c2, d, i) => { g.fillStyle = i % 2 ? claro : oscuro; g.fillRect(a, b, c2, d); g.strokeStyle = linea1; g.lineWidth = 1.6; g.strokeRect(a, b, c2, d); g.fillStyle = "rgba(255,255,255,.16)"; g.fillRect(a + 1, b + 1, c2 - 2, 2.4); g.fillStyle = "rgba(0,0,0,.14)"; g.fillRect(a + 1, b + d - 3, c2 - 2, 2.4); };
    const nx = Math.round(w / 36), ny = Math.round(h / 36); for (let i = 0; i < nx; i++) { loza(x + i * w / nx, y, w / nx, t, i); loza(x + i * w / nx, y + h - t, w / nx, t, i); } for (let i = 0; i < ny; i++) { loza(x, y + i * h / ny, t, h / ny, i); loza(x + w - t, y + i * h / ny, t, h / ny, i); } }
  const sombraOrilla = (g, x, y, w, h, t, col) => { [[x, y, t, h, 1, 0], [x + w - t, y, t, h, -1, 0], [x, y, w, t, 0, 1], [x, y + h - t, w, t, 0, -1]].forEach(([a, b, c2, d, sx, sy]) => { const q = g.createLinearGradient(sx < 0 ? a + c2 : a, sy < 0 ? b + d : b, sx ? (sx > 0 ? a + c2 : a) : a, sy ? (sy > 0 ? b + d : b) : b); q.addColorStop(0, `rgba(${col},.42)`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(a, b, c2, d); }); };
  function cochinito(g, r, col, ojo) {                                                             // emblema: hocico de marrano con cubiertos cruzados
    for (const s of [-1, 1]) { g.save(); g.rotate(s * 0.72); g.fillStyle = col; g.fillRect(-r * 0.05, -r * 1.5, r * 0.1, r * 3); if (s > 0) { for (const k of [-1, 0, 1]) g.fillRect(k * r * 0.13 - r * 0.035, -r * 1.85, r * 0.07, r * 0.45); g.fillRect(-r * 0.17, -r * 1.5, r * 0.34, r * 0.12); } else { g.beginPath(); g.moveTo(-r * 0.06, -r * 1.35); g.lineTo(-r * 0.06, -r * 1.9); g.quadraticCurveTo(r * 0.24, -r * 1.75, r * 0.1, -r * 1.3); g.fill(); } g.restore(); }
    g.fillStyle = col; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * 0.35, -r * 0.72); g.lineTo(s * r * 0.95, -r * 1.12); g.lineTo(s * r * 0.86, -r * 0.3); g.closePath(); g.fill(); } g.beginPath(); g.ellipse(0, 0, r, r * 0.88, 0, 0, TAU); g.fill();
    g.fillStyle = ojo; g.beginPath(); g.ellipse(0, r * 0.24, r * 0.44, r * 0.32, 0, 0, TAU); g.fill(); g.fillStyle = col; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * r * 0.17, r * 0.24, r * 0.09, r * 0.15, 0, 0, TAU); g.fill(); } g.fillStyle = ojo; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * 0.2, -r * 0.2); g.lineTo(s * r * 0.62, -r * 0.46); g.lineTo(s * r * 0.56, -r * 0.16); g.closePath(); g.fill(); } }

  // 0 · COLISEO: arena peinada, huellas, manchas de salsa y el emblema grabado
  function pisoColiseo(COL, PF) {
    const { cv, g, w, h } = pincelPiso(COL), x = (PF.x0 - COL.x0) * S, y = (PF.y0 - COL.y0) * S, pw = (PF.x1 - PF.x0) * S, ph = (PF.y1 - PF.y0) * S, cx = x + pw / 2, cy = y + ph / 2;
    g.fillStyle = "#a98753"; g.fillRect(0, 0, w, h); granos(g, w, h, 5000, ["#8f6f40", "#c4a06a"], 60);
    let q = g.createRadialGradient(cx, cy - 60, 60, cx, cy, 720); q.addColorStop(0, "#ecd09a"); q.addColorStop(0.6, "#d9b678"); q.addColorStop(1, "#b98f55"); g.fillStyle = q; g.fillRect(x, y, pw, ph);
    g.save(); g.beginPath(); g.rect(x, y, pw, ph); g.clip();
    for (let k = 0; k < 34; k++) { const r = 116 + k * 17; g.lineWidth = 2; g.strokeStyle = k % 2 ? "rgba(128,86,40,.17)" : "rgba(255,238,196,.25)"; g.beginPath(); for (let j = 0; j <= 90; j++) { const a = j / 90 * TAU, rr = r + Math.sin(a * 5 + k * 0.4) * 5 + Math.sin(a * 11 + k) * 2; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.stroke(); }
    granos(g, w, h, 16000, ["rgba(120,80,36,.35)", "rgba(255,244,214,.5)", "rgba(90,58,26,.28)"], 64);
    for (let i = 0; i < 46; i++) { const a = H(i, 70) * TAU, r = 130 + H(i, 71) * 430, px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r; g.save(); g.translate(px, py); g.rotate(H(i, 72) * TAU); for (const s of [-1, 1]) { g.fillStyle = "rgba(105,70,32,.34)"; g.beginPath(); g.ellipse(s * 5, 0, 4, 8, s * 0.2, 0, TAU); g.fill(); g.fillStyle = "rgba(255,240,205,.35)"; g.beginPath(); g.ellipse(s * 5, 7, 4, 2, 0, 0, TAU); g.fill(); } g.restore(); }
    for (let i = 0; i < 9; i++) { const px = x + 60 + H(i, 73) * (pw - 120), py = y + 60 + H(i, 74) * (ph - 120), r = 14 + H(i, 75) * 26; g.fillStyle = `rgba(${i % 3 ? "150,44,20" : "96,70,30"},.22)`; g.beginPath(); for (let j = 0; j <= 24; j++) { const a = j / 24 * TAU; g.lineTo(px + Math.cos(a) * r * (0.75 + 0.4 * H(j, 76 + i)), py + Math.sin(a) * r * 0.8 * (0.75 + 0.4 * H(j, 76 + i))); } g.fill(); for (let j = 0; j < 6; j++) { g.beginPath(); g.arc(px + (H(j, 90 + i) - 0.5) * r * 3.4, py + (H(j, 100 + i) - 0.5) * r * 3, 1.5 + H(j, 110) * 4, 0, TAU); g.fill(); } }
    for (let i = 0; i < 26; i++) { const px = x + H(i, 77) * pw, py = y + H(i, 78) * ph, r = 3 + H(i, 79) * 6; g.fillStyle = "rgba(70,44,20,.35)"; g.beginPath(); g.ellipse(px + 2, py + 3, r, r * 0.6, 0, 0, TAU); g.fill(); g.fillStyle = ["#a98e6b", "#8f7757", "#c9b08b"][i % 3]; g.beginPath(); g.ellipse(px, py, r, r * 0.75, H(i, 80), 0, TAU); g.fill(); g.strokeStyle = "rgba(60,36,16,.6)"; g.lineWidth = 1; g.stroke(); }
    g.restore();
    g.save(); g.translate(cx, cy); for (const [r, lw, col] of [[104, 9, "#a87b42"], [96, 2, "#f2dcae"], [112, 2, "#7d5527"]]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); } g.globalAlpha = 0.24; g.fillStyle = "#fff0cd"; g.beginPath(); g.arc(0, 0, 91, 0, TAU); g.fill(); g.globalAlpha = 0.5; g.translate(0, 7); cochinito(g, 42, "#80542a", "#e3c389"); g.restore();
    marcoPiedra(g, x, y, pw, ph, 17, "#b9aa8f", "#a5967b", "rgba(70,52,32,.7)"); sombraOrilla(g, x + 17, y + 17, pw - 34, ph - 34, 60, "70,38,14"); return cv;
  }
  // 1 · BANQUETE: duela barnizada con una mesa giratoria enorme embutida en el centro
  function pisoBanquete(COL, PF) {
    const { cv, g, w, h } = pincelPiso(COL), x = (PF.x0 - COL.x0) * S, y = (PF.y0 - COL.y0) * S, pw = (PF.x1 - PF.x0) * S, ph = (PF.y1 - PF.y0) * S, cx = x + pw / 2, cy = y + ph / 2;
    g.fillStyle = "#4a1626"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(255,200,120,.14)"; g.lineWidth = 2; for (let k = -h; k < w; k += 34) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.moveTo(k + h, 0); g.lineTo(k, h); g.stroke(); }
    g.save(); g.beginPath(); g.rect(x, y, pw, ph); g.clip(); const A = 30, T = ["#8a5330", "#7c4726", "#975e37", "#6f3e20", "#84502c"]; let n = 0;
    for (let py = y, f = 0; py < y + ph; py += A, f++) for (let px = x - (f % 3) * 46; px < x + pw; px += 138) { const i = n++; g.fillStyle = T[Math.floor(H(i, 120) * 5)]; g.fillRect(px, py, 138, A); g.strokeStyle = "rgba(45,18,6,.3)"; g.lineWidth = 1; for (let v = 0; v < 4; v++) { const yy = py + 5 + v * 6.5 + H(i, 121 + v) * 3; g.beginPath(); g.moveTo(px, yy); g.bezierCurveTo(px + 45, yy + (H(i, 125 + v) - 0.5) * 8, px + 90, yy - (H(i, 129) - 0.5) * 8, px + 138, yy); g.stroke(); }
      g.strokeStyle = "rgba(34,12,4,.75)"; g.lineWidth = 1.8; g.strokeRect(px, py, 138, A); g.fillStyle = "rgba(255,214,160,.14)"; g.fillRect(px + 1, py + 1, 136, 2); }
    const q = g.createRadialGradient(cx, cy, 120, cx, cy, 760); q.addColorStop(0, "rgba(255,196,110,.26)"); q.addColorStop(0.55, "rgba(255,170,90,.04)"); q.addColorStop(1, "rgba(30,4,14,.5)"); g.fillStyle = q; g.fillRect(x, y, pw, ph); g.restore();
    marcoPiedra(g, x, y, pw, ph, 17, "#c69a3f", "#a87a28", "rgba(70,34,8,.85)"); sombraOrilla(g, x + 17, y + 17, pw - 34, ph - 34, 70, "40,6,16"); return cv;
  }
  // 2 · COCINA INDUSTRIAL: una parrilla de 6×6 placas de acero; `viva` es la misma con las brasas al rojo
  function pisoCocina(COL, PF, viva) {
    const { cv, g, w, h } = pincelPiso(COL), x = (PF.x0 - COL.x0) * S, y = (PF.y0 - COL.y0) * S, pw = (PF.x1 - PF.x0) * S, ph = (PF.y1 - PF.y0) * S, N = 6, pw1 = pw / N, ph1 = ph / N;
    if (!viva) { g.fillStyle = "#20252c"; g.fillRect(0, 0, w, h); for (let a = 0; a < w; a += 30) for (let b = 0; b < h; b += 30) { const t = H(a, b / 30); g.fillStyle = t > 0.5 ? "#39424c" : "#323a44"; g.fillRect(a + 1, b + 1, 28, 28); g.fillStyle = "rgba(255,255,255,.06)"; g.fillRect(a + 1, b + 1, 28, 3); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const a = x + i * pw1, b = y + j * ph1, sem = i * 7 + j; g.save(); g.translate(a, b);
      if (!viva) { const q = g.createLinearGradient(0, 0, pw1, ph1); q.addColorStop(0, "#77838f"); q.addColorStop(0.5, "#57626d"); q.addColorStop(1, "#414a54"); g.fillStyle = q; g.fillRect(0, 0, pw1, ph1); g.strokeStyle = "#171b20"; g.lineWidth = 3; g.strokeRect(0, 0, pw1, ph1); g.fillStyle = "rgba(255,255,255,.16)"; g.fillRect(2, 2, pw1 - 4, 2.4);
        for (const [tx, ty] of [[9, 9], [pw1 - 9, 9], [9, ph1 - 9], [pw1 - 9, ph1 - 9]]) { bola(g, tx, ty, 3.8, "#d7dee6", "#8894a1", "#39424c"); g.strokeStyle = "#20262c"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(tx - 2.4, ty - 1.6); g.lineTo(tx + 2.4, ty + 1.6); g.stroke(); } }
      const mx = 18, my = 18, aw = pw1 - 36, ah = ph1 - 36; g.beginPath(); g.roundRect(mx, my, aw, ah, 7); g.save(); g.clip(); g.fillStyle = viva ? "#8d1c05" : "#160c0b"; g.fillRect(mx, my, aw, ah);
      for (let k = 0; k < 60; k++) { const ex = mx + H(k, 140 + sem) * aw, ey = my + H(k, 180 + sem) * ah, r = 5 + H(k, 220) * 9; if (viva) bola(g, ex, ey, r * 1.15, k % 3 ? "#fff0a0" : "#ffffff", "#ff8a1f", "rgba(220,50,8,.15)"); else bola(g, ex, ey, r, H(k, sem) > 0.8 ? "#b0401a" : "#3b2723", H(k, sem) > 0.8 ? "#5c1d10" : "#251715", "#130b0a"); }
      for (let bx = mx + 7; bx < mx + aw; bx += 13) { g.fillStyle = viva ? "#5a1406" : "#262b31"; g.fillRect(bx, my, 6, ah); g.fillStyle = viva ? "rgba(255,200,110,.9)" : "rgba(170,186,202,.6)"; g.fillRect(bx, my, 1.8, ah); } g.fillStyle = viva ? "#6e1a08" : "#30363d"; for (const t of [0.33, 0.66]) g.fillRect(mx, my + ah * t - 3, aw, 6); g.restore();
      g.beginPath(); g.roundRect(mx, my, aw, ah, 7); g.strokeStyle = viva ? "#ffb44d" : "#14181c"; g.lineWidth = 2.6; g.stroke(); g.restore(); }
    if (viva) return cv;
    for (let i = 0; i < 24; i++) { const px = x + H(i, 240) * pw, py = y + H(i, 241) * ph; g.fillStyle = `rgba(${i % 2 ? "20,12,6" : "120,46,16"},.2)`; g.beginPath(); g.ellipse(px, py, 14 + H(i, 242) * 40, 9 + H(i, 243) * 22, H(i, 244) * 3, 0, TAU); g.fill(); }
    const franja = (a, b, c2, d, hor) => { g.save(); g.beginPath(); g.rect(a, b, c2, d); g.clip(); g.fillStyle = "#e8b21c"; g.fillRect(a, b, c2, d); g.fillStyle = "#16181b"; for (let k = -d; k < (hor ? c2 : d) + 40; k += 34) { g.beginPath(); if (hor) { g.moveTo(a + k, b + d); g.lineTo(a + k + 17, b + d); g.lineTo(a + k + 17 + d, b); g.lineTo(a + k + d, b); } else { g.moveTo(a, b + k); g.lineTo(a, b + k + 17); g.lineTo(a + c2, b + k + 17 + c2); g.lineTo(a + c2, b + k + c2); } g.fill(); } g.restore(); g.strokeStyle = "#101215"; g.lineWidth = 2; g.strokeRect(a, b, c2, d); };
    franja(x, y, pw, 15, true); franja(x, y + ph - 15, pw, 15, true); franja(x, y, 15, ph, false); franja(x + pw - 15, y, 15, ph, false); sombraOrilla(g, x + 15, y + 15, pw - 30, ph - 30, 70, "10,6,10"); return cv;
  }

  /* ---------- LA MESA GIRATORIA (R casillas de radio): tela de cuadros o acero ---------- */
  function disco(R, acero) {
    const r = R * S, cv = lienzo(r * 2 * K, r * 2 * K), g = cv.getContext("2d"); g.scale(K, K); g.translate(r, r);
    const aro = (a, col) => { g.fillStyle = col; g.beginPath(); g.arc(0, 0, a, 0, TAU); g.fill(); };
    if (acero) { aro(r, "#1c2127"); let q = g.createConicGradient ? g.createConicGradient(0, 0, 0) : null; if (q) { for (let i = 0; i <= 12; i++) q.addColorStop(i / 12, i % 2 ? "#9aa6b3" : "#66717d"); g.fillStyle = q; } else g.fillStyle = "#808b97"; g.beginPath(); g.arc(0, 0, r - 5, 0, TAU); g.fill();
      g.save(); g.beginPath(); g.arc(0, 0, r - 6, 0, TAU); g.arc(0, 0, r - 26, 0, TAU, true); g.clip(); for (let i = 0; i < 72; i++) { g.fillStyle = i % 2 ? "#e8b21c" : "#17191c"; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, i / 72 * TAU, (i + 1) / 72 * TAU); g.fill(); } g.restore();
      for (let k = 0; k < 60; k++) { g.strokeStyle = k % 2 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.09)"; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 60 + k * (r - 96) / 60, H(k, 250) * TAU, H(k, 250) * TAU + 4); g.stroke(); }
      for (let i = 0; i < 8; i++) { g.save(); g.rotate(i / 8 * TAU); g.fillStyle = "rgba(20,24,28,.55)"; g.fillRect(86, -3, r - 120, 6); g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(86, -3, r - 120, 1.6); for (let k = 0; k < 4; k++) bola(g, 110 + k * (r - 160) / 3, 0, 6, "#e7edf3", "#8f9ba8", "#3b444e"); g.restore(); }
      [r - 5, r - 26, 84].forEach(a => { g.beginPath(); g.arc(0, 0, a, 0, TAU); linea(g, 3, "#14181c"); }); aro(78, "#39424c"); g.save(); g.translate(0, 6); cochinito(g, 34, "#d7dee6", "#39424c"); g.restore(); return cv; }
    aro(r, "#2f1206"); const q = g.createRadialGradient(0, 0, r * 0.9, 0, 0, r); q.addColorStop(0, "#7a421c"); q.addColorStop(0.5, "#c1803c"); q.addColorStop(1, "#6a3613"); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r - 4, 0, TAU); g.fill();
    for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; bola(g, Math.cos(a) * (r - 17), Math.sin(a) * (r - 17), 4.6, "#fff0bf", "#dda93e", "#80571a"); }
    g.save(); g.beginPath(); for (let j = 0; j <= 240; j++) { const a = j / 240 * TAU, rr = r - 34 + Math.abs(Math.sin(a * 24)) * 7; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fillStyle = "#f5ead6"; g.fill(); linea(g, 3, "#3a1510"); g.restore();
    g.save(); g.beginPath(); g.arc(0, 0, r - 46, 0, TAU); g.clip(); g.fillStyle = "#8e2a45"; g.fillRect(-r, -r, r * 2, r * 2); const c = 40; for (let i = -Math.ceil(r / c); i < r / c; i++) for (let j = -Math.ceil(r / c); j < r / c; j++) { const t = (i & 1) + (j & 1); if (!t) continue; g.fillStyle = t === 2 ? "#5d1229" : "#751d37"; g.fillRect(i * c, j * c, c, c); }
    g.globalAlpha = 0.1; g.strokeStyle = "#fff"; g.lineWidth = 1; for (let k = -r; k < r; k += 5) { g.beginPath(); g.moveTo(k, -r); g.lineTo(k, r); g.moveTo(-r, k); g.lineTo(r, k); g.stroke(); } g.globalAlpha = 1;
    for (let i = 0; i < 10; i++) { const a = H(i, 260) * TAU, d = 110 + H(i, 261) * (r - 190), px = Math.cos(a) * d, py = Math.sin(a) * d; g.fillStyle = i % 2 ? "rgba(255,190,90,.16)" : "rgba(30,0,8,.24)"; g.beginPath(); for (let j = 0; j <= 20; j++) { const b = j / 20 * TAU, rr = (12 + H(i, 262) * 20) * (0.7 + 0.5 * H(j, 263 + i)); g.lineTo(px + Math.cos(b) * rr, py + Math.sin(b) * rr); } g.fill(); } g.restore();
    for (const [a, w2, col] of [[r - 46, 4, "#e6b84e"], [r - 60, 1.6, "#e6b84e"], [r * 0.56, 2.4, "rgba(230,184,78,.7)"]]) { g.beginPath(); g.arc(0, 0, a, 0, TAU); linea(g, w2, col); }
    for (let i = 0; i < 16; i++) { g.save(); g.rotate(i / 16 * TAU); g.translate(r * 0.56, 0); g.fillStyle = "#e6b84e"; g.beginPath(); g.moveTo(-9, 0); g.lineTo(0, -5); g.lineTo(9, 0); g.lineTo(0, 5); g.fill(); g.restore(); }
    aro(88, "#2f1206"); aro(83, "#a86a2c"); for (let k = 0; k < 9; k++) { g.strokeStyle = "rgba(60,24,6,.35)"; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 12 + k * 8, 0, TAU); g.stroke(); } g.beginPath(); g.arc(0, 0, 83, 0, TAU); linea(g, 4, "#e6b84e"); g.save(); g.translate(0, 7); cochinito(g, 38, "#4d210a", "#d99a4c"); g.restore(); return cv;
  }

  /* ---------- LA PANZA: piso (óvalo) y la pared de carne que tapa todo lo demás ---------- */
  function panzaPiso(rx, ry) {
    const w = rx * 2 * S, h = ry * 2 * S, cv = lienzo(w * K, h * K), g = cv.getContext("2d"); g.scale(K, K); g.translate(w / 2, h / 2); g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU); g.clip();
    const q = g.createRadialGradient(0, -20, 30, 0, 0, w / 2); q.addColorStop(0, "#f28a96"); q.addColorStop(0.5, "#d05369"); q.addColorStop(0.85, "#8f2742"); q.addColorStop(1, "#5c1230"); g.fillStyle = q; g.fillRect(-w / 2, -h / 2, w, h);
    for (let k = 0; k < 13; k++) { const yy = -h / 2 + (k + 0.5) * h / 13; for (const [o, col, lw] of [[3, "rgba(90,12,36,.5)", 9], [0, "rgba(255,170,178,.45)", 5]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let x = -w / 2; x <= w / 2; x += 12) g.lineTo(x, yy + o + Math.sin(x * 0.022 + k * 1.7) * 13 + Math.sin(x * 0.06 + k) * 4); g.stroke(); } }
    g.lineCap = "round"; for (let i = 0; i < 15; i++) { let x = (H(i, 270) - 0.5) * w, y = (H(i, 271) - 0.5) * h, a = H(i, 272) * TAU; g.strokeStyle = i % 2 ? "rgba(122,20,70,.5)" : "rgba(80,40,120,.34)"; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { a += (H(i * 10 + k, 273) - 0.5) * 1.3; x += Math.cos(a) * 22; y += Math.sin(a) * 18; g.lineTo(x, y); } g.lineWidth = 3.4 - (i % 3) * 0.8; g.stroke(); }
    for (let i = 0; i < 60; i++) brillito(g, (H(i, 274) - 0.5) * w, (H(i, 275) - 0.5) * h, 3 + H(i, 276) * 9, 1.6 + H(i, 277) * 2.6, -0.3, 0.2 + H(i, 278) * 0.2); return cv;
  }
  function panzaPared(rx, ry) {                                                                    // 60×42 casillas, con el hueco del óvalo en medio
    const w = 60 * S, h = 42 * S, k = 0.8, cv = lienzo(w * k, h * k), g = cv.getContext("2d"); g.scale(k, k); g.translate(w / 2, h / 2); g.fillStyle = "#2c0719"; g.fillRect(-w / 2, -h / 2, w, h);
    for (let i = 22; i >= 0; i--) { const t = i / 22, a = rx * S + 4 + t * 880, b = ry * S + 4 + t * 720; g.beginPath(); for (let j = 0; j <= 150; j++) { const an = j / 150 * TAU, o = 1 + (0.018 * Math.sin(an * 14 + i * 1.3) + 0.012 * Math.sin(an * 23 + i * 2.1)) * (0.4 + t); g.lineTo(Math.cos(an) * a * o, Math.sin(an) * b * o); } g.closePath(); const f = 1 - t; g.fillStyle = `rgb(${52 + 130 * f * f | 0},${10 + 40 * f * f | 0},${32 + 44 * f * f | 0})`; g.fill(); g.lineWidth = 5; g.strokeStyle = `rgba(255,150,170,${0.08 + 0.32 * f * f})`; g.stroke(); g.lineWidth = 9; g.strokeStyle = "rgba(30,0,16,.2)"; g.stroke(); }
    for (let i = 0; i < 110; i++) { const an = H(i, 280) * TAU, o = 1.03 + H(i, 281) * 0.5; brillito(g, Math.cos(an) * rx * S * o, Math.sin(an) * ry * S * o, 5 + H(i, 282) * 14, 2.2 + H(i, 283) * 3, an, 0.12 + 0.16 * H(i, 284)); }
    g.globalCompositeOperation = "destination-out"; g.beginPath(); g.ellipse(0, 0, rx * S, ry * S, 0, 0, TAU); g.fill(); g.globalCompositeOperation = "source-over"; g.beginPath(); g.ellipse(0, 0, rx * S, ry * S, 0, 0, TAU); linea(g, 7, "#3c0a20"); g.beginPath(); g.ellipse(0, 0, rx * S + 7, ry * S + 7, 0, 0, TAU); linea(g, 4, "rgba(255,170,185,.55)"); return cv;
  }
  const ulcera = () => sprite("ulcera", 190, 170, g => {
    g.translate(95, 95); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * 34, Math.sin(a) * 28); g.quadraticCurveTo(Math.cos(a + 0.2) * 62, Math.sin(a + 0.2) * 50, Math.cos(a) * (72 + 10 * H(i, 290)), Math.sin(a) * (54 + 8 * H(i, 291))); g.lineWidth = 15; g.strokeStyle = TINTA; g.lineCap = "round"; g.stroke(); g.lineWidth = 8; g.strokeStyle = "#b93a62"; g.stroke(); }
    bola(g, 0, 0, 52, "#fffbd0", "#ffc531", "#c2560f"); g.beginPath(); g.arc(0, 0, 52, 0, TAU); linea(g, 6); g.strokeStyle = "rgba(170,60,10,.65)"; g.lineWidth = 3.4; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.4; g.beginPath(); g.moveTo(Math.cos(a) * 49, Math.sin(a) * 49); g.quadraticCurveTo(Math.cos(a + 0.4) * 34, Math.sin(a + 0.4) * 34, Math.cos(a + 0.1) * 20, Math.sin(a + 0.1) * 20); g.stroke(); }
    g.font = '400 30px ArchivoP3,"Arial Black",sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 8; g.strokeStyle = "#fff6cf"; g.strokeText("2x1", 0, 2); g.fillStyle = "#c21738"; g.fillText("2x1", 0, 2); brillito(g, -20, -28, 12, 6, -0.6, 0.8); });

  /* ---------- EL SELLO DE «2x1» ---------- */
  const sello = () => sprite("sello", 620, 420, g => {
    g.translate(310, 205); g.rotate(-0.1); const pico = (r, col, lw) => { g.beginPath(); for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, rr = (i % 2 ? 0.84 : 1) * r; g.lineTo(Math.cos(a) * rr * 1.42, Math.sin(a) * rr); } g.closePath(); g.fillStyle = col; g.fill(); if (lw) linea(g, lw); };
    g.save(); g.translate(9, 12); pico(186, "rgba(20,0,8,.5)"); g.restore(); pico(186, "#e11d48", 8); pico(166, "#ffd21f"); pico(152, "#ffe873");
    g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.font = 'italic 400 168px ArchivoP3,"Arial Black",Impact,sans-serif'; g.lineWidth = 26; g.strokeStyle = TINTA; g.strokeText("2x1", 0, -18); g.lineWidth = 13; g.strokeStyle = "#fff"; g.strokeText("2x1", 0, -18); const q = g.createLinearGradient(0, -90, 0, 60); q.addColorStop(0, "#ff5b6e"); q.addColorStop(1, "#c00f35"); g.fillStyle = q; g.fillText("2x1", 0, -18);
    g.fillStyle = TINTA; g.beginPath(); g.roundRect(-176, 66, 352, 48, 8); g.fill(); g.font = 'italic 400 31px ArchivoP3,"Arial Black",Impact,sans-serif'; g.fillStyle = "#ffe873"; g.fillText("¡AHORA AL REVÉS!", 0, 92); });

  /* ---------- PÚBLICO: mismo lugar y colores, pero con brazos, pelo y cara ---------- */
  const PELOS = ["#2b1a12", "#4a2c18", "#111016", "#7a4a22", "#c9a26a"];
  const espectador = (ropa, piel, pelo, pose) => sprite(`e${ropa}${piel}${pelo}${pose}`, 60, 84, g => {
    g.scale(2, 2); g.translate(15, 40); const L = (w = 1.8) => linea(g, w, "#241016"); g.fillStyle = ropa;
    const brazo = (s, dx, dy) => { g.beginPath(); g.moveTo(s * 5, -12); g.lineTo(s * dx, dy); g.lineWidth = 5.4; g.strokeStyle = "#241016"; g.lineCap = "round"; g.stroke(); g.lineWidth = 3; g.strokeStyle = ropa; g.stroke(); g.fillStyle = piel; g.beginPath(); g.arc(s * dx, dy, 2, 0, TAU); g.fill(); g.lineWidth = 1; g.strokeStyle = "#241016"; g.stroke(); };
    if (pose === 1) { brazo(-1, 9, -27); brazo(1, 9, -27); } else if (pose === 2) { brazo(-1, 8, -8); brazo(1, 10, -22); } else { brazo(-1, 7.6, -4); brazo(1, 7.6, -4); }
    g.fillStyle = ropa; g.beginPath(); g.roundRect(-6, -14, 12, 15, 4); g.fill(); L(); g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(-4, -12.5, 2.6, 10);
    g.fillStyle = piel; g.beginPath(); g.arc(0, -19, 5.6, 0, TAU); g.fill(); L(); g.fillStyle = PELOS[pelo]; g.beginPath(); g.arc(0, -20, 5.8, Math.PI * 0.98, Math.PI * 2.02); if (pelo % 2) g.quadraticCurveTo(7.5, -14, 5, -13); g.closePath(); g.fill(); L(1.2);
    g.fillStyle = "#1c0d12"; g.fillRect(-2.7, -19, 1.5, 2); g.fillRect(1.2, -19, 1.5, 2); if (pose === 1) { g.beginPath(); g.arc(0, -16.2, 1.9, 0, Math.PI); g.fill(); } else if (pose === 2) { g.beginPath(); g.arc(0, -15, 1.7, Math.PI, 0); g.lineWidth = 1; g.strokeStyle = "#1c0d12"; g.stroke(); } else g.fillRect(-1.4, -16, 2.8, 1); });

  /* Todo el público en UNA hoja: son cientos y copiar un lienzo por persona es lentísimo sin tarjeta gráfica.
     Se arma por pedacitos y sólo se usa ya completa (cambiarla a medio dibujar obliga a copiarla entera). */
  const PW = 44, PH = 62, COLS = 32; let hojaPub = null;
  function preparaPublico(ids) {                                                                 // ids: [[ropa, piel, pelo, pose], …] sin repetir
    const cv = lienzo(COLS * (PW + 2), Math.ceil(ids.length / COLS) * (PH + 2)), g = cv.getContext("2d"), de = new Map(); g.imageSmoothingQuality = "high"; let i = 0;
    const tanda = () => { for (let n = 0; n < 40 && i < ids.length; n++, i++) { const x = (i % COLS) * (PW + 2) + 1, y = (i / COLS | 0) * (PH + 2) + 1; g.drawImage(espectador(...ids[i]), x, y, PW, PH); de.set(ids[i].join(""), [x, y]); } if (i < ids.length) setTimeout(tanda, 16); else hojaPub = { cv, de }; };
    tanda();
  }
  function pintaEspectador(c, ropa, piel, pelo, pose, x, y, w, h) {
    const q = hojaPub && hojaPub.de.get(ropa + piel + pelo + pose);
    if (q) c.drawImage(hojaPub.cv, q[0], q[1], PW, PH, x, y, w, h); else c.drawImage(espectador(ropa, piel, pelo, pose), x, y, w, h);
  }
  window.BanqueteArte = { pintaEspectador, preparaPublico, S, K, H, TINTA, lienzo, sprite, linea, bola, brillito, comida, cuchillo, domo, mesa, parrilla, llama, hojaLlama, luz, humo, charco, gota, pisoColiseo, pisoBanquete, pisoCocina, disco, panzaPiso, panzaPared, ulcera, sello, espectador, PELOS: PELOS.length };
})();
