/* =====================================================================================================
   🎬 LUIGI DESPIERTA — cutscene de 24 s cuando Luigi entra en su segunda fase (la abre mapa.js).
   Parodia de la escena de Todo vs Mahito (JJK S2): llega Luigi de noche, se le cae el relicario, se abre entre flores,
   tú dices «¿Eh?», el relicario se te refleja en el ojo y luego… la imaginación de Luigi: él y su carro (que en paz
   descanse) posando, el guiño y las pistolitas con corazones.
   Se dibuja en coordenadas de 640×360 y se escala a la pantalla (cubre todo). Todo va con el segundo T.
     · ESCENAS: [desde, hasta, función(t local, p 0..1, T)].
   Uso: CineLuigi.iniciar({ dibujarAvatar, luigi, jugador, volumen (0..1), audio (opcional: url de una rola), alTerminar(saltada) }).
   ===================================================================================================== */
(() => {
  "use strict";
  const FIN = 24.2, W = 640, H = 360, TAU = Math.PI * 2, ROLA_EN = 3.75;   // ROLA_EN: segundo en que se rompe el collar y entra la rola
  let O = null, cv = null, g = null, raf = 0, t0 = 0, ac = null, rola = null, rolaYa = false, alTecla = null, fuera = null;
  const lerp = (a, b, p) => a + (b - a) * p, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const suave = p => p * p * (3 - 2 * p), sale = p => 1 - (1 - p) * (1 - p) * (1 - p);
  const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const av = (ap, x, y, esc, o = {}) => { try { O.dibujarAvatar(g, ap, Object.assign({ x, y, esc, dir: "down" }, o)); } catch (e) {} };
  const cabeza = (ap, cx, cy, esc, o) => av(ap, cx, cy + 38.2 * esc, esc, o);   // (la cabeza del avatar está 38.2 u arriba de los pies)

  // ---------- piezas ----------
  function noche(t) {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#07060d"); gr.addColorStop(0.42, "#121019"); gr.addColorStop(0.43, "#1c1d17"); gr.addColorStop(1, "#2b2a22");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = "#0b0a12"; for (let i = 0; i < 22; i++) { const x = i * 31 - 10, h = 20 + hash(i) * 50; g.fillRect(x, 150 - h, 24, h); }   // la ciudad
    for (let i = 0; i < 40; i++) { if (hash(i * 3.3) > 0.55) { g.fillStyle = hash(i) > 0.5 ? "rgba(250,204,21,.5)" : "rgba(147,197,253,.4)"; g.fillRect(i * 16 + 4, 120 + hash(i * 7) * 25, 3, 3); } }
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${60 + hash(i) * 30},${60 + hash(i * 2) * 20},40,.5)`; g.fillRect(hash(i * 5) * W, 160 + hash(i * 9) * 200, 6, 2); }   // pasto
  }
  function flores(t, k = 1) {                                          // fondo de flores rosas desenfocadas
    g.fillStyle = "#f6c1d8"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) {
      const x = (hash(i) * W * 1.2 - 40 + t * 6 * (hash(i * 2) - 0.5)) , y = hash(i * 3) * H, r = 22 + hash(i * 4) * 48;
      const verde = hash(i * 5) > 0.78, gr = g.createRadialGradient(x, y, 0, x, y, r);
      const c1 = verde ? "rgba(120,200,90," : hash(i * 6) > 0.5 ? "rgba(255,120,170," : "rgba(255,235,240,";
      gr.addColorStop(0, c1 + (0.9 * k) + ")"); gr.addColorStop(0.6, c1 + (0.55 * k) + ")"); gr.addColorStop(1, c1 + "0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
  }
  function destellos(t, n, col = "#fff", zona = [0, 0, W, H]) {
    for (let i = 0; i < n; i++) {
      const f = (t * (0.6 + hash(i) * 0.8) + hash(i * 9)) % 1, x = zona[0] + hash(i * 2.1) * zona[2], y = zona[1] + hash(i * 4.7) * zona[3], s = Math.sin(f * Math.PI) * (3 + hash(i) * 5);
      g.save(); g.globalAlpha = Math.sin(f * Math.PI); g.fillStyle = col; g.translate(x, y);
      g.beginPath(); g.moveTo(0, -s * 2); g.lineTo(s * 0.35, -s * 0.35); g.lineTo(s * 2, 0); g.lineTo(s * 0.35, s * 0.35); g.lineTo(0, s * 2); g.lineTo(-s * 0.35, s * 0.35); g.lineTo(-s * 2, 0); g.lineTo(-s * 0.35, -s * 0.35); g.fill();
      g.restore();
    }
  }
  function aberracion(k = 1) {                                         // orillas con «chromatic aberration» y viñeta
    g.save(); g.globalCompositeOperation = "screen"; g.lineWidth = 10;
    g.strokeStyle = `rgba(255,0,120,${0.25 * k})`; g.strokeRect(-2, -2, W + 4, H + 4);
    g.strokeStyle = `rgba(0,220,255,${0.22 * k})`; g.strokeRect(6, 6, W - 12, H - 12); g.restore();
    const v = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, `rgba(0,0,0,${0.45 * k})`);
    g.fillStyle = v; g.fillRect(0, 0, W, H);
  }
  function subt(txt) {
    g.font = "600 15px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = 4; g.strokeStyle = "rgba(0,0,0,.85)"; g.strokeText(txt, W / 2, H - 26); g.fillStyle = "#fff"; g.fillText(txt, W / 2, H - 26);
  }
  function rotulos() {                                                 // «Imaginación de Luigi» y la rola (como en el anime)
    g.save(); g.textBaseline = "top"; g.textAlign = "left"; g.font = "700 10px system-ui, sans-serif";
    g.lineWidth = 3; g.strokeStyle = "rgba(0,0,0,.6)"; g.fillStyle = "#fff";
    g.strokeText("※ルイージのイメージです", 10, 8); g.fillText("※ルイージのイメージです", 10, 8);
    g.strokeText("*Imaginación de Luigi", 10, 21); g.fillText("*Imaginación de Luigi", 10, 21);
    g.textAlign = "right"; g.textBaseline = "bottom"; g.font = "700 10px system-ui, sans-serif";
    g.strokeText("Carrito-chan - «Pérdida☆TOTAL»", W - 10, H - 22); g.fillText("Carrito-chan - «Pérdida☆TOTAL»", W - 10, H - 22);
    g.strokeText("カーちゃん『全損☆JUMPING!』", W - 10, H - 9); g.fillText("カーちゃん『全損☆JUMPING!』", W - 10, H - 9);
    g.restore();
  }
  function fotoCarro(x, y, w, h) {                                     // foto: su carro cuando todavía servía
    const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, "#fde68a"); gr.addColorStop(1, "#fb923c"); g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.save(); g.translate(x + w / 2, y + h * 0.62); const e = w / 60;
    g.fillStyle = "#dc2626"; g.beginPath(); g.roundRect(-26 * e, -9 * e, 52 * e, 16 * e, 5 * e); g.fill();
    g.beginPath(); g.roundRect(-15 * e, -19 * e, 30 * e, 12 * e, 4 * e); g.fill();
    g.fillStyle = "#bae6fd"; g.fillRect(-11 * e, -16 * e, 9 * e, 7 * e); g.fillRect(2 * e, -16 * e, 9 * e, 7 * e);
    g.fillStyle = "#111"; g.beginPath(); g.arc(-15 * e, 8 * e, 5.5 * e, 0, TAU); g.arc(15 * e, 8 * e, 5.5 * e, 0, TAU); g.fill();
    g.fillStyle = "#fff"; g.font = `900 ${7 * e}px system-ui`; g.textAlign = "center"; g.fillText("♥", 0, -27 * e);
    g.restore();
  }
  function fotoSwitch(x, y, w, h) {                                    // foto: él jugando Mario Kart, feliz
    g.fillStyle = "#e0f2fe"; g.fillRect(x, y, w, h);
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    cabeza(O.luigi, x + w / 2, y + h * 0.42, w / 34, { cierra: true });
    const e = w / 60; g.translate(x + w / 2, y + h * 0.86);
    g.fillStyle = "#ef4444"; g.fillRect(-26 * e, -8 * e, 10 * e, 16 * e); g.fillStyle = "#3b82f6"; g.fillRect(16 * e, -8 * e, 10 * e, 16 * e);
    g.fillStyle = "#1f2937"; g.fillRect(-16 * e, -8 * e, 32 * e, 16 * e); g.fillStyle = "#4ade80"; g.fillRect(-13 * e, -6 * e, 26 * e, 12 * e);
    g.restore();
  }
  function relicario(x, y, esc, abre, ang, brillo = 0) {             // el relicario de metal con dos fotos
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(esc, esc);
    g.strokeStyle = "#111"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -46); g.quadraticCurveTo(-30, -120, -90, -160); g.stroke();   // el cordón
    g.fillStyle = "#cbd5e1"; g.beginPath(); g.arc(0, -46, 5, 0, TAU); g.fill();
    const hoja = (lado) => {                                           // lado -1 izquierda, 1 derecha
      const a = lado < 0 ? abre : 0, sx = lado < 0 ? -Math.cos(a * Math.PI) : 1;   // cerrada: tapa la foto derecha · abierta: queda a la izquierda (detrás de la foto del carro)
      g.save(); g.scale(sx === 0 ? 0.001 : sx, 1);
      const gr = g.createLinearGradient(0, -40, lado * 40, 40); gr.addColorStop(0, "#f1f5f9"); gr.addColorStop(0.5, "#64748b"); gr.addColorStop(1, "#334155");
      g.fillStyle = gr; g.beginPath(); g.roundRect(lado < 0 ? -36 : 0, -40, 36, 78, 5); g.fill();
      g.strokeStyle = "#0f172a"; g.lineWidth = 1.5; g.stroke();
      g.restore();
    };
    hoja(1); if (abre > 0.5) hoja(-1);
    if (abre > 0.15) { g.save(); g.globalAlpha = cl((abre - 0.15) / 0.5); fotoSwitch(4, -34, 28, 66); g.restore(); }
    if (abre > 0.55) { g.save(); g.globalAlpha = cl((abre - 0.55) / 0.4); fotoCarro(-32, -34, 28, 66); g.restore(); }
    if (abre <= 0.5) hoja(-1);
    if (brillo > 0) { g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(255,255,255,${0.35 * brillo})`; g.fillRect(-36, -40, 72, 78); g.globalCompositeOperation = "source-over"; }
    g.restore();
  }
  function carrito(x, y, esc, guino = 0, cierra = false, rubor = 1) { // «Carrito-chan»: su carro, versión idol (faros con pestañas)
    g.save(); g.translate(x, y); g.scale(esc, esc);
    g.fillStyle = "#dc2626"; g.beginPath(); g.roundRect(-60, -20, 120, 46, 16); g.fill();
    g.fillStyle = "#b91c1c"; g.beginPath(); g.roundRect(-38, -48, 76, 34, 14); g.fill();
    g.fillStyle = "#bae6fd"; g.beginPath(); g.roundRect(-30, -42, 60, 22, 8); g.fill();
    g.fillStyle = "#fef3c7"; g.strokeStyle = "#111"; g.lineWidth = 2;
    [[-34, 1, 0], [34, 1, 1]].forEach(([fx, fy, i]) => {
      const cerrado = cierra || (i === 1 && guino > 0.5);
      if (cerrado) { g.beginPath(); g.arc(fx, fy + 2, 11, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      else { g.beginPath(); g.arc(fx, fy, 12, 0, TAU); g.fill(); g.stroke(); g.fillStyle = "#3b2314"; g.beginPath(); g.arc(fx, fy + 1, 6.5, 0, TAU); g.fill();
        g.fillStyle = "#fff"; g.beginPath(); g.arc(fx + 2.5, fy - 2, 2.4, 0, TAU); g.fill(); g.fillStyle = "#fef3c7"; }
      g.beginPath(); for (let k = 0; k < 3; k++) { g.moveTo(fx - 8 + k * 6, fy - 11); g.lineTo(fx - 11 + k * 6, fy - 18); } g.stroke();   // pestañas
    });
    g.fillStyle = `rgba(244,114,182,${0.7 * rubor})`; g.beginPath(); g.ellipse(-36, 18, 9, 4, 0, 0, TAU); g.ellipse(36, 18, 9, 4, 0, 0, TAU); g.fill();
    g.strokeStyle = "#111"; g.lineWidth = 2; g.beginPath(); g.arc(0, 12, 7, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();   // sonrisita (la defensa)
    g.fillStyle = "#f472b6"; g.beginPath(); g.moveTo(28, -50); g.lineTo(46, -64); g.lineTo(46, -40); g.closePath(); g.moveTo(28, -50); g.lineTo(10, -64); g.lineTo(10, -40); g.closePath(); g.fill();   // moño
    g.fillStyle = "#111"; g.beginPath(); g.arc(-38, 28, 11, 0, TAU); g.arc(38, 28, 11, 0, TAU); g.fill();
    g.restore();
  }
  function corazones(t, n) {
    for (let i = 0; i < n; i++) {
      const x = hash(i) * W, y = (hash(i * 3) * H - t * (12 + hash(i * 2) * 25)) % H, yy = y < -30 ? y + H + 60 : y, s = 10 + hash(i * 4) * 22;
      g.save(); g.translate(x, yy); g.rotate(Math.sin(t * 2 + i) * 0.2); g.fillStyle = hash(i * 7) > 0.5 ? "#f43f5e" : "#f9a8d4";
      g.beginPath(); g.moveTo(0, s * 0.35); g.bezierCurveTo(-s, -s * 0.3, -s * 0.45, -s, 0, -s * 0.45); g.bezierCurveTo(s * 0.45, -s, s, -s * 0.3, 0, s * 0.35); g.fill();
      g.restore();
    }
  }
  function lineasVel(t, col = "rgba(255,255,255,.6)", n = 30) {
    g.save(); g.strokeStyle = col; g.lineWidth = 2;
    for (let i = 0; i < n; i++) { const a = hash(i) * TAU, r0 = 140 + ((t * 600 + hash(i * 3) * 300) % 300); g.beginPath();
      g.moveTo(W / 2 + Math.cos(a) * r0, H / 2 + Math.sin(a) * r0); g.lineTo(W / 2 + Math.cos(a) * (r0 + 80), H / 2 + Math.sin(a) * (r0 + 80)); g.stroke(); }
    g.restore();
  }
  function barrido(p, col) {                                           // transición de latigazo
    g.save(); g.fillStyle = col; for (let i = 0; i < 12; i++) { const y = i * 30, d = (p * 2 - hash(i)) * W * 1.4; g.fillRect(-W + d, y, W, 31); } g.restore();
  }

  // ---------- escenas ----------
  const ESCENAS = [
    [0, 3.3, (t) => {                                                  // 1) noche: Luigi ya está ahí parado, la cámara se le acerca
      const z = 1 + t * 0.04; g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2 + Math.sin(t * 2) * 3, -H / 2); noche(t);
      av(O.luigi, 330, 250, 2.6, { dir: "down", cierra: t < 1.6 || (t > 2.4 && t < 2.55) });
      g.strokeStyle = "rgba(132,204,22,.8)"; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); for (let s = 0; s < 10; s++) g.lineTo(316 + k * 14 + Math.sin(s + t * 6 + k) * 3, 160 - s * 5 - (t * 20) % 15); g.stroke(); }
      g.restore(); aberracion(0.6);
    }],
    [3.3, 4.6, (t) => {                                                // 2) toma baja: sus pies… y se le cae el relicario
      noche(t); g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(0, 0, W, H);
      const paso = sale(cl(t / 0.5));
      g.fillStyle = "#4b4a3a"; g.fillRect(150, -40, 70, 290 - 40 * paso); g.fillRect(260, -40, 70, 260);
      g.fillStyle = "#111"; g.beginPath(); g.ellipse(190, 260 - 40 * paso, 55, 18, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(300, 230, 55, 18, 0, 0, TAU); g.fill();
      const q = cl((t - 0.4) / 0.6), ry = lerp(-40, 280, q * q) - (q >= 1 ? Math.abs(Math.sin((t - 1) * 14)) * 12 * Math.max(0, 1 - (t - 1) * 3) : 0);
      relicario(470, ry, 0.9, 0, Math.sin(t * 5) * 0.2);
      if (t > 0.4 && t < 0.75) { const k = (t - 0.4) / 0.35; g.save(); g.globalAlpha = 1 - k; g.strokeStyle = "#fef08a"; g.lineWidth = 3;   // ¡se revienta el collar!
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.moveTo(470 + Math.cos(a) * 10 * k, 20 + Math.sin(a) * 10 * k); g.lineTo(470 + Math.cos(a) * (20 + 50 * k), 20 + Math.sin(a) * (20 + 50 * k)); g.stroke(); }
        g.restore(); }
      aberracion(0.6);
    }],
    [4.6, 5.7, (t) => {                                                // 3) el relicario en el piso se abre
      noche(t); g.fillStyle = "rgba(20,20,10,.4)"; g.fillRect(0, 0, W, H);
      relicario(W / 2, 200, 2.1 + t * 0.2, suave(cl(t / 0.8)), -0.25 + t * 0.05, cl((t - 0.7) / 0.4));
      aberracion(0.7);
    }],
    [5.7, 9.4, (t) => {                                                // 4) entre flores, brillando
      flores(t, 1); g.fillStyle = "rgba(255,255,255,.15)"; g.fillRect(0, 0, W, H);
      relicario(W / 2 + Math.sin(t) * 6, 205 + Math.sin(t * 1.3) * 4, 2.5 + t * 0.06, 1, -0.06 + Math.sin(t * 0.8) * 0.04, 0.2 + 0.2 * Math.sin(t * 3));
      destellos(t, 26); aberracion(1);
    }],
    [9.4, 11.0, (t) => {                                               // 5) tú: «¿Eh?»
      g.fillStyle = "#050507"; g.fillRect(0, 0, W, H);
      av(O.jugador, 220 + t * 6, 330, 6.2, { dir: t < 0.6 ? "left" : "down", mov: t < 0.6, paso: t * 6 });
      g.save(); g.translate(560, 220); g.rotate(-0.3); g.scale(3.4, 3.4); relicario(0, 0, 1, 0, 0); g.restore();   // el relicario borroso enfrente
      g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(420, 0, 220, H);
      subt("¿Eh?"); aberracion(0.8);
    }],
    [11.0, 12.9, (t) => {                                              // 6) tu ojo, enorme, con el relicario reflejado
      ojo(t, 1 + t * 0.06, 0); subt("¿Eh?");
    }],
    [12.9, 15.0, (t) => {                                              // 7) zoom a la pupila: ahí está el relicario
      ojo(t, 3.4 + t * 0.4, 1); subt("¿Eh?");
    }],
    [15.0, 15.4, (t) => { g.fillStyle = "#fbe3ee"; g.fillRect(0, 0, W, H); barrido(t / 0.4, "#e0ac69"); }],
    [15.4, 17.1, (t) => {                                              // 8) la imaginación de Luigi: él y Carrito-chan
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#fff1f7"); gr.addColorStop(1, "#f5c2e0"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      destellos(t, 16, "#fbcfe8");
      carrito(250, 170 - t * 2, 2.1, 0, true);
      av(O.luigi, 390, 420 + t * 3, 7.2, { dir: "down", cierra: true });
      rotulos(); aberracion(0.5);
    }],
    [17.1, 18.1, (t) => {                                              // 9) su cara, ojos cerrados
      g.fillStyle = "#fde7f0"; g.fillRect(0, 0, W, H);
      cabeza(O.luigi, W / 2, 210 + t * 8, 19 + t * 1.2, { cierra: true }); rotulos(); aberracion(0.5);
    }],
    [18.1, 19.2, (t) => {                                              // 10) ABRE LOS OJOS (con chispas de pestilencia)
      g.fillStyle = "#fde7f0"; g.fillRect(0, 0, W, H);
      g.save(); g.translate((Math.random() - 0.5) * 6 * (1 - t), 0); cabeza(O.luigi, W / 2, 200, 22, { brillo: true }); g.restore();
      g.fillStyle = "#84cc16"; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, r = 120 + t * 90; g.beginPath(); g.ellipse(W / 2 + Math.cos(a) * r, 190 + Math.sin(a) * r * 0.7, 6, 14, a, 0, TAU); g.fill(); }
      rotulos(); aberracion(0.5);
    }],
    [19.2, 21.5, (t) => {                                              // 11) Carrito-chan de cerca… y te guiña el faro
      g.fillStyle = "#fde7f0"; g.fillRect(0, 0, W, H);
      cabeza(O.luigi, 530, 200, 17, { dir: "left" });
      carrito(240, 200, 3.6 + t * 0.05, t > 1.0 && t < 1.8 ? 1 : 0, false, 1);
      destellos(t, 10, "#f9a8d4", [100, 60, 280, 240]); rotulos(); aberracion(0.5);
    }],
    [21.5, 21.9, (t) => { g.fillStyle = "#fde68a"; g.fillRect(0, 0, W, H); barrido(t / 0.4, "#e0ac69"); }],
    [21.9, FIN, (t) => {                                               // 12) ¡POSE! pistolitas y corazones
      const gr = g.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.7); gr.addColorStop(0, "#fff7ae"); gr.addColorStop(1, "#facc15"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      corazones(t, 34); lineasVel(t, "rgba(255,255,255,.5)", 24);
      const z = 1 + Math.sin(Math.min(1, t / 0.25) * Math.PI) * 0.05;
      g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
      carrito(230, 140, 1.7, 1, false, 1);
      av(O.luigi, 360, 430, 7, { dir: "down", brillo: true, brazos: "pistolas" });   // (sus propios brazos, estirados hacia los lados)
      pistolita(360 - 18.75 * 7 - 8, 430 - 25 * 7, t, true); pistolita(360 + 18.75 * 7 + 8, 430 - 25 * 7, t);
      g.restore();
      if (t > 0.6) { const q = sale(cl((t - 0.6) / 0.3)); g.save(); g.translate(W / 2, 60); g.scale(q, q); g.rotate(-0.05);
        g.font = "900 30px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 8; g.strokeStyle = "#14532d"; g.strokeText("¡AHORA SÍ ME VOY A PONER A TRABAJAR!", 0, 0);
        g.fillStyle = "#ecfccb"; g.fillText("¡AHORA SÍ ME VOY A PONER A TRABAJAR!", 0, 0); g.restore(); }
      rotulos();
      if (t > FIN - 21.9 - 0.4) { g.fillStyle = `rgba(255,255,255,${cl((t - (FIN - 21.9 - 0.4)) / 0.4)})`; g.fillRect(0, 0, W, H); }
    }],
  ];
  function pistolita(x, y, t, espejo) {                               // mano en forma de pistola (👉)
    g.save(); g.translate(x, y); if (espejo) g.scale(-1, 1); g.rotate(-0.15 + Math.sin(t * 6) * 0.03); g.scale(0.75, 0.75); g.translate(10, -1);   // (el puño queda justo en su mano)
    g.fillStyle = "#e0ac69"; g.strokeStyle = "#3b2314"; g.lineWidth = 3;
    g.beginPath(); g.roundRect(-40, -22, 60, 46, 16); g.fill(); g.stroke();        // puño
    g.beginPath(); g.roundRect(10, -20, 80, 18, 9); g.fill(); g.stroke();          // índice
    g.beginPath(); g.roundRect(-18, -44, 18, 34, 9); g.fill(); g.stroke();         // pulgar arriba
    g.restore();
  }
  function ojo(t, zoom, reflejo) {                                     // el ojo del jugador, muy de cerca
    g.fillStyle = "#1a1418"; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, H / 2); g.scale(zoom, zoom);
    g.fillStyle = (O.jugador && O.jugador.piel) || "#e0ac69"; g.fillRect(-W, -H, W * 2, H * 2);
    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(-W, -80, W * 2, 14);                // arruga del párpado
    g.fillStyle = "#f8fafc"; g.beginPath(); g.ellipse(0, 10, 230, 92, 0, 0, TAU); g.fill();
    g.strokeStyle = "#111"; g.lineWidth = 9; g.beginPath(); g.ellipse(0, 10, 232, 94, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.ellipse(0, 10, 232, 94, 0, Math.PI * 0.1, Math.PI * 0.9); g.stroke();
    g.strokeStyle = "rgba(220,38,38,.35)"; g.lineWidth = 1.5; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(-220 + k * 8, 10 + k * 6); g.lineTo(-150 + k * 5, 0 + k * 9); g.stroke(); }
    const tiembla = Math.sin(t * 50) * 1.2;
    g.fillStyle = "#3f3f46"; g.beginPath(); g.arc(tiembla, 10, 26, 0, TAU); g.fill();
    g.fillStyle = "#0a0a0a"; g.beginPath(); g.arc(tiembla, 10, 17, 0, TAU); g.fill();
    g.save(); g.beginPath(); g.arc(tiembla, 10, 17, 0, TAU); g.clip(); relicario(tiembla, 14, 0.3, 1, 0, 0.4); g.restore();
    g.fillStyle = "#fff"; g.beginPath(); g.ellipse(tiembla + 9, 0, 5, 3, -0.4, 0, TAU); g.fill();
    g.restore();
    if (reflejo) { g.fillStyle = `rgba(255,240,250,${0.15 + 0.1 * Math.sin(t * 4)})`; g.fillRect(0, 0, W, H); destellos(t, 30, "#fff"); }
    aberracion(1);
  }

  // ---------- sonido (todo sintetizado; si mandas O.audio suena esa rola en su lugar) ----------
  function sonidos() {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const vol = O.volumen ?? 0.6, maestro = ac.createGain(); maestro.gain.value = 0.5 * vol; maestro.connect(ac.destination);
    const T0 = ac.currentTime + 0.05;
    const nota = (f, cuando, dura, v = 0.2, forma = "square") => { const o = ac.createOscillator(), ga = ac.createGain(); o.type = forma; o.frequency.value = f;
      ga.gain.setValueAtTime(0.0001, T0 + cuando); ga.gain.exponentialRampToValueAtTime(v, T0 + cuando + 0.01); ga.gain.exponentialRampToValueAtTime(0.0001, T0 + cuando + dura);
      o.connect(ga); ga.connect(maestro); o.start(T0 + cuando); o.stop(T0 + cuando + dura + 0.05); };
    const ruido = (cuando, dura, v = 0.3, de = 400, a = 4000) => { const n = Math.floor(ac.sampleRate * dura), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), ga = ac.createGain();
      s.buffer = b; f.type = "bandpass"; f.frequency.setValueAtTime(de, T0 + cuando); f.frequency.exponentialRampToValueAtTime(a, T0 + cuando + dura); ga.gain.value = v;
      s.connect(f); f.connect(ga); ga.connect(maestro); s.start(T0 + cuando); };
    if (O.audio) { try { rola = new Audio(O.audio); rola.preload = "auto"; rola.volume = vol; } catch (e) { rola = null; } }   // (arranca cuando se rompe el collar, ver ROLA_EN)
    ruido(0.3, 2.0, 0.25, 300, 2500);                                  // el viento de la noche
    
    nota(70, 3.5, 0.2, 0.3, "sine");                                    // paso
    [4.1, 4.3, 4.42].forEach((c, i) => nota(2400 - i * 300, c, 0.15, 0.08, "triangle"));   // cling cling del relicario
    nota(1318, 5.2, 0.6, 0.06, "triangle"); nota(1760, 5.3, 0.8, 0.05, "triangle");
    if (!O.audio) [0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1, 2.4, 2.7, 3.0, 3.3].forEach((c, i) => nota([1318, 1568, 1976, 2349][i % 4], 5.8 + c, 0.5, 0.035, "sine"));   // destellos
    ruido(9.4, 0.25, 0.2, 2000, 600); nota(220, 11.0, 0.12, 0.15, "sawtooth"); ruido(11.0, 0.5, 0.18, 4000, 800);
    ruido(15.0, 0.4, 0.3, 600, 6000); ruido(21.5, 0.4, 0.3, 600, 6000);
    if (!O.audio) {                                                    // la rola idol (Carrito-chan) desde 15.4 s
      const bpm = 160, b = 60 / bpm, acordes = [[523, 659, 784], [392, 494, 587], [440, 523, 659], [349, 440, 523]];
      const mel = [784, 880, 988, 1047, 988, 880, 784, 659, 698, 784, 880, 784, 659, 587, 523, 587];
      for (let k = 0; 15.4 + k * b < FIN - 0.2; k++) {
        const c = 15.4 + k * b, ac2 = acordes[Math.floor(k / 4) % 4];
        nota(ac2[0] / 4, c, b * 0.9, 0.12, "triangle"); nota(60, c, 0.12, k % 2 ? 0.0001 : 0.35, "sine");   // bajo y bombo
        ac2.forEach((f, j) => nota(f, c + j * b / 3, b / 3, 0.03, "square"));                                // arpegio
        if (c > 17) nota(mel[k % mel.length] * (c > 21.9 ? 1 : 0.5), c, b * 0.8, 0.06, "square");           // melodía
      }
    }
  }

  // ---------- ciclo ----------
  function pinta() {
    if (!cv) return;
    raf = requestAnimationFrame(pinta);
    const T = (performance.now() - t0) / 1000;
    if (T >= FIN) { terminar(false); return; }
    if (rola && !rolaYa && T >= ROLA_EN) { rolaYa = true; rola.play().catch(() => {}); }
    if (rola && rolaYa && T > FIN - 1 && !O.quedarseRola) rola.volume = Math.max(0, (O.volumen ?? 0.6) * (FIN - T));   // se apaga al final (si el juego no se la queda)
    const dpr = Math.min(2, window.devicePixelRatio || 1), cw = Math.round(innerWidth * dpr), ch = Math.round(innerHeight * dpr);
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    const es = Math.max(cw / W, ch / H);
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#000"; g.fillRect(0, 0, cw, ch);
    g.setTransform(es, 0, 0, es, (cw - W * es) / 2, (ch - H * es) / 2);
    const esc = ESCENAS.find(([a, b]) => T >= a && T < b);
    if (esc) { g.save(); try { esc[2](T - esc[0], (T - esc[0]) / (esc[1] - esc[0]), T); } catch (e) { console.error(e); } g.restore(); }
    if (T < 0.35) { g.fillStyle = `rgba(0,0,0,${1 - T / 0.35})`; g.fillRect(0, 0, W, H); }
    ESCENAS.forEach(([a]) => { const d = T - a; if (a > 0 && d >= 0 && d < 0.08) { g.fillStyle = `rgba(255,255,255,${0.5 * (1 - d / 0.08)})`; g.fillRect(0, 0, W, H); } });   // flash en cada corte
  }
  function terminar(saltada) {
    if (!cv) return;
    cancelAnimationFrame(raf); cv.remove(); fuera && fuera.remove(); cv = g = fuera = null;
    window.removeEventListener("keydown", alTecla, true);
    try { ac && ac.close(); } catch (e) {} ac = null;
    let pasa = null; if (rola) { if (O.quedarseRola) pasa = rola; else rola.pause(); rola = null; }   // quedarseRola: la rola sigue sonando y se la pasa al juego
    API.activa = false;
    const fin = O.alTerminar; O = null; try { fin && fin(saltada, pasa); } catch (e) { console.error(e); }
  }
  const API = {
    activa: false,
    iniciar(op) {
      if (API.activa) return;
      O = op; API.activa = true; rolaYa = false;
      cv = document.createElement("canvas"); cv.setAttribute("aria-label", "Cinemática: Luigi despierta");
      Object.assign(cv.style, { position: "fixed", inset: "0", width: "100vw", height: "100vh", zIndex: "2147483000", background: "#000" });
      fuera = document.createElement("button"); fuera.type = "button"; fuera.textContent = "Saltar ▸▸";
      Object.assign(fuera.style, { position: "fixed", right: "18px", top: "14px", zIndex: "2147483001", font: "700 14px system-ui", padding: "6px 14px", borderRadius: "999px",
        border: "2px solid rgba(255,255,255,.7)", background: "rgba(0,0,0,.45)", color: "#fff", cursor: "pointer", opacity: "0", transition: "opacity .4s" });
      fuera.addEventListener("click", () => terminar(true));
      const donde = op.donde || document.body; donde.appendChild(cv); donde.appendChild(fuera);
      setTimeout(() => { if (fuera) fuera.style.opacity = "1"; }, 800);
      alTecla = ev => { if (ev.key === "Escape" || ev.key === "Enter") { ev.preventDefault(); ev.stopPropagation(); if (performance.now() - t0 > 600) terminar(true); } else { ev.stopPropagation(); } };
      window.addEventListener("keydown", alTecla, true);
      g = cv.getContext("2d"); t0 = performance.now(); sonidos(); pinta();
    },
    saltar() { terminar(true); },
  };
  window.CineLuigi = API;
})();
