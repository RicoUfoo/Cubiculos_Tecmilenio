/* 🏛️ EL ATRIO: lo que se ve para abajo desde el segundo y el tercer piso. Son los pisos DE VERDAD (con su gente, el escenario, Loxo…),
     más chiquitos mientras más abajo estén, y se recorren con la cámara. Va ANTES de mapa.js.
     Cada piso se pinta en un lienzo aparte, poquito en cada cuadro (PRESU ms), para que no se trabe; la gente que camina va encima, en vivo.
     ►► S1 = tamaño del piso que sigue · S2 = el de dos pisos abajo · PAR = cuánto se mueve con la cámara · OFF = qué parte del primer piso queda en medio. */
(function (global) {
  "use strict";
  const U = 40, TAU = Math.PI * 2, AT = { S1: 0.72, S2: 0.55, LOSA: 0.055, PAR: 0.4, PRESU: 2.5, DESCANSO: 450, RES: 30, CX: 35.8, CY: 42 };

  function crear(api) {                                            // api: { c, con(g, fn), decals, estaticos, cam, pantalla, ahora, noche, avatar, gente, FY, pisos: {2: y0, 3: y0}, hueco: [x0, dy0, x1, dy1] }
    const H = api.hueco, CX = (H[0] + H[2]) / 2, rectH = y0 => [H[0], y0 + H[1], H[2], y0 + H[3]];
    /* ---------- un piso pintado aparte ---------- */
    function capa(x0, y0, x1, y1, hueco) {
      const lienzo = () => { const q = document.createElement("canvas"); q.width = Math.round((x1 - x0) * AT.RES); q.height = Math.round((y1 - y0) * AT.RES); return q; }; let frente = null, atras = null, cola = null, i = 0, g = null, visto = 0, listo = 0;
      const empieza = () => { atras = atras || lienzo(); g = atras.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, atras.width, atras.height); const k = AT.RES / U; g.setTransform(k, 0, 0, k, -x0 * AT.RES, -y0 * AT.RES); i = 0;
        cola = api.decals.slice(); if (hueco) cola.push(() => g.clearRect(hueco[0] * U, hueco[1] * U, (hueco[2] - hueco[0]) * U, (hueco[3] - hueco[1]) * U)); api.estaticos.filter(e => e.cy !== undefined && e.cy > y0 - 14 && e.cy < y1 + 14).sort((a, b) => a.h - b.h || a.k - b.k).forEach(e => cola.push(e.fn)); };
      const avanza = ms => { if (!cola) empieza(); const fin = global.performance.now() + ms; api.con(g, () => { while (i < cola.length) { g.save(); try { cola[i](); } catch (e) { /* (alguien que ahorita no se dibuja) */ } g.restore(); i++; if (i % 6 === 0 && global.performance.now() > fin) break; } }); if (i >= cola.length) { [frente, atras] = [atras, frente]; cola = null; return true; } return false; };
      return { x0, y0, x1, y1, paso: () => { const t = global.performance.now(); if (!frente || t - visto > 1500) { if (frente || !visto) cola = null; if (avanza(6)) listo = t; } else if (cola || t - listo > AT.DESCANSO) { if (avanza(AT.PRESU)) listo = t; } visto = t; }, img: () => frente, lista: () => !!frente };
    }
    const FY = api.FY, P1 = capa(9, FY + 23.5, 64, FY + 70, null), P2 = capa(10, api.pisos[2], 56, api.pisos[2] + 48, rectH(api.pisos[2])); let turno = 0;

    /* ---------- perspectiva ---------- */
    const fuga = y0 => { const cy = y0 + (H[1] + H[3]) / 2, k = AT.PAR; return [CX * (1 - k) + api.cam.px / U * k, cy * (1 - k) + api.cam.py / U * k]; };   // hacia dónde «se va» todo
    const recta = (r, v, s) => [v[0] + (r[0] - v[0]) * s, v[1] + (r[1] - v[1]) * s, v[0] + (r[2] - v[0]) * s, v[1] + (r[3] - v[1]) * s];
    const en = (c, v, s, ox, oy, fn) => { c.save(); c.translate(v[0] * U, v[1] * U); c.scale(s, s); c.translate(-(v[0] + ox) * U, -(v[1] + oy) * U); fn(); c.restore(); };   // (ox, oy): de qué punto del mapa salen
    const poli = (c, l, col) => { c.beginPath(); l.forEach(([x, y], i) => (i ? c.lineTo(x * U, y * U) : c.moveTo(x * U, y * U))); c.closePath(); c.fillStyle = col; c.fill(); };
    function losa(c, a, b) {                                       // el canto del piso: se ven las cuatro caras por dentro del hueco
      const [x0, y0, x1, y1] = a, [u0, v0, u1, v1] = b; poli(c, [[x0, y0], [x1, y0], [u1, v0], [u0, v0]], "#b9ab8e"); poli(c, [[x0, y0], [u0, v0], [u0, v1], [x0, y1]], "#9c8f75"); poli(c, [[x1, y0], [x1, y1], [u1, v1], [u1, v0]], "#8d8069"); poli(c, [[x0, y1], [u0, v1], [u1, v1], [x1, y1]], "#776b57");
      const m = (p, q) => p + (q - p) * 0.62; c.lineWidth = 5; c.strokeStyle = "rgba(47,109,82,.9)"; c.strokeRect(m(x0, u0) * U, m(y0, v0) * U, (m(x1, u1) - m(x0, u0)) * U, (m(y1, v1) - m(y0, v0)) * U);       // franja verde de la escuela
      c.lineWidth = 2; c.strokeStyle = "#3a3128"; c.strokeRect(u0 * U, v0 * U, (u1 - u0) * U, (v1 - v0) * U); c.beginPath(); [[x0, y0, u0, v0], [x1, y0, u1, v0], [x0, y1, u0, v1], [x1, y1, u1, v1]].forEach(q => { c.moveTo(q[0] * U, q[1] * U); c.lineTo(q[2] * U, q[3] * U); }); c.stroke();
    }
    function sombras(c, r, ancho, a) {                             // la sombra que hace la losa sobre lo de abajo
      const [x0, y0, x1, y1] = r.map(q => q * U), w = ancho * U; [[x0, y0, x1 - x0, w, 0, 1, 1], [x0, y1 - w * 0.5, x1 - x0, w * 0.5, 0, -1, 0.6], [x0, y0, w * 0.75, y1 - y0, 1, 0, 0.8], [x1 - w * 0.75, y0, w * 0.75, y1 - y0, -1, 0, 0.8]].forEach(([x, y, ww, hh, dx, dy, k]) => { const g = c.createLinearGradient(dx < 0 ? x + ww : x, dy < 0 ? y + hh : y, dx > 0 ? x + ww : x, dy > 0 ? y + hh : y); g.addColorStop(0, `rgba(16,12,20,${a * k})`); g.addColorStop(1, "rgba(16,12,20,0)"); c.fillStyle = g; c.fillRect(x, y, ww, hh); });
    }
    const recorta = (c, r) => { c.beginPath(); c.rect(r[0] * U, r[1] * U, (r[2] - r[0]) * U, (r[3] - r[1]) * U); c.clip(); };
    const anda = (c, q, n, s) => api.gente().forEach(w => { if (w.x > q.x0 && w.x < q.x1 && w.y > n && w.y < s) api.avatar(c, w.ap, { x: w.x * U, y: w.y * U, dir: w.dir, mov: w.mov, paso: w.paso }); });
    const pinta = (c, q) => { if (q.lista()) c.drawImage(q.img(), q.x0 * U, q.y0 * U, (q.x1 - q.x0) * U, (q.y1 - q.y0) * U); };

    /* ---------- las paredes de enfrente y de atrás: tapan lo que queda AFUERA de ese piso (el jardín, la calle, los baños) ----------
       y: dónde está la pared en el mapa · s0 → s1: del piso al techo · puertas: [x0, x1, letrero] */
    function pared(c, v, ox, oy, y, x0, x1, s0, s1, norte, puertas = [], nombre = "") {
      const p = (x, k) => { const s = s0 + (s1 - s0) * k; return [v[0] + (x - ox - v[0]) * s, v[1] + (y - oy - v[1]) * s]; }, franja = (a, b, k0, k1, col) => poli(c, [p(a, k0), p(b, k0), p(b, k1), p(a, k1)], col), alto = Math.abs(p(0, 1)[1] - p(0, 0)[1]); if (norte ? p(0, 1)[1] >= p(0, 0)[1] : p(0, 1)[1] <= p(0, 0)[1]) return;
      franja(x0, x1, 0, 1.25, norte ? "#d8cbab" : "#a89a7c"); franja(x0, x1, 0.86, 1.25, norte ? "#c4b696" : "#95886c"); franja(x0, x1, 0, 0.07, "#6f6350"); franja(x0, x1, 0.66, 0.74, "#2f6d52");
      c.lineWidth = 1; c.strokeStyle = "rgba(90,76,54,.22)"; c.beginPath(); for (let x = Math.ceil(x0 / 3) * 3; x < x1; x += 3) { const a = p(x, 0.07), b = p(x, 0.66); c.moveTo(a[0] * U, a[1] * U); c.lineTo(b[0] * U, b[1] * U); } c.stroke();
      const noche = Math.min(1, api.noche()), raya = (a, b) => { c.beginPath(); c.moveTo(a[0] * U, a[1] * U); c.lineTo(b[0] * U, b[1] * U); c.stroke(); };
      puertas.forEach(([a, b, col]) => {                           // marco, vidrio, brillo y la raya de en medio
        franja(a - 0.18, b + 0.18, 0, 0.6, "#2b3038"); franja(a, b, 0, 0.55, col || (noche > 0.5 ? "#1c2a4a" : "#a9d8ea")); if (!col) { franja(a + (b - a) * 0.12, a + (b - a) * 0.2, 0.06, 0.5, "rgba(255,255,255,.35)"); franja(a + (b - a) * 0.6, a + (b - a) * 0.74, 0.06, 0.5, "rgba(255,255,255,.28)"); }
        c.strokeStyle = "#2b3038"; c.lineWidth = 2.5; raya(p((a + b) / 2, 0), p((a + b) / 2, 0.55)); if (!col) { c.lineWidth = 2; raya(p(a, 0.4), p(b, 0.4)); } });
      if (nombre && alto > 1) { const m = p(37, 0.36), s = (s0 + s1) / 2; c.save(); c.translate(m[0] * U, m[1] * U); c.scale(s, Math.min(1, alto / 3.6) * s); c.font = "400 46px ArchivoP3, 'Arial Black', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "rgba(50,38,22,.45)"; c.fillText(nombre, 3, 4); c.fillStyle = "#2f6d52"; c.fillText(nombre, 0, 0); c.restore(); }
      c.strokeStyle = "#3a3128"; c.lineWidth = 2; raya(p(x0, 0), p(x1, 0));
    }
    const NORTE = FY + 24, SUR = FY + 68, paredes1 = (c, v, ox, oy, s0, s1) => { pared(c, v, ox, oy, NORTE, 0, 64, s0, s1, true, [[21.4, 26.8], [47.6, 53.3]], "TETAS DEL MILENIO"); pared(c, v, ox, oy, SUR, 0, 64, s0, s1, false, [[26.2, 29.4, "#2f6fd0"], [43.6, 47, "#d0417f"]]); };

    /* ---------- tiras de foquitos que cuelgan a media altura ---------- */
    const FOCOS = [[0.16, 0.24, 0.9], [0.5, 0.42, 0.86], [0.8, 0.72, 0.9]];   // [alto a la izquierda, alto a la derecha, qué tan arriba]
    function tiras(r, v, fn) { FOCOS.forEach(([a, b, s], n) => { const h = r[3] - r[1], q = recta([r[0], r[1] + h * a, r[2], r[1] + h * b], v, s), p = []; for (let i = 0; i <= 18; i++) { const t = i / 18; p.push([q[0] + (q[2] - q[0]) * t, q[1] + (q[3] - q[1]) * t + Math.sin(t * Math.PI) * 1.5 + Math.sin(api.ahora() / 1400 + t * 5 + n) * 0.05]); } fn(p, n, r[1] + h * a, r[1] + h * b); }); }

    // los rayos de sol van ya pintados en una imagen: como forma con degradado daban un tirón la primera vez
    const RAYOS = [2.6, 4.2].map(w => { const q = document.createElement("canvas"); q.width = 224; q.height = 512; const g = q.getContext("2d", { willReadFrequently: true }), k = q.width / (w + 7), l = g.createLinearGradient(0, 0, 0, q.height); l.addColorStop(0, "rgb(255,244,205)"); l.addColorStop(1, "rgba(255,244,205,0)"); g.fillStyle = l; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * k, 0); g.lineTo((w + 7) * k, q.height); g.lineTo(5 * k, q.height); g.fill(); return q; });

    const ve = y0 => { const [w, h, z] = api.pantalla(), { px, py } = api.cam, r = rectH(y0); return Number.isFinite(px) && r[0] * U < px + w / 2 / z && r[2] * U > px - w / 2 / z && r[1] * U < py + h / 2 / z && r[3] * U > py - h / 2 / z; };
    const off1 = y0 => [AT.CX - CX, FY + AT.CY - (y0 + (H[1] + H[3]) / 2)];

    function dibuja(num) {
      const y0 = api.pisos[num]; if (!ve(y0)) return; const c = api.c(), v = fuga(y0), r = rectH(y0), [ox, oy] = off1(y0), t = api.ahora() / 1000;
      if (num === 3) { if (!P1.lista() || !P2.lista()) { P1.paso(); P2.paso(); } else (turno++ % 4 ? P1 : P2).paso(); } else P1.paso();
      c.save(); recorta(c, r); c.fillStyle = "#1a1714"; c.fillRect(r[0] * U, r[1] * U, (r[2] - r[0]) * U, (r[3] - r[1]) * U);
      const s1 = num === 3 ? AT.S2 : AT.S1; en(c, v, s1, ox, oy, () => pinta(c, P1)); paredes1(c, v, ox, oy, s1, num === 3 ? AT.S1 - AT.LOSA * 0.8 : 1 - AT.LOSA); en(c, v, s1, ox, oy, () => anda(c, P1, NORTE + 0.3, SUR - 0.1));
      c.fillStyle = num === 3 ? "rgba(34,30,52,.2)" : "rgba(34,30,52,.1)"; c.fillRect(r[0] * U, r[1] * U, (r[2] - r[0]) * U, (r[3] - r[1]) * U);    // aire de en medio: lo de más abajo se ve tantito más apagado
      if (num === 3) {                                             // el segundo piso, con su propio hueco
        const a = recta(r, v, AT.S1), b = recta(r, v, AT.S1 - AT.LOSA * 0.8), dy = api.pisos[2] - y0; sombras(c, b, 2.2, 0.5); losa(c, a, b); en(c, v, AT.S1, 0, dy, () => pinta(c, P2)); [[P2.y0, true], [P2.y1, false]].forEach(([y, n]) => pared(c, v, 0, dy, y, 0, 64, AT.S1, 1 - AT.LOSA, n)); en(c, v, AT.S1, 0, dy, () => anda(c, P2, P2.y0 + 0.3, P2.y1 - 0.1));
        c.save(); c.beginPath(); c.rect(r[0] * U, r[1] * U, (r[2] - r[0]) * U, (r[3] - r[1]) * U); c.rect(a[0] * U, a[1] * U, (a[2] - a[0]) * U, (a[3] - a[1]) * U); c.clip("evenodd"); c.fillStyle = "rgba(34,30,52,.1)"; c.fillRect(r[0] * U, r[1] * U, (r[2] - r[0]) * U, (r[3] - r[1]) * U); c.restore();
      }
      const b = recta(r, v, 1 - AT.LOSA); sombras(c, b, 3, 0.55); const dia = 1 - Math.min(1, api.noche());
      if (dia > 0.05) { c.save(); recorta(c, b); c.globalCompositeOperation = "soft-light"; for (let i = 0; i < 4; i++) { const x = b[0] + (b[2] - b[0]) * (0.02 + i * 0.27) + Math.sin(t * 0.12 + i) * 0.4, w = 2.6 + (i % 2) * 1.6, alto = b[3] - b[1]; c.globalAlpha = 0.55 * dia; c.drawImage(RAYOS[i % 2], x * U, b[1] * U, (w + 7) * U, alto * U); } c.restore(); }   // sol que entra por el techo
      tiras(r, v, p => { c.lineJoin = "round"; c.strokeStyle = "rgba(24,18,14,.85)"; c.lineWidth = 2; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x * U, y * U) : c.moveTo(x * U, y * U))); c.stroke(); p.forEach(([x, y], i) => { if (i && i < 18) { c.fillStyle = "#2b2118"; c.fillRect(x * U - 2, y * U, 4, 4); c.beginPath(); c.arc(x * U, y * U + 8, 4.6, 0, TAU); c.fillStyle = "#ffe9a8"; c.fill(); c.lineWidth = 1.2; c.strokeStyle = "#6b4d1e"; c.stroke(); } }); });
      losa(c, r, b); c.restore();
      c.fillStyle = "#cbbf9f"; const [a0, b0, a1, b1] = r.map(q => q * U); c.fillRect(a0 - 8, b0 - 8, a1 - a0 + 16, 8); c.fillRect(a0 - 8, b1, a1 - a0 + 16, 8); c.fillRect(a0 - 8, b0, 8, b1 - b0); c.fillRect(a1, b0, 8, b1 - b0); c.strokeStyle = "rgba(58,49,40,.7)"; c.lineWidth = 1.5; c.strokeRect(a0 - 8, b0 - 8, a1 - a0 + 16, b1 - b0 + 16);   // orilla
    }

    /* ---------- de noche: los foquitos y las luces de abajo (encima de la oscuridad) ---------- */
    const LAMPARAS = [[32.8, 41, 7, "255,120,90"], [42, 41, 7, "255,150,200"], [25, 24, 6, "255,214,140"], [25, 42, 6, "255,214,140"], [25, 58, 6, "255,214,140"], [50, 24, 6, "255,214,140"], [50, 42, 6, "255,214,140"], [50, 58, 6, "255,214,140"], [37, 61, 8, "150,220,190"]];
    function luces() {
      const n = Math.min(1, api.noche()); if (n < 0.05) return; const num = [2, 3].find(q => api.enPiso(q) && ve(api.pisos[q])); if (!num) return; const y0 = api.pisos[num], v = fuga(y0), r = rectH(y0), [ox, oy] = off1(y0), t = api.ahora() / 1000;
      api.mundo(c => {
        recorta(c, recta(r, v, 1 - AT.LOSA)); c.globalCompositeOperation = "lighter"; const luz = (x, y, rr, col, a) => { const g = c.createRadialGradient(x * U, y * U, 0, x * U, y * U, rr * U); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect((x - rr) * U, (y - rr) * U, rr * 2 * U, rr * 2 * U); };
        c.save(); if (num === 3) recorta(c, recta(r, v, AT.S1 - AT.LOSA * 0.8)); en(c, v, num === 3 ? AT.S2 : AT.S1, ox, oy, () => LAMPARAS.forEach(([x, y, rr, col]) => luz(x, FY + y, rr, col, 0.34 * n))); c.restore();
        tiras(r, v, (p, k) => p.forEach(([x, y], i) => { if (i && i < 18) { luz(x, y + 0.2, 1.15, "255,190,96", (0.2 + 0.05 * Math.sin(t * 2.2 + i * 1.7 + k)) * n); luz(x, y + 0.2, 0.26, "255,236,190", 0.85 * n); }; }));
      });
    }
    return { dibuja, luces, AT, P1, P2 };
  }
  global.Atrio = { AT, crear };
})(typeof window !== "undefined" ? window : globalThis);
