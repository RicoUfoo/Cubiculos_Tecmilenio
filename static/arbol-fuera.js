/* 🌳 EL KARDEX FUERA DEL MAPA: hace que las habilidades del árbol jalen en las peleas que viven en su propia página
     (boss-angel.html, barberia-jp.html y plano-espiritual.html). Va DESPUÉS de arbol-arte.js, arbol-poderes.js y arbol.js, y ANTES del juego.
     Lee lo que aprendiste (espacio.kardex.v1), arma los poderes de arbol-poderes.js y pone lo que en el mapa pone mapa.js:
     los circulitos Z y X, la cámara lenta, tu dinero para el soborno y el cambio de arma con Q.
     - ArbolFuera.fx()      → lo que suma el árbol, para las cuentas del principio de cada página (def, regen y vel van en 0: esas las da el poder en vivo)
     - ArbolFuera.crear(op) → los mismos poderes que en el mapa + capas(), pinta() y reloj. Cada página le dice cómo es su mundo. */
(function (global) {
  "use strict";
  const TAU = Math.PI * 2, leer = (k, d) => { try { const t = localStorage.getItem(k); return t === null ? d : JSON.parse(t); } catch (e) { return d; } }, escribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin guardado */ } };
  const SALDO = "espacio.saldo.v1", TORTA = "espacio.tortaListaEn.v1", PISTOLA = "espacio.pistola.v1", COMPRADAS = "espacio.armasCompradas.v1";

  /* ---------- lo que aprendiste (mismas cuentas que aplica() en arbol.js) ---------- */
  const N = global.ArbolDatos.N, tengo = new Set(((leer("espacio.kardex.v1", null) || {}).n || []).filter(id => N[id])), sumas = {};
  const tiene = id => tengo.has(id), x = () => (tengo.has("titulo") ? 1.2 : 1), suma = k => sumas[k] || 0;
  tengo.forEach(id => Object.entries(N[id].fx || {}).forEach(([k, v]) => { sumas[k] = (sumas[k] || 0) + v * (k === "vida" || v < 0 ? 1 : x()); }));
  const menos = (k, tope = 0.6) => 1 - Math.min(tope, suma(k)), mas = k => 1 + suma(k);
  const fx = () => ({ vida: suma("vida"), dano: suma("dano"), def: 0, regen: 0, vel: 0 });

  /* ---------- la cámara lenta: se frena el reloj de TODA la página (performance.now y los cuadros), así todo va parejo ---------- */
  let frena = null;
  function ponReloj() {
    const P = global.performance, real = P.now.bind(P), raf = global.requestAnimationFrame.bind(global); let base = real(), mio = base, tasa = 1; const a = r => mio + (r - base) * tasa;
    const ajusta = () => { const q = 1 - frena(); if (q !== tasa) { const r = real(); mio = a(r); base = r; tasa = q; } };
    P.now = () => a(real()); global.requestAnimationFrame = f => raf(t => { ajusta(); f(a(t)); });
  }

  const CSS = `
  .af-hud { position:fixed; z-index:5; display:flex; gap:12px; pointer-events:none; } .af-hud[hidden] { display:none; }
  .af-hud .ee-tp { position:relative; width:54px; height:54px; border-radius:50%; display:flex; align-items:center; justify-content:center; box-shadow:0 6px 20px rgba(0,0,0,.35); } .af-hud .ee-tp[hidden] { display:none; }
  .af-hud .ee-tp::before { content:""; position:absolute; inset:6px; border-radius:50%; background:rgba(0,18,11,.95); }
  .af-hud .ee-tp::after { content:attr(data-tecla); position:absolute; right:-4px; bottom:-4px; min-width:20px; padding:2px 5px; box-sizing:border-box; border-radius:7px; background:#facc15; color:#111; border:2px solid #111; font:900 12px system-ui; text-align:center; line-height:1.1; }
  .af-hud svg { position:relative; width:46%; height:46%; fill:none; stroke:#fff; stroke-width:2.2; stroke-linecap:round; stroke-linejoin:round; } .af-hud .kx-hud--listo svg { stroke:#E2FF3B; } .af-hud .kx-hud--listo { animation:af-late 1.1s ease-in-out infinite; }
  @keyframes af-late { 50% { transform:scale(1.12); } } @media (prefers-reduced-motion:reduce) { .af-hud .kx-hud--listo { animation:none; } }`;

  // Los alumnos de los becarios: cada quien con su color
  const PIEL = ["#f1c9a5", "#e0b08a", "#c68642", "#8d5524"], PELO = ["#1b1410", "#3b2313", "#6b4423", "#b5523b"], ROPA = ["#2563eb", "#db2777", "#0d9488", "#d97706", "#7c3aed"], PANT = ["#1f2937", "#374151", "#312e81"];
  const alumno = s => { const r = n => Math.abs(Math.floor(Math.sin(s * 12.9898 + n * 78.233) * 43758.5453)), de = (l, n) => l[r(n) % l.length]; return { piel: de(PIEL, 1), pelo: de(PELO, 2), ropa: de(ROPA, 3), pantalon: de(PANT, 4) }; };

  /* op: { jug, c(), P(x,y), vida(), ponVida(v), vidaMax(), moral(), ponMoral(v), enemigos(), inmune(e), quita(e,d), arma(), bala(b), onda(ang,d), armaId(), armas:[ids], ponArma(id),
           enfria: { tp(ms), raqueta(ms), torta(ms) }, avisar(t), temblor(n), audio() → {ctx,vol}, avatar(g,ap,o), ap, alcance, hud:{left,bottom}, activo(), marco(g) } */
  function crear(op) {
    const ya = () => global.performance.now(), boom = []; let alto = [];
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    const hud = document.createElement("div"); hud.className = "af-hud"; hud.hidden = true; Object.entries(op.hud).forEach(([k, v]) => { hud.style[k] = v + "px"; }); document.body.appendChild(hud);

    const NOTAS = { tic: [[1500, 0.05, "square", 0.05]], ok: [[660, 0.09, "triangle", 0.16], [990, 0.16, "triangle", 0.16, 0.08]], mueve: [[880, 0.07, "triangle", 0.16], [1320, 0.12, "triangle", 0.14, 0.05]],
      tiras: [[392, 0.1, "sawtooth", 0.09], [523, 0.1, "sawtooth", 0.09, 0.08], [784, 0.22, "sawtooth", 0.09, 0.16]], golpe: [[150, 0.25, "square", 0.16], [75, 0.4, "sawtooth", 0.16, 0.04]], boom: [[110, 0.35, "sawtooth", 0.18], [55, 0.5, "square", 0.14, 0.03]] };
    function suena(t) {
      const a = op.audio(); if (!a || !a.ctx || !a.vol) return;
      try { (NOTAS[t] || NOTAS.tic).forEach(([f, dur, tipo, v, en = 0]) => { const o = a.ctx.createOscillator(), g = a.ctx.createGain(), t0 = a.ctx.currentTime + en; o.type = tipo; o.frequency.setValueAtTime(f, t0); if (t === "golpe" || t === "boom") o.frequency.exponentialRampToValueAtTime(f * 0.4, t0 + dur); g.gain.setValueAtTime(v * a.vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g).connect(a.ctx.destination); o.start(t0); o.stop(t0 + dur + 0.02); }); } catch (e) { /* sin sonido */ }
    }
    const recarga = (ms, l) => { if (l.includes("torta")) op.enfria.torta(ms); if (l.includes("tp")) op.enfria.tp(ms); if (l.includes("raqueta")) op.enfria.raqueta(ms); };
    const saldo = () => Math.max(0, +leer(SALDO, 0) || 0);
    function sigArma() {
      const l = (leer(COMPRADAS, null) || []).filter(id => op.armas.includes(id)), id = op.armaId(); if (!l.includes(id)) l.unshift(id); if (l.length < 2) { op.avisar("Solo tienes un arma."); return false; }
      const s = l[(l.indexOf(id) + 1) % l.length]; op.ponArma(s); escribir(PISTOLA, s); suena("mueve"); return true;
    }
    const api = { jug: op.jug, ahora: ya, c: op.c, P: op.P, S2: 40, alcance: op.alcance || 1, lejosX: 60 /* el definitivo le llega a tu jefe esté donde esté */, vida: op.vida, ponVida: op.ponVida, vidaMax: op.vidaMax, moral: op.moral, ponMoral: v => op.ponMoral(Math.max(0, v)),
      enemigos: op.enemigos, inmune: op.inmune, quita: op.quita, derrotar: () => {}, arma: op.arma, balas: () => ({ push: op.bala }), onda: op.onda, recarga, sigArma, avisar: op.avisar, temblor: op.temblor, suena, saldo, paga: n => escribir(SALDO, saldo() - n),
      reto: () => false, enCasa: () => false, dios: () => true /* toda la página es UNA pelea: el soborno no se vuelve a vender */, hud: () => hud,
      explota: (px, py) => { boom.push({ x: px, y: py, t0: ya() }); op.temblor(9); suena("boom"); }, avatar: (g, o) => op.avatar(g, op.ap(), o, true), avatarDe: (g, ap, o) => op.avatar(g, ap, o), avatarAl: alumno };
    const K = global.ArbolPoderes.crear(api, { tiene, suma, x }); K.alCambiar(); frena = () => (op.activo() ? K.freno() : 0); if (["ef6", "in15", "co15"].some(tiene)) ponReloj();

    const pinta = l => { if (!l.length) return; const g = op.c(); g.save(); if (op.marco) op.marco(g); l.forEach(d => { g.save(); d.fn(); g.restore(); }); g.restore(); };
    function capas() {                                             // lo de este cuadro, en dos montones: lo que va en el piso y lo que va encima
      const dyn = [], t = ya(); K.dibuja(dyn); dyn.sort((a, b) => a.h - b.h || a.y - b.y); for (let i = boom.length - 1; i >= 0; i--) if (t - boom[i].t0 > 420) boom.splice(i, 1);
      boom.forEach(b => dyn.push({ y: b.y + 1, h: 99, fn: () => { const g = op.c(), [px, py] = op.P(b.x, b.y), q = (t - b.t0) / 420, r = 112 * (1 - (1 - q) ** 3); g.globalCompositeOperation = "lighter"; const gr = g.createRadialGradient(px, py - 14, 0, px, py - 14, r); gr.addColorStop(0, `rgba(255,240,255,${1 - q})`); gr.addColorStop(0.5, `rgba(192,132,252,${0.75 * (1 - q)})`); gr.addColorStop(1, "rgba(124,58,237,0)"); g.fillStyle = gr; g.beginPath(); g.arc(px, py - 14, r, 0, TAU); g.fill(); g.strokeStyle = `rgba(233,213,255,${1 - q})`; g.lineWidth = 7 * (1 - q); g.beginPath(); g.arc(px, py - 14, r * 0.92, 0, TAU); g.stroke(); } }));
      alto = dyn.filter(d => d.h >= 90); return { piso: dyn.filter(d => d.h < 90), alto };
    }
    return Object.assign(K, { tiene, suma, x, menos, mas, capas, pintaPiso: () => pinta(capas().piso), pintaAlto: () => pinta(alto),
      verHud: v => { if (hud.hidden === v) hud.hidden = !v; }, dashListoEn: () => (K.S.dash >= 1 ? 0 : K.S.dashT),
      enfriaTorta: ms => { const en = +leer(TORTA, 0) || 0; if (en > Date.now()) escribir(TORTA, Math.max(Date.now(), en - ms)); },
      ayuda: () => [tiene("li8") && "Z: porra", (tiene("in15") || tiene("co15")) && "X: definitivo", tiene("in8") && "Q: cambiar de arma"].filter(Boolean).join(" · ") });
  }
  global.ArbolFuera = { fx, tiene, suma, menos, mas, crear };
})(window);
