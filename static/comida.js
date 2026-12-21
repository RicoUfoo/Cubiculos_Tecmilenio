/* 🍟 LO QUE HACE LA COMIDA: ya no cura. Unas sirven de CARNADA para la pesca y las otras son de CHISTE (no cambian la vida, el daño ni la velocidad).
     Va ANTES de mapa.js. mapa.js llama: come(id) al usarla · lanza() en cada lanzada de pesca · antes()/despues()/ropa() al dibujarte · paso() y dibuja() en cada cuadro.
     ►► Para cambiar una comida, edita COMIDAS. Carnadas: pica (cuánto tarda en picar), jala (tiempo para reaccionar), suelta (qué tan rápido se escapa), pez (qué tan rápido nada),
        barra (tamaño de la barra verde), raro (suerte con lo raro). De chiste: ch = el efecto, s = segundos que dura. */
(function (global) {
  "use strict";
  const TAU = Math.PI * 2, LANZADAS = 5, TOPE = 15;
  const COMIDAS = {
    // carnadas
    galletas: { pesca: { pica: 0.5 }, d: "Migajas: los peces pican al doble de rápido." },
    papitas: { pesca: { suelta: 0.65 }, d: "Dedos grasosos: el pez se te escapa más despacio." },
    cafe: { pesca: { jala: 2 }, d: "Bien despierto: tienes el doble de tiempo para jalar cuando pica." },
    torta: { pesca: { raro: 1.25 }, d: "Carnada de lujo: tantita más suerte con lo raro." },
    "cafe-helado": { pesca: { pez: 0.85 }, d: "Pulso frío: el pez nada un poco más lento." },
    "elote-preparado": { pesca: { barra: 1.15 }, d: "Granitos al agua: la barra verde crece un poco." },
    esquites: { pesca: { barra: 1.1, pica: 0.7 }, d: "Con todo: pican más rápido y la barra verde crece tantito." },
    // de chiste
    agua: { ch: "ganas", s: 40, d: "Te dan unas ganas horribles de ir al baño." },
    capuchino: { ch: "bigote", s: 90, d: "Se te queda un bigotote de espuma." },
    frappe: { ch: "hielo", s: 20, d: "Se te congela el cerebro." },
    cono: { ch: "cono", s: 90, d: "Se te embarra en la cabeza. Ahora eres unicornio." },
    "malteada-vainilla": { ch: "eructo", s: 45, d: "Unos eructos que se oyen hasta el Coliseo." },
    "malteada-chocolate": { ch: "pedos", s: 40, d: "Te cae pesada: vas dejando nubecitas." },
    "malteada-fresa": { ch: "amor", s: 45, d: "Andas enamorado de la vida y sueltas corazones." },
    "malteada-galleta": { ch: "gordo", s: 45, d: "Te inflas como globo." },
    "nieve-limon": { ch: "chiquito", s: 40, d: "Está tan ácida que te encoges." },
    "raspado-tamarindo": { ch: "lumbre", s: 30, d: "Echas lumbre por la boca. No quema a nadie." },
  };
  const DICE = { ganas: ["¡ME ANDO!", "¿Dónde está el baño?", "No aguanto…"], bigote: ["Bonjour.", "Distinguido."], hielo: ["¡MI CEREBRO!", "Brrrrr…"], cono: ["Soy un unicornio.", "¿Qué me ves?"], eructo: ["¡BRRRAAAP!", "¡BUUURP!", "Salud."], pedos: ["Yo no fui.", "Prrrt.", "Fue el perro."],
    amor: ["Qué bonito día.", "Te quiero, pared."], gordo: ["Uf… ya me llené.", "No me empujen, ruedo."], chiquito: ["¡ÁCIDO!", "¿Por qué todo es tan grande?"], lumbre: ["¡PICA, PICA!", "¡AGUAAA!"] };

  function crear(api) {                                            // api: { ahora, c(), P, jug, nombre(id), mas() (lo que alarga el kardex), suena(hz, s), leer, escribir }
    const CLAVE = "espacio.carnada.v1", ya = api.ahora, part = [], azar = Math.random; let ch = null, dice = null, sigDice = 0, sigPart = 0, car = api.leer(CLAVE, null);
    if (!car || !COMIDAS[car.id] || !COMIDAS[car.id].pesca || !(car.n > 0)) car = null;
    const guarda = () => api.escribir(CLAVE, car), hay = k => !!ch && ch.k === k && ya() < ch.hasta;

    function come(id) {                                            // regresa lo que sale en el aviso
      const q = COMIDAS[id]; if (!q) return `Te comiste: ${api.nombre(id)}. Estaba rico.`;
      if (q.pesca) { const n = Math.round(LANZADAS * api.mas()), igual = car && car.id === id; car = { id, n: Math.min(TOPE, (igual ? car.n : 0) + n) }; guarda(); return `🎣 ${q.d} Te dura ${car.n} lanzadas.`; }
      const t = ya(); ch = { k: q.ch, id, t0: t, hasta: t + q.s * 1000 * api.mas() }; part.length = 0; dice = null; sigDice = t + 700; return q.d;
    }
    function lanza() { if (!car) return {}; const p = COMIDAS[car.id].pesca; car.n--; if (car.n <= 0) car = null; guarda(); return p; }
    const desc = id => { const q = COMIDAS[id]; return q ? `${q.pesca ? `Para pescar (${Math.round(LANZADAS * api.mas())} lanzadas). ` : "De chiste. "}${q.d}` : "Sabe rico. No hace nada."; };
    const textoPesca = () => (car ? `Carnada: ${api.nombre(car.id)} · quedan ${car.n}` : "");
    const estado = () => [car && `🎣 ${textoPesca()}`, ch && ya() < ch.hasta && `Traes encima: ${api.nombre(ch.id)}`].filter(Boolean).join(" · ");

    /* ---------- cada cuadro ---------- */
    function paso() {
      const t = ya(); for (let i = part.length - 1; i >= 0; i--) if (t - part[i].t0 > part[i].vida) part.splice(i, 1);
      if (!ch) return; if (t >= ch.hasta) { ch = null; dice = null; return; }
      const j = api.jug, pon = (tipo, vida, o = {}) => { if (part.length < 60) part.push({ tipo, x: j.x, y: j.y, t0: t, vida, s: azar() * 9, g: azar() - 0.5, ...o }); };
      if (t > sigDice) { const l = DICE[ch.k]; dice = { txt: l[Math.floor(azar() * l.length)], t0: t }; sigDice = t + 6000 + azar() * 4000; if (ch.k === "eructo") { api.suena(95, 0.35); pon("onda", 700); } if (ch.k === "pedos") api.suena(70, 0.22); }
      if (t > sigPart) {
        if (ch.k === "pedos" && j.mov) { pon("nube", 1700); sigPart = t + 260; } else if (ch.k === "amor") { pon("corazon", 1500); sigPart = t + 420; } else if (ch.k === "hielo") { pon("copo", 900); sigPart = t + 130; }
        else if (ch.k === "lumbre") { pon("flama", 420, { dir: j.dir }); sigPart = t + 45; } else if (ch.k === "ganas") { pon("gota", 600); sigPart = t + 380; } else sigPart = t + 200;
      }
    }

    /* ---------- dibujo ---------- */
    const alto = () => (hay("cono") ? 22 : 0);                     // con el cono puesto, tu nombre y el globito suben para no taparlo
    const LADO = { right: 1, left: -1, up: 0, down: 0 };
    function antes(c, px, py) {                                    // mueve o encoge a tu monito (despues() lo regresa)
      c.save(); if (!ch) return; const t = ya(), dentro = Math.min(1, (t - ch.t0) / 350, Math.max(0, (ch.hasta - t) / 350)), quieto = api.calma();
      if (hay("chiquito")) { const e = 1 - 0.42 * dentro; c.translate(px, py + 14); c.scale(e, e); c.translate(-px, -py - 14); }
      else if (hay("ganas") && !quieto) { c.translate(px, py + 14); c.rotate(Math.sin(t / 75) * 0.07); c.translate(-px + Math.sin(t / 110) * 2.5, -py - 14); }
      else if (hay("hielo") && !quieto) c.translate(Math.sin(t / 17) * 1.6, 0);
    }
    function despues(c, px, py) {                                  // lo que traes en la cara y en la cabeza
      const t = ya(), d = api.jug.dir, s = LADO[d] || 0;
      if (hay("bigote") && d !== "up") { const x = px + s * 7, y = py - 34; c.fillStyle = "#fffaf0"; c.strokeStyle = "#c9a27a"; c.lineWidth = 1.4; c.beginPath(); (s ? [0, 4 * s] : [-5.5, 0, 5.5]).forEach(q => { c.moveTo(x + q + 4.2, y); c.arc(x + q, y, 4.2, 0, TAU); }); c.stroke(); c.fill(); }
      if (hay("cono")) { c.save(); c.translate(px - s * 2, py - 55); c.rotate(s * 0.2); c.fillStyle = "#f9a8d4"; c.strokeStyle = "#7c2d12"; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 1, 11, 6.5, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = "#e0a458"; c.beginPath(); c.moveTo(-7.5, -2); c.lineTo(7.5, -2); c.lineTo(0, -27); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 0.9; c.beginPath(); c.moveTo(-5, -8); c.lineTo(4, -3); c.moveTo(-3, -15); c.lineTo(5.5, -8); c.moveTo(5, -8); c.lineTo(-4, -3); c.stroke(); c.restore(); }
      if (hay("hielo")) { c.save(); c.globalAlpha = 0.42; c.fillStyle = "#7dd3fc"; c.beginPath(); c.ellipse(px, py - 41, 13, 14, 0, 0, TAU); c.fill(); c.restore(); }
      if (hay("lumbre")) { c.save(); c.globalAlpha = 0.3 + 0.12 * Math.sin(t / 90); c.fillStyle = "#ef4444"; c.beginPath(); c.ellipse(px, py - 41, 13, 14, 0, 0, TAU); c.fill(); c.restore(); }
      c.restore();
    }
    const ropa = ap => (hay("gordo") ? { ...ap, gordo: 1 + 0.6 * Math.min(1, (ya() - ch.t0) / 600, Math.max(0, (ch.hasta - ya()) / 600)) || 1 } : ap);
    function globo(c, px, py) {                                    // lo que vas diciendo
      if (!dice || !ch) return; const t = ya() - dice.t0; if (t > 2400) { dice = null; return; } c.save(); c.globalAlpha = Math.min(1, t / 120, (2400 - t) / 250); c.font = '800 15px BarlowP3, system-ui, sans-serif'; c.textAlign = "center"; c.textBaseline = "middle"; const w = c.measureText(dice.txt).width + 22, y = py - 100 - alto();
      c.fillStyle = "#00120B"; c.beginPath(); c.moveTo(px - w / 2 - 4, y - 14); c.lineTo(px + w / 2 + 4, y - 17); c.lineTo(px + w / 2, y + 15); c.lineTo(px + 6, y + 13); c.lineTo(px, y + 22); c.lineTo(px - 6, y + 13); c.lineTo(px - w / 2, y + 13); c.closePath(); c.fill(); c.fillStyle = "#E2FF3B"; c.fillText(dice.txt, px, y - 1); c.restore();
    }
    function dibuja(dyn) {
      const c = api.c(), t = ya(); part.forEach(q => dyn.push({ k: q.x + q.y + (q.tipo === "nube" ? -0.3 : 0.04), h: 101, fn: () => {
        const [px, py] = api.P(q.x, q.y), f = (t - q.t0) / q.vida; c.save(); c.globalAlpha = 1 - f;
        if (q.tipo === "nube") { c.fillStyle = "rgba(146,120,60,.6)"; [[0, 0, 9], [9, 3, 7], [-9, 2, 7]].forEach(([x, y, r]) => { c.beginPath(); c.arc(px + x * (1 + f) + q.g * 8, py - 4 + y - f * 16, r * (0.6 + f), 0, TAU); c.fill(); }); }
        else if (q.tipo === "corazon") { const x = px + q.g * 46 + Math.sin(f * 6 + q.s) * 5, y = py - 34 - f * 42, r = 5.5; c.fillStyle = "#ff5c93"; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 2, y - r * 0.6, x - r * 0.7, y - r * 1.9, x, y - r * 0.5); c.bezierCurveTo(x + r * 0.7, y - r * 1.9, x + r * 2, y - r * 0.6, x, y + r); c.fill(); }
        else if (q.tipo === "copo") { const x = px + q.g * 44, y = py - 58 + f * 40; c.strokeStyle = "#e0f2fe"; c.lineWidth = 1.6; c.beginPath(); for (let k = 0; k < 3; k++) { const a = k * TAU / 6 + q.s; c.moveTo(x - Math.cos(a) * 4, y - Math.sin(a) * 4); c.lineTo(x + Math.cos(a) * 4, y + Math.sin(a) * 4); } c.stroke(); }
        else if (q.tipo === "gota") { c.fillStyle = "#7dd3fc"; c.beginPath(); c.arc(px + Math.sign(q.g) * (12 + f * 14), py - 46 - Math.sin(f * Math.PI) * 14 + f * 12, 2.8, 0, TAU); c.fill(); }
        else if (q.tipo === "onda") { c.strokeStyle = "#bef264"; c.lineWidth = 4 * (1 - f); c.beginPath(); c.arc(px, py - 34, 14 + f * 70, 0, TAU); c.stroke(); }
        else if (q.tipo === "flama") { const s = LADO[q.dir] || 0, v = q.dir === "up" ? -1 : q.dir === "down" ? 1 : 0, L = 10 + f * 44; c.globalCompositeOperation = "lighter"; c.fillStyle = f < 0.35 ? "rgba(255,230,120,.85)" : "rgba(255,110,30,.7)"; c.beginPath(); c.arc(px + s * L + (s ? 0 : q.g * 16 * f), py - 34 + v * L * 0.7 + (s ? q.g * 18 * f : 0), 3 + f * 8, 0, TAU); c.fill(); }
        c.restore(); } }));
    }
    return { come, lanza, desc, textoPesca, estado, paso, dibuja, antes, despues, ropa, globo, alto, quita: () => { ch = null; car = null; guarda(); }, chiste: () => (ch ? ch.k : null), carnada: () => car };
  }
  global.Comida = { COMIDAS, crear };
})(typeof window !== "undefined" ? window : globalThis);
