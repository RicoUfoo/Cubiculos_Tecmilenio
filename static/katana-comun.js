/* ⚔️ FILO CARMESÍ fuera del mapa — la misma katana de mapa.js, empaquetada para las peleas en su propia página
   (boss-angel.html, plano-espiritual.html, barberia-jp.html).
   Cada página crea su katana con crearKatana({...}) y le dice cómo es su mundo:
     jug()            → { x, y, apX, apY, dir, mov, paso }   (x, y = tus pies; apX/apY = hacia dónde apuntas)
     centroY          → cuántas casillas arriba de los pies sale el corte (default 0.6)
     alcance, arco    → radio del corte en casillas y medio ángulo del arco (rad)
     dano()           → daño base de un corte (ya con tus multiplicadores)
     blancos()        → [{ id, x, y, r, golpe(dano, x, y) }]   enemigos redondos (x, y = su centro)
     zonas()          → [{ id, toca(x, y), golpe(dano, x, y) }]  enemigos de forma rara (se prueba una rejilla de puntos del arco)
     cortarBalas(fn)  → la página quita las balas enemigas con fn(x, y, r) === true y regresa cuántas partió
     choca(x, y)      → paredes (la media luna voladora se rompe ahí)
     temblor(n), impacto(x, y), audio() → { ctx, salida, vol }
   Y en su ciclo llama: katana.cortar(ahora) · katana.actualizar(dt, ahora) · katana.dibujarEfectos(c, aPant, u, giro)
   · katana.dibujarMano(c, x, y, ahora, { piel, esc, manoDx, deLado, giro }). */
