/* =====================================================================================================
   ✦ PANTALLA DE CARGA (estilo Gurren Lagann): todo negro → nace el destello → ¡pum! aparece la imagen donde estaba el destello.
     Sale al vencer a un jefe o terminar una misión, y se quita sola cuando acaba Efectos/row-row-fight-the-powa.mp3 (Enter o Esc la saltan).
     La usan mapa.html, LaGorda.html, barberia-jp.html, boss-angel.html, duelo-baile.html, plano-espiritual.html y pugberto-show.html.

     PantallaCarga.mostrar("jp", { despues: () => {...} })   ·   para probarla, en la consola:  PantallaCarga.mostrar(7)
       · QUIEN: qué imagen le toca a cada jefe o misión (si hay varias, se turnan).
       · IMG: de cada imagen (en medidas de 1672 × 941 px; f = el archivo, si no se llama como su número), dónde está su destello: x, y, rayos [ángulo en grados, largo, grueso], y si lleva, líneas y círculo.
     ===================================================================================================== */
(function (global) {
  "use strict";
  const AQUI = document.currentScript ? document.currentScript.src : document.baseURI, url = r => new URL(r, AQUI).href;
  const AN = 1672, AL = 941, T_FLASH = 1.5, T_SALE = 4.4, DURA = 5;                        // (segundos de la rola: el grito entra en 1.5)
  const IMG = {
    1: { x: 494, y: 81, brillo: "255,255,255", rayos: [[45, 850, 8], [225, 130, 9], [329, 190, 8], [149, 180, 6]], corte: 45 },
    2: { x: 439, y: 289, brillo: "215,225,255", rayos: [[270, 180, 7], [90, 115, 7], [352, 130, 5], [178, 90, 5]], linea: [439, 221, 22.3, 15], circulo: [504, 242, 173], corte: 22.3 },
    3: { x: 1290, y: 432, brillo: "255,235,235", rayos: [[0, 390, 11], [180, 1290, 8], [270, 440, 12], [90, 520, 12]], circulo: [1330, 405, 330], corte: 90 },
    4: { x: 212, y: 167, brillo: "255,190,110", rayos: [[234, 210, 11], [321, 240, 10], [143, 300, 10], [17, 880, 12]], circulo: [240, 192, 143, 1], corte: 17 },
    5: { x: 597, y: 152, brillo: "225,255,215", rayos: [[270, 155, 12], [90, 180, 12], [330, 340, 7], [206, 420, 7], [150, 300, 7], [24, 440, 7]], circulo: [595, 157, 175], corte: 24 },
    6: { x: 1412, y: 176, brillo: "255,60,40", rayos: [[45, 150, 6], [135, 150, 6], [225, 150, 6], [315, 150, 6], [270, 80, 4], [90, 80, 4]], corte: -28 },
    7: { x: 1327, y: 249, brillo: "255,60,60", rayos: [[329, 420, 9], [149, 1450, 9], [36, 430, 8], [214, 560, 7]], circulo: [1252, 262, 350], corte: -31 },
    8: { x: 187, y: 704, brillo: "255,205,90", rayos: [[297, 250, 10], [115, 270, 10], [209, 300, 8], [31, 210, 6], [348, 1500, 7], [168, 230, 6]], circulo: [192, 634, 180], corte: -12 },
    primo: { f: "Primogenito.png", x: 1446, y: 53, brillo: "190,215,255", rayos: [[175.6, 1430, 7], [217, 210, 10], [333, 110, 8], [44, 150, 8], [130, 90, 6], [240, 90, 6], [3, 120, 5]], corte: -4.4 },
    bethoveen: { f: "Bethoveen gureen lagan.png", x: 940, y: 117, brillo: "225,205,255", rayos: [[144.2, 1180, 8], [324.2, 190, 8], [50.4, 1080, 8], [230.4, 160, 7], [270, 70, 5], [90, 70, 5]], circulo: [881, 42, 276], corte: 144.2 },
    brandon1: { f: "Brandon 1.png", x: 448, y: 291, brillo: "215,245,255", rayos: [[27, 1400, 8], [207, 520, 8], [123, 770, 8], [303, 360, 8]], circulo: [515, 187, 312], corte: 27 },
    brandon2: { f: "Brandon 2.png", x: 823, y: 772, brillo: "215,250,255", rayos: [[211.3, 970, 8], [31.3, 350, 8], [321.3, 560, 8], [141.3, 280, 8]], circulo: [828, 784, 126], corte: 31.3 },
    brandon3: { f: "Brandon 3.jpeg", x: 510, y: 426, brillo: "235,240,255", rayos: [[351.2, 1180, 11], [171.2, 520, 11], [97.8, 500, 14], [277.8, 440, 12]], circulo: [1331, 263, 100], corte: -8.8 },
    brandonJP: { f: "Brandon vs JP.png", x: 278, y: 334, brillo: "255,245,215", rayos: [[238, 400, 12], [52.6, 230, 11], [324, 440, 9], [142, 360, 9], [18.4, 1480, 8]], circulo: [270, 170, 225], corte: 18.4 },
    capi: { f: "Capi.png", x: 164, y: 87, brillo: "225,225,255", rayos: [[12.4, 1560, 13], [49.5, 1130, 11], [214, 180, 10], [270, 70, 5], [90, 70, 5], [180, 80, 5]], circulo: [360, 162, 368], corte: 12.4 },
    diablo: { f: "Diablo Hormiga y Mario.png", x: 729, y: 672, brillo: "245,245,255", rayos: [[251, 720, 9], [71, 150, 8], [350.2, 970, 8], [170.2, 215, 7]], circulo: [871, 543, 410], corte: -9.8 },
    cubitos: { f: "Operacion cubitos.png", x: 1293, y: 123, brillo: "255,235,235", rayos: [[341.5, 400, 9], [166.6, 1340, 8], [238.3, 150, 9], [57.1, 255, 9]], circulo: [805, 110, 161], corte: -13.4 },
    banda: { f: "Arghediondos.png", x: 1477, y: 270, brillo: "255,250,215", rayos: [[303.4, 340, 12], [123.7, 345, 11], [220, 185, 8], [41, 240, 9]], circulo: [1030, 410, 410], corte: -56.6 },
    chinchin: { f: "Chin chin.png", x: 370, y: 321, brillo: "235,240,255", rayos: [[351.5, 1330, 11], [171, 385, 11], [281.1, 335, 15], [103, 610, 14]], circulo: [1395, 140, 90], corte: -8.5 },
    hombrelobo: { f: "Rexi.png", x: 157, y: 680, brillo: "255,225,230", rayos: [[315.5, 980, 12], [134.5, 240, 11], [226.4, 240, 10], [45.9, 370, 10]], circulo: [122, 700, 153], corte: -44.5 },
    coach: { f: "coach.png", x: 228, y: 182, brillo: "235,248,255", rayos: [[228.4, 260, 10], [48.4, 80, 10], [311, 150, 8], [130.6, 110, 8]], linea: [1230, 706, 22.97, 15], circulo: [1640, 880, 232], corte: 22.97 },
    axel1: { f: "axel.png", x: 1306, y: 284, brillo: "255,235,240", rayos: [[329.2, 480, 13], [149.2, 1320, 13], [60.7, 560, 9], [240.7, 330, 9]], circulo: [1272, 334, 304], corte: -30.8 },
    axel2: { f: "Axel 2.png", x: 406, y: 150, brillo: "255,255,255", rayos: [[45, 1130, 8], [225, 210, 9], [161, 440, 10], [344, 280, 8], [270, 110, 6], [90, 90, 6]], corte: 45 },
  };
  const QUIEN = {
    // jefes
    hocico: [3], guardian: [3], gordo: [5, 4], jp: [6, 7], david: [2], primogenito: ["primo"], axel: ["axel2", "axel1"], angel: ["banda"], beethoven: ["bethoveen"], luigi: ["diablo"], rexi: ["hombrelobo"],
    // misiones (con su nombre dentro de MISIONES, en mapa.js)
    cupon2x1: [3], mayte2x1: [3], aglomeracion: [3],                                        // el cupón 2x1, el 2x1 y El Banquete Eterno
    arghediondos: ["banda", "bethoveen"], pugbertoShow: [1], pugberto: [1], archivoDavid: ["primo"], compareOcupoPelo: ["capi"], videoHormiga: ["diablo"], operacionCubitos: ["cubitos"], noTeSalgas: ["chinchin"], rexiCorte: ["hombrelobo"],
    gueroMitico: ["brandon1"], influencerGuero: ["brandon2"], verdaderaVerdad: ["brandon3"], usbDiscordia: ["brandonJP"],   // las de Brandon: Seguidores Fieles, El influencer, La verdadera verdad y La USB (Brandon vs JP)
    favorCoach: ["coach"], llaveSalonBaile: ["coach"], hidratacion: ["coach"], entrenamiento: ["coach"],   // las cuatro del Coach
    mision: [8, 7, 2],                                                                      // ►► jefes y misiones sin imagen propia
  };
  const turnos = {}, fotos = {}, cola = []; let activa = null, voz = null;
  const elegir = k => { if (IMG[k]) return k; const l = QUIEN[k] || QUIEN.mision, c = QUIEN[k] ? k : "mision"; let n = turnos[c]; if (n === undefined) { try { n = +localStorage.getItem("espacio.carga." + c) || 0; } catch (e) { n = 0; } } turnos[c] = n + 1; try { localStorage.setItem("espacio.carga." + c, n + 1); } catch (e) {} return l[n % l.length]; };
  const foto = n => { if (!fotos[n]) { const im = fotos[n] = new Image(); im.src = url(`imagenes de carga/${IMG[n].f || n + ".png"}`); im.lista = (im.decode ? im.decode() : new Promise((s, r) => { im.onload = s; im.onerror = r; })).then(() => true, () => { delete fotos[n]; return false; }); } return fotos[n]; };
  const volumen = () => { try { const v = JSON.parse(localStorage.getItem("espacio.volumen.v1")); return v && isFinite(v.sfx) ? Math.min(1, Math.max(0, +v.sfx)) : 0.8; } catch (e) { return 0.8; } };
  const suave = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, sale = v => 1 - Math.pow(1 - Math.min(1, Math.max(0, v)), 4), RAD = Math.PI / 180;

  function destello(g, I, f, gr, giro) {                                                    // f = qué tan largo (0 a 1), gr = grueso y fuerza
    if (f <= 0.001 || gr <= 0.001) return; g.save(); g.globalCompositeOperation = "lighter";
    const rayo = (x, y, a, l, w) => { const c = Math.cos(a * RAD), s = Math.sin(a * RAD), L = l * f; for (const [k, al] of [[3.2, 0.16], [1.8, 0.3], [1, 1]]) { const h = w * k * gr; g.fillStyle = k === 1 ? `rgba(255,255,255,${Math.min(1, gr)})` : `rgba(${I.brillo},${al * Math.min(1, gr)})`; g.beginPath(); g.moveTo(x - s * h, y + c * h); g.lineTo(x + c * L, y + s * L); g.lineTo(x + s * h, y - c * h); g.lineTo(x - c * h, y - s * h); g.fill(); } };
    for (const [a, l, w] of I.rayos) rayo(I.x, I.y, a + giro, l, w); if (I.linea) { const [x, y, a, w] = I.linea; rayo(x, y, a, 1500, w); rayo(x, y, a + 180, 700, w); }
    const r = (60 + 90 * f) * gr, q = g.createRadialGradient(I.x, I.y, 0, I.x, I.y, r * 2.4); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(0.14, "rgba(255,255,255,.95)"); q.addColorStop(0.36, `rgba(${I.brillo},.5)`); q.addColorStop(1, `rgba(${I.brillo},0)`); g.fillStyle = q; g.fillRect(I.x - r * 2.4, I.y - r * 2.4, r * 4.8, r * 4.8);
    if (I.circulo) { const [x, y, R, aro] = I.circulo, e = sale(f) * R, h = g.createRadialGradient(x, y, e * 0.2, x, y, e + 1); h.addColorStop(0, "rgba(255,255,255,0)"); h.addColorStop(0.9, `rgba(255,255,255,${aro ? 0 : 0.2 * Math.min(1, gr)})`); h.addColorStop(1, `rgba(255,255,255,${0.35 * Math.min(1, gr)})`); g.fillStyle = h; g.beginPath(); g.arc(x, y, e, 0, 7); g.fill(); }
    g.restore();
  }
  function pintar(g, W, H, im, I, t, negro) {
    const s0 = Math.max(W / AN, H / AL), bx = Math.min(0, Math.max(W - AN * s0, W / 2 - I.x * s0)), by = Math.min(0, Math.max(H - AL * s0, H / 2 - I.y * s0)), hay = t >= T_FLASH, d = t - T_FLASH;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H);
    const golpe = hay ? Math.max(0, 1 - d / 0.32) : 0, z = hay ? 1 + 0.16 * Math.pow(Math.max(0, 1 - d / 0.4), 3) + 0.045 * Math.min(1, d / 3) : 1, tx = golpe * 14 * s0 * Math.sin(t * 91), ty = golpe * 14 * s0 * Math.cos(t * 77);
    const escena = () => {
      g.fillStyle = "#000"; g.fillRect(-W, -H, W * 3, H * 3); g.save(); g.translate(bx + tx, by + ty); g.scale(s0, s0); g.translate(I.x, I.y); g.scale(z, z); g.translate(-I.x, -I.y);
      if (hay) { const R = sale(d / 0.16) * 2100; g.save(); if (R < 2095) { g.beginPath(); g.arc(I.x, I.y, R, 0, 7); g.clip(); } g.drawImage(im, 0, 0, AN, AL); g.restore();
        const otro = Math.max(0, 1 - Math.abs(t - 2.75) / 0.28) * 0.75 + Math.max(0, 1 - Math.abs(t - 3.75) / 0.28) * 0.75, f = Math.max(1 - suave(0, 0.7, d), otro); destello(g, I, 1, f * 1.25, 0);
        if (d < 0.5) { g.globalCompositeOperation = "lighter"; g.strokeStyle = `rgba(255,255,255,${0.8 * (1 - d / 0.5)})`; g.lineWidth = 26 * (1 - d / 0.5); g.beginPath(); g.arc(I.x, I.y, sale(d / 0.5) * 1100, 0, 7); g.stroke(); }
      } else {                                                                              // negro: primero un puntito que titila, luego crecen los rayos
        const pt = suave(0.25, 0.6, t) * (0.16 + 0.05 * Math.sin(t * 34)), cr = suave(0.85, T_FLASH, t); destello(g, I, Math.max(0.05 * pt / 0.16, cr * cr), pt + cr * 1.1 + (t > 1.38 ? (t - 1.38) * 9 : 0), (1 - cr) * -24);
        for (let i = 0; i < 26; i++) { const a = i * 2.39996, k = (t * 1.5 + i * 0.137) % 1, r = (1 - k) * (260 + i * 13) * cr; if (cr < 0.02) break; g.fillStyle = `rgba(${I.brillo},${0.8 * k * cr})`; g.beginPath(); g.arc(I.x + Math.cos(a) * r, I.y + Math.sin(a) * r, 2 + 3 * k, 0, 7); g.fill(); }   // chispas que se juntan en el destello
      } g.restore();
      if (hay && d < 0.22) { g.fillStyle = `rgba(255,255,255,${1 - d / 0.22})`; g.fillRect(-W, -H, W * 3, H * 3); }
    };
    if (t < T_SALE) {                                                                       // entra: el negro se cierra en diagonal
      const e = sale(t / 0.24); if (e < 1) { g.save(); g.beginPath(); g.moveTo(-W * 0.4, 0); g.lineTo(W * 1.4 * e, 0); g.lineTo(W * 1.4 * e - W * 0.3, H); g.lineTo(-W * 0.4, H); g.clip(); } escena(); if (e < 1) g.restore(); return; }
    const e = Math.min(1, (t - T_SALE) / (DURA - T_SALE)), v = e * e * e, a = I.corte * RAD, nx = -Math.sin(a), ny = Math.cos(a), cx = bx + I.x * s0, cy = by + I.y * s0, G = (W + H) * 2, D = Math.hypot(W, H) * 1.1;   // sale: la imagen se parte por el rayo
    if (negro) { g.fillStyle = "#000"; g.fillRect(0, 0, W, H); }
    for (const l of [1, -1]) { g.save(); g.translate(nx * l * v * D, ny * l * v * D); g.beginPath(); g.moveTo(cx - Math.cos(a) * G, cy - Math.sin(a) * G); g.lineTo(cx + Math.cos(a) * G, cy + Math.sin(a) * G); g.lineTo(cx + Math.cos(a) * G + nx * l * G, cy + Math.sin(a) * G + ny * l * G); g.lineTo(cx - Math.cos(a) * G + nx * l * G, cy - Math.sin(a) * G + ny * l * G); g.clip(); escena(); g.restore(); }
    if (e < 0.5) { g.save(); g.translate(cx, cy); g.rotate(a); g.fillStyle = `rgba(255,255,255,${1 - e * 2})`; const h = 9 * s0 * (1 - e); g.fillRect(-G, -h, G * 2, h * 2); g.restore(); }
  }

  /* opciones: antes() y despues() · negro: se queda en negro al final (para cuando cambias de página) · donde: dentro de qué elemento va */
  function mostrar(clave, op = {}) {
    if (activa) { if (op.despues) cola.push(op.despues); return activa.fin; }
    const n = elegir(clave), I = IMG[n], d = document.createElement("dialog"), cv = document.createElement("canvas"); let listo, im = null, t0 = 0, ya = false, reloj = 0;
    activa = { n, fin: new Promise(r => { listo = r; }) }; d.setAttribute("aria-label", "Pantalla de carga"); d.className = "pantalla-carga";
    d.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;overflow:hidden;cursor:none;outline:none"; cv.style.cssText = "display:block;width:100%;height:100%"; d.append(cv); (op.donde || document.body).append(d);
    const st = document.createElement("style"); st.textContent = ".pantalla-carga::backdrop{background:transparent}"; d.append(st);
    const g = cv.getContext("2d"), mide = () => { const k = Math.min(global.devicePixelRatio || 1, 1920 / innerWidth, 1.5); cv.width = Math.round(innerWidth * k); cv.height = Math.round(innerHeight * k); };
    const acabar = () => { if (ya) return; ya = true; cancelAnimationFrame(reloj); clearTimeout(tope); removeEventListener("resize", mide); if (voz) { try { voz.pause(); } catch (e) {} } if (op.negro) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#000"; g.fillRect(0, 0, cv.width, cv.height); } else { d.close(); d.remove(); }
      activa = null; const l = [op.despues, ...cola.splice(0)]; for (const f of l) if (f) try { f(); } catch (e) { console.error(e); } listo(); };
    const tope = setTimeout(acabar, 11000);                                                 // por si algo se atora, nunca se queda pegada
    const salta = () => { if (im && t0) { const t = (performance.now() - t0) / 1000; if (t > 0.5 && t < T_SALE) { t0 = performance.now() - T_SALE * 1000; if (voz) { try { voz.pause(); } catch (e) {} } } } };
    d.addEventListener("cancel", ev => { ev.preventDefault(); salta(); }); d.addEventListener("keydown", ev => { ev.stopPropagation(); if (ev.key === "Enter" && !ev.repeat) { ev.preventDefault(); salta(); } });
    for (const e of ["click", "pointerdown", "wheel", "keyup"]) d.addEventListener(e, ev => ev.stopPropagation());
    addEventListener("resize", mide); mide(); try { d.showModal(); } catch (e) { d.setAttribute("open", ""); } try { if (op.antes) op.antes(); } catch (e) { console.error(e); }
    const cuadro = () => { if (ya) return; reloj = requestAnimationFrame(cuadro); const real = (performance.now() - t0) / 1000; if (real >= DURA) return acabar(); pintar(g, cv.width, cv.height, im, I, real, op.negro); };
    const f = foto(n); Promise.race([f.lista, new Promise(r => setTimeout(() => r(f.complete && f.naturalWidth > 0), 5000))]).then(ok => { if (ya) return; if (!ok) return acabar(); im = f; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.004; g.drawImage(f, 0, 0, cv.width, cv.height); try { g.getImageData(0, 0, 1, 1); } catch (e) {} g.globalAlpha = 1; g.clearRect(0, 0, cv.width, cv.height);   // (la prepara antes de empezar la rola, para que no se trabe al aparecer)
     
      if (!voz) { voz = new Audio(url("Efectos/row-row-fight-the-powa-fuerte.wav")); voz.preload = "auto"; } const v = volumen(), va = () => { if (!t0) { t0 = performance.now() - (voz.currentTime || 0) * 1000; cuadro(); } };
      if (v < 0.01) return va(); voz.volume = Math.min(1, v * 1.25); try { voz.currentTime = 0; } catch (e) {} const p = voz.play(); if (p && p.then) p.then(va, va); else va(); setTimeout(va, 700); });
    return activa.fin;
  }
  global.PantallaCarga = { mostrar, get activa() { return !!activa; }, luego: f => { if (activa) cola.push(f); else f(); }, tiene: k => !!QUIEN[k], precarga: k => foto(IMG[k] ? k : (QUIEN[k] || QUIEN.mision)[0]) };
})(window);