(function () {
  const TAU = Math.PI * 2;
  const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  const facilK = p => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);
  const bezK = (a, b, c2, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c2;
  const mezclaAngK = (a, b, k) => a + angDiff(b, a) * k;
  const suaveK = k => k * k * (3 - 2 * k);
  const atrasK = k => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };   // con sobrepaso
  const ESC_KATANA = 1.7, PRE_K = 45, SOST_K = 90, REGRESO_K = 240;
  const LOMO_K = [[16, -2], [42, -3.2], [66, -10]], FILO_K = [[16, 2], [44, 0.6], [61.5, -6.2]];
  const ptK = (cur, t) => [bezK(cur[0][0], cur[1][0], cur[2][0], t), bezK(cur[0][1], cur[1][1], cur[2][1], t)];
  const trazarHojaK = c => { c.beginPath(); c.moveTo(16, -2); c.quadraticCurveTo(42, -3.2, 66, -10); c.lineTo(61.5, -6.2); c.quadraticCurveTo(44, 0.6, 16, 2); c.closePath(); };

  // Media luna carmesí (f = escala de los detalles en px: 1 = como en el mapa)
  function medialunaK(c, cx, cy, R, grosor, a0, a1, alfa, semilla, p, f) {
    if (alfa <= 0.01 || Math.abs(a1 - a0) < 0.02 || R < 2) return;
    const N = 26, forma = (w0, pot) => {
      const ext = [], inn = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N, a = a0 + (a1 - a0) * t, w = w0 * Math.pow(Math.sin(Math.PI * t), pot);
        ext.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); inn.push([cx + Math.cos(a) * (R - w), cy + Math.sin(a) * (R - w)]);
      }
      c.beginPath(); ext.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      for (let i = inn.length - 1; i >= 0; i--) c.lineTo(inn[i][0], inn[i][1]);
      c.closePath();
    };
    c.save(); c.globalAlpha = alfa;
    const g = c.createRadialGradient(cx, cy, Math.max(1, R - grosor), cx, cy, R);
    g.addColorStop(0, "rgba(120,0,25,0)"); g.addColorStop(0.45, "rgba(150,8,35,.75)"); g.addColorStop(0.85, "#e3173f"); g.addColorStop(1, "#ff4d6d");
    c.fillStyle = g; forma(grosor, 0.75); c.fill();
    c.globalCompositeOperation = "lighter";
    c.shadowColor = "#ff2a55"; c.shadowBlur = 16 * f;
    c.fillStyle = "rgba(255,215,225,.95)"; forma(Math.max(2 * f, grosor * 0.14), 0.6); c.fill();   // filo brillante
    c.shadowBlur = 0;
    const antihorario = a1 < a0, largo = a1 - a0;
    c.lineCap = "round";
    for (let j = 0; j < 3; j++) {                                         // estelas finas por fuera, cerca de la punta
      const ini = a0 + largo * (0.25 + j * 0.12), fin = a0 + largo * (0.92 - j * 0.06);
      c.strokeStyle = `rgba(255,${150 + j * 25},${175 + j * 20},${0.55 - j * 0.15})`; c.lineWidth = (2 - j * 0.5) * f;
      c.beginPath(); c.arc(cx, cy, R + (3 + j * 5) * f, ini, fin, antihorario); c.stroke();
    }
    let sem = Math.floor(semilla) % 2147483646 || 1;                      // brasitas (las mismas en cada cuadro del mismo corte)
    const rnd = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
    for (let i = 0; i < 9; i++) {
      const t = 0.15 + rnd() * 0.85, a = a0 + largo * t, d = R + (2 + rnd() * 18 * (0.35 + p)) * f, r = (0.8 + rnd() * 1.7) * f;
      c.fillStyle = `rgba(255,${190 + Math.floor(rnd() * 60)},${205 + Math.floor(rnd() * 40)},${0.9 * (1 - p * 0.5)})`;
      c.beginPath(); c.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r, 0, TAU); c.fill();
    }
    c.restore();
  }

  window.crearKatana = function (op) {
    const O = Object.assign({ centroY: 0.6, alcance: 4.5, arco: 1.2, comboVentana: 750, cadencia: 300, ondaVel: 14, ondaVida: 900, ondaR: 2.25,
      blancos: () => [], zonas: () => [], cortarBalas: () => 0, choca: () => false, temblor: () => {}, impacto: () => {}, audio: () => null, kx: () => null /* 🌳 los poderes del kardex (arbol-fuera.js) */ }, op);
    let cortes = [], ondas = [], combo = { n: 0, t: -1e9 }, ultimo = -1e9, rotK = null;
    const centro = () => { const j = O.jug(); return [j.x, j.y - O.centroY]; };
    const apunta = () => { const j = O.jug(); return j.apX || j.apY ? Math.atan2(j.apY, j.apX) : Math.PI / 2; };   // (sin dirección: hacia abajo)

    function sonido(fuerte, golpe) {
      const a = O.audio(); if (!a || !a.ctx || !a.vol) return;
      try {
        const ctx = a.ctx, t0 = ctx.currentTime, sal = ctx.createGain(); sal.gain.value = a.vol; sal.connect(a.salida || ctx.destination);
        if (ctx.state === "suspended") ctx.resume();
        if (golpe) {                                                        // «tink» del filo al pegar
          const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(2600, t0); o.frequency.exponentialRampToValueAtTime(900, t0 + 0.12);
          g.gain.setValueAtTime(0.12, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16); o.connect(g).connect(sal); o.start(t0); o.stop(t0 + 0.18); return;
        }
        const dura = fuerte ? 0.32 : 0.2, n = Math.floor(ctx.sampleRate * dura), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
        const src = ctx.createBufferSource(); src.buffer = buf;
        const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.4;
        bp.frequency.setValueAtTime(fuerte ? 800 : 1300, t0); bp.frequency.exponentialRampToValueAtTime(fuerte ? 3600 : 5000, t0 + dura);
        const g = ctx.createGain(); g.gain.value = fuerte ? 0.5 : 0.32; src.connect(bp).connect(g).connect(sal); src.start(t0);
      } catch (e) {}
    }

    function cortar(ahora = performance.now()) {
      const K = O.kx(); if (ahora - ultimo < O.cadencia / (K ? K.cad() : 1)) return false; ultimo = ahora;
      const [x0, y0] = centro(), ang = apunta();
      combo.n = ahora - combo.t < O.comboVentana ? (combo.n % 3) + 1 : 1; combo.t = ahora;
      const fuerte = combo.n === 3, lado = combo.n === 2 ? -1 : 1, cs = Math.cos(ang), sn = Math.sin(ang);
      sonido(fuerte, false); window.mandoVibrar?.(fuerte ? 90 : 45, 0.2, fuerte ? 0.7 : 0.4);
      const dano = (typeof O.dano === "function" ? O.dano() : O.dano) * (fuerte ? 1.6 : 1) * (K ? K.kata(fuerte, ahora) : 1), alcance = O.alcance * (fuerte ? 1.15 : 1);
      cortes.push({ x: x0, y: y0, ang, lado, t0: ahora, dur: fuerte ? 250 : 190, grande: fuerte, rot0: rotK });
      if (fuerte) ondas.push({ x: x0 + cs * 0.6, y: y0 + sn * 0.6, dx: cs, dy: sn, ang, t0: ahora, vida: O.ondaVida, vel: O.ondaVel, dano: dano * 0.5, golpeados: new Set() });
      if (K) K.lunas(fuerte, ang, dano);
      const enArco = (x, y, r = 0) => { const dx = x - x0, dy = y - y0, d = Math.hypot(dx, dy);
        return d - r <= alcance && (d < r + 0.4 || Math.abs(angDiff(Math.atan2(dy, dx), ang)) <= O.arco); };
      let pego = false;
      for (const b of O.blancos()) if (enArco(b.x, b.y, b.r || 0.5)) { b.golpe(dano, b.x, b.y, "kata"); O.impacto(b.x, b.y); pego = true; }
      const zs = O.zonas();
      if (zs.length) for (const z of zs) {                                  // rejilla de puntos del arco (de cerca a lejos)
        let hit = null;
        for (let i = 1; i <= 6 && !hit; i++) for (let k = -4; k <= 4; k++) {
          const d = alcance * i / 6, a = ang + O.arco * k / 4, x = x0 + Math.cos(a) * d, y = y0 + Math.sin(a) * d;
          if (z.toca(x, y)) { hit = [x, y]; break; }
        }
        if (hit) { z.golpe(dano, hit[0], hit[1], "kata"); O.impacto(hit[0], hit[1]); pego = true; }
      }
      // (ya no parte las balas enemigas: hay que esquivarlas)
      if (pego) { O.temblor(fuerte ? 7 : 3); sonido(false, true); }
      return true;
    }

    function onda(ang, dano) {                                              // una media luna suelta (la piden las materias del kardex)
      const [x0, y0] = centro(), cs = Math.cos(ang), sn = Math.sin(ang); ondas.push({ x: x0 + cs * 0.6, y: y0 + sn * 0.6, dx: cs, dy: sn, ang, t0: performance.now(), vida: O.ondaVida, vel: O.ondaVel, dano, golpeados: new Set(), chica: true });
    }

    function actualizar(dt, ahora = performance.now()) {
      for (let i = ondas.length - 1; i >= 0; i--) {
        const o = ondas[i];
        if (ahora - o.t0 > o.vida) { ondas.splice(i, 1); continue; }
        const nx = o.x + o.dx * o.vel * dt, ny = o.y + o.dy * o.vel * dt;
        if (O.choca(nx, ny)) { O.impacto(o.x, o.y); ondas.splice(i, 1); continue; }
        o.x = nx; o.y = ny;
        for (const b of O.blancos()) {
          const id = b.id ?? b; if (o.golpeados.has(id) || Math.hypot(b.x - o.x, b.y - o.y) > (b.r || 0.5) + 0.9) continue;
          o.golpeados.add(id); b.golpe(o.dano, b.x, b.y, "onda"); O.impacto(b.x, b.y); O.temblor(4); sonido(false, true);
        }
        for (const z of O.zonas()) {
          const id = z.id ?? z; if (o.golpeados.has(id)) continue;
          for (let k = 0; k < 5; k++) { const a = o.ang + (k - 2) * 0.5, x = o.x + Math.cos(a) * 0.8, y = o.y + Math.sin(a) * 0.8;
            if (z.toca(x, y) || z.toca(o.x, o.y)) { o.golpeados.add(id); z.golpe(o.dano, x, y, "onda"); O.impacto(x, y); O.temblor(4); sonido(false, true); break; } }
        }
      }
      for (let i = cortes.length - 2; i >= 0; i--) if (ahora - cortes[i].t0 > cortes[i].dur + 140 + PRE_K) cortes.splice(i, 1);   // el último se queda: la hoja lo usa para regresar a la guardia
    }

    // aPant(x, y) → [px, py] del lienzo · u = px por casilla · giro = cuánto está girado el mundo en pantalla
    function dibujarEfectos(c, aPant, u, giro = 0) {
      const ahora = performance.now(), f = u / 40;
      cortes.forEach(k => {
        const t = ahora - k.t0 - PRE_K; if (t < 0) return;
        const [px, py] = aPant(k.x, k.y), p = t / k.dur, a = k.ang + giro;
        const R = O.alcance * u * (k.grande ? 1.15 : 1), ini = a - k.lado * O.arco, fin = a + k.lado * O.arco;
        const cabeza = ini + (fin - ini) * facilK(p), cola = ini + (fin - ini) * facilK((p - 0.45) / 0.55);
        const alfa = p <= 1 ? 1 : Math.max(0, 1 - (t - k.dur) / 140);
        medialunaK(c, px, py, R, R * (k.grande ? 0.5 : 0.38), cola, cabeza, alfa, k.t0 * 7 + 13, Math.min(1, t / (k.dur + 140)), f);
      });
      ondas.forEach(o => {
        const [px, py] = aPant(o.x, o.y), vida = (ahora - o.t0) / o.vida, R = O.ondaR * u * (o.chica ? 0.7 : 1), a = o.ang + giro;
        const cx = px - Math.cos(a) * R * 0.65, cy = py - Math.sin(a) * R * 0.65;
        medialunaK(c, cx - Math.cos(a) * 14 * f, cy - Math.sin(a) * 14 * f, R, R * 0.4, a - 1.05, a + 1.05, 0.25 * (1 - vida), 1, 0.5, f);   // estela
        medialunaK(c, cx, cy, R, R * 0.5, a - 1.05, a + 1.05, 1 - vida * vida, o.t0 * 3 + 5, vida, f);
      });
    }

    function reposo(ahora) {
      const j = O.jug(), ang = apunta(), der = Math.cos(ang) >= 0;
      const respira = Math.sin(ahora / 620) * 0.05, camina = j.mov ? Math.sin((j.paso || 0) * 1.3) * 0.1 : 0;
      return ang + (der ? -0.35 : 0.35) + (der ? 1 : -1) * (respira + camina);
    }
    function pose(ahora) {
      const rep = reposo(ahora), ult = cortes[cortes.length - 1];
      if (!ult) return { rot: rep, vel: 0, aim: apunta() };
      const t = ahora - ult.t0, A = O.arco + (ult.grande ? 0.15 : 0), lado = ult.lado;
      const atras = ult.ang - lado * (A + 0.4), fin = ult.ang + lado * A, desde = ult.rot0 ?? rep, SW = ult.dur * 0.75;
      if (t < 0) return { rot: desde, vel: 0, aim: ult.ang };
      if (t < PRE_K) return { rot: mezclaAngK(desde, atras, suaveK(t / PRE_K)), vel: 0, aim: ult.ang };
      if (t < PRE_K + SW) { const k = (t - PRE_K) / SW; return { rot: atras + (fin - atras) * atrasK(k), vel: Math.max(0, 1 - k * 1.2), aim: ult.ang }; }
      if (t < PRE_K + SW + SOST_K) return { rot: fin, vel: 0, aim: ult.ang };
      const k = Math.min(1, (t - PRE_K - SW - SOST_K) / REGRESO_K);
      return { rot: mezclaAngK(fin, rep, suaveK(k)), vel: 0, aim: k < 0.5 ? ult.ang : apunta() };
    }
    function transformar(c, hx, hy, rot, aim, estira, esc) {
      c.translate(hx, hy); c.rotate(rot);
      c.scale(ESC_KATANA * esc * (1 + estira), (Math.cos(aim) < 0 ? -1 : 1) * ESC_KATANA * esc);
    }
    // (x, y) = altura de la mano, al centro del cuerpo · esc = tamaño del avatar (1 = como en el mapa) · manoDx = qué tan a un lado va la mano de frente
    function dibujarMano(c, x, y, ahora = performance.now(), o = {}) {
      const esc = o.esc || 1, giro = o.giro || 0, ps = pose(ahora); rotK = ps.rot;
      const rot = ps.rot + giro, aim = ps.aim + giro, manoDx = o.manoDx ?? 9.5 * esc;
      const hx = x + (o.deLado ? 0 : (Math.cos(ps.aim) >= 0 ? manoDx : -manoDx)), hy = y - ps.vel * 2 * esc;
      c.save();
      if (ps.vel > 0) {                                                  // estela: hojas fantasma de los instantes anteriores
        c.save(); c.globalCompositeOperation = "lighter";
        for (let i = 1; i <= 5; i++) {
          const p2 = pose(ahora - i * 11);
          c.save(); transformar(c, hx, hy, p2.rot + giro, aim, 0, esc); c.fillStyle = `rgba(255,70,105,${0.32 * (1 - i / 6) * ps.vel + 0.06})`; trazarHojaK(c); c.fill(); c.restore();
        }
        c.restore();
      }
      c.save(); transformar(c, hx, hy, rot, aim, ps.vel * 0.12, esc);
      c.fillStyle = "#14141b"; c.beginPath(); c.roundRect ? c.roundRect(-10, -2.4, 21, 4.8, 1.6) : c.rect(-10, -2.4, 21, 4.8); c.fill();   // mango (tsuka)
      c.fillStyle = "#8a6a2a"; c.fillRect(-10.5, -2.6, 1.6, 5.2);
      c.fillStyle = "#b4123a";
      for (let k = 0; k < 5; k++) { const xx = -8 + k * 3.9; c.beginPath(); c.moveTo(xx, 0); c.lineTo(xx + 1.6, -2.1); c.lineTo(xx + 3.2, 0); c.lineTo(xx + 1.6, 2.1); c.closePath(); c.fill(); }
      c.fillStyle = "#24242e"; c.beginPath(); c.ellipse(12, 0, 1.6, 5.4, 0, 0, TAU); c.fill();   // tsuba
      c.strokeStyle = "#d9b44a"; c.lineWidth = 0.8; c.stroke();
      const gh = c.createLinearGradient(0, -2, 0, 2); gh.addColorStop(0, "#fde68a"); gh.addColorStop(1, "#a16207");
      c.fillStyle = gh; c.fillRect(13.4, -2.1, 3, 4.2);                   // habaki
      c.save();
      c.shadowColor = "#ff2a55"; c.shadowBlur = (7 + ps.vel * 12) * esc;
      const gb = c.createLinearGradient(0, -6, 0, 3); gb.addColorStop(0, "#5c0718"); gb.addColorStop(0.35, "#b5122f"); gb.addColorStop(0.7, "#ef2b52"); gb.addColorStop(1, "#ffc2cf");
      c.fillStyle = gb; trazarHojaK(c); c.fill();
      c.restore();
      c.lineCap = "round";
      c.strokeStyle = "rgba(40,0,10,.55)"; c.lineWidth = 0.5;             // shinogi
      c.beginPath(); for (let i = 0; i <= 12; i++) { const t = i / 12 * 0.93, [ax, ay] = ptK(LOMO_K, t), [bx, by] = ptK(FILO_K, t); const xx = ax + (bx - ax) * 0.3, yy = ay + (by - ay) * 0.3; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke();
      c.strokeStyle = "rgba(255,235,240,.75)"; c.lineWidth = 0.6;        // hamon
      c.beginPath(); for (let i = 0; i <= 24; i++) { const t = i / 24 * 0.93, [ax, ay] = ptK(LOMO_K, t), [bx, by] = ptK(FILO_K, t), m = 0.68 + Math.sin(i * 1.7) * 0.07; const xx = ax + (bx - ax) * m, yy = ay + (by - ay) * m; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke();
      c.strokeStyle = `rgba(255,255,255,${0.8 + ps.vel * 0.2})`; c.lineWidth = 0.45 + ps.vel * 0.5;   // filo brillante
      c.beginPath(); c.moveTo(16, 2); c.quadraticCurveTo(44, 0.6, 61.5, -6.2); c.lineTo(66, -10); c.stroke();
      const tg = (ahora / 1400) % 1.6;                                     // destello que recorre la hoja
      if (tg < 1) { const [gx, gy] = ptK(FILO_K, tg * 0.95); c.save(); c.globalCompositeOperation = "lighter"; const gg = c.createRadialGradient(gx, gy - 1, 0, gx, gy - 1, 4.5); gg.addColorStop(0, "rgba(255,255,255,.95)"); gg.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gg; c.beginPath(); c.arc(gx, gy - 1, 4.5, 0, TAU); c.fill(); c.restore(); }
      c.restore();
      c.fillStyle = o.piel || "#e0b08a"; c.beginPath(); c.arc(hx, hy, 3.2 * esc, 0, TAU); c.fill();   // el puño encima del mango
      c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = esc; c.stroke();
      c.restore();
    }
    function reset() { cortes = []; ondas = []; combo = { n: 0, t: -1e9 }; rotK = null; }
    return { cortar, onda, actualizar, dibujarEfectos, dibujarMano, reset, get cortando() { return cortes.length > 0; } };
  };
  window.KATANA_DEF = { nombre: "Filo Carmesí", dano: 18, cadencia: 300, esEspada: true };
})();
