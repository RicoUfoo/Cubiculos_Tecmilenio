/* 🌙 LA SALIDA: a las 9 de la noche TODOS se van a su casa. Caminan a las escaleras, salen por el frente, se suben a los coches del
     estacionamiento y se van por la calle. Solo se quedan los personajes que necesitas para tus misiones activas (y tu mamá, que ya está en casa).
     A las 6:30 regresan. Va ANTES de mapa.js; mapa.js le pregunta fuera(id) para saber si alguien ya no está.
     ►► NOCHE.espera: segundos (reales) en los que van saliendo todos · NOCHE.vel: qué tan rápido caminan. */
(function (global) {
  "use strict";
  const NOCHE = { espera: 24, vel: 3.5, max: 130, coche: 8.5 };
  const ADIOS = ["¡Hasta mañana!", "Ya me voy, ya es de noche.", "¿Me das raite?", "Qué hambre, ya vámonos.", "Mi mamá ya me está marcando.", "Vete a dormir, eh.", "¡Nos vemos!", "Mañana hay examen…", "Uf, por fin.", "¿Dónde dejé el coche?", "Cierra bien la puerta.", "Ya no hay nadie allá arriba."];
  // personajes que hacen falta para un paso aunque el paso no se llame como ellos
  const TAMBIEN = { "foto-estudiantes": [], "lema-culto": ["npc-profeta", "npc-iluminado", "npc-buscador"], "culto-marsh": ["npc-profeta", "npc-iluminado", "npc-buscador"], "ofrenda-culto": ["npc-profeta", "npc-iluminado", "npc-buscador"], "fin-iniciacion": ["npc-profeta", "npc-iluminado", "npc-buscador"], "guero-ubicacion": ["npc-buscador"], "brandon-encuentro": ["npc-brandon"], "angel-vencido": ["npc-tadeo"], "altar-fusion": ["npc-mayte", "npc-carlos"], "aglo-vencida": ["npc-mayte", "npc-carlos"], "estatua-banquete": ["npc-mayte", "npc-carlos"], "bjp-holo": ["npc-brandon", "npc-jp-barbero"], "compu-hackeo": ["npc-david"], "obj-compu-david": ["npc-david"], "smith-reliquias": ["npc-buscador"], "obj-paquete-franc": ["npc-sala"], "obj-pc-erick": ["npc-erick"], "capi-promo": ["npc-capi"] };
  const NADA = new Set(["npc", "obj", "foto", "fin", "est", "hv", "encuentro", "ubicacion", "derrotado", "corte", "vencido", "vencida", "final", "turno", "pasado"]);

  function crear(api) {
    const { jug, PL, K } = api, ya = api.ahora /* el reloj del JUEGO: se detiene en pausa */, est = new Map(), and = [], azar = Math.random;
    let activa = false, t0 = 0, tAnt = 0, rev = 0, faltan = [], vistos = new Set(), quedan = new Set(), aviso1 = "", listo = false, coches = null, campos = {}, libres = [], turno = 0, vacia = false;
    const fuera = id => activa && !api.reto() && est.has(id);
    /* ---------- ¿quién se queda por una misión? ---------- */
    function deMision() {
      const s = new Set(), gente = api.gente().map(n => n.id), mete = id => {
        if (!id) return; if (gente.includes(id)) s.add(id); (TAMBIEN[id] || []).forEach(q => s.add(q));
        const a = id.split("-").filter(q => q.length > 1 && !NADA.has(q)); if (id.startsWith("ldp-")) { gente.forEach(g => { if (g.startsWith("ldp-")) s.add(g); }); ["npc-sala", "npc-erick"].forEach(g => s.add(g)); }
        gente.forEach(g => { if (id.startsWith("est-") ? g === "npc-" + id : g.split("-").some(q => !NADA.has(q) && a.some(p => p === q || (p.length > 3 && q.startsWith(p))))) s.add(g); }); };
      api.activas().forEach(({ m, falta }) => { mete(m.npc); falta.forEach(o => { mete(o.npc); if (o.tipo === "ejercicio") s.add("npc-gimnasio"); if (o.producto) { const v = api.vende(o.producto); if (v) s.add(v); } }); }); return s;
    }
    /* ---------- por dónde se sale de cada piso ---------- */
    const R = api.pisos();                                          // { nombre: { y0, y1, meta:[x,y], sigue:[nombre, x, y] | null } }
    const pisoDe = y => Object.keys(R).find(k => y >= R[k].y0 && y < R[k].y1) || null;
    function campo(k) {                                            // a cuántos pasos está la salida desde cada cuadrito (una vez por piso)
      if (campos[k]) return campos[k]; const { bloq, cols, celda } = api.red(), r = R[k], j0 = Math.max(0, Math.floor(r.y0 / celda)), j1 = Math.ceil(r.y1 / celda), d = new Int32Array(cols * (j1 - j0)).fill(-1); let [ci, cj] = [Math.floor(r.meta[0] / celda), Math.floor(r.meta[1] / celda) - j0];
      const libre = (i, j) => i >= 0 && j >= 0 && i < cols && j < j1 - j0 && !bloq[(j + j0) * cols + i]; if (!libre(ci, cj)) buscar: for (let q = 1; q < 9; q++) for (let b = -q; b <= q; b++) for (let a = -q; a <= q; a++) if (libre(ci + a, cj + b)) { ci += a; cj += b; break buscar; }
      const cola = [cj * cols + ci]; d[cola[0]] = 0; for (let h = 0; h < cola.length; h++) { const n = cola[h], i = n % cols, j = (n / cols) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (libre(i + a, j + b)) { const m = (j + b) * cols + i + a; if (d[m] < 0) { d[m] = d[n] + 1; cola.push(m); } } }
      return campos[k] = { d, cols, j0, n: j1 - j0, celda };
    }
    const en = (f, i, j) => (i < 0 || j < 0 || i >= f.cols || j >= f.n ? -1 : f.d[j * f.cols + i]);
    function siguiente(f, w) {                                     // el punto al que hay que caminar ahorita
      let i = Math.floor(w.x / f.celda), j = Math.floor(w.y / f.celda) - f.j0, v = en(f, i, j);
      if (v < 0) { let m = null, md = 1e9; for (let q = 1; q < 7 && !m; q++) for (let b = -q; b <= q; b++) for (let a = -q; a <= q; a++) { const e = en(f, i + a, j + b), o = e + Math.hypot(a, b) * 0.1; if (e >= 0 && o < md) { md = o; m = [i + a, j + b]; } } return m && [(m[0] + 0.5) * f.celda, (m[1] + f.j0 + 0.5) * f.celda]; }
      for (let q = 0; q < 2 && v > 0; q++) { let m = null, mv = v; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const e = en(f, i + a, j + b); if (e < 0 || e >= mv || (a && b && (en(f, i + a, j) < 0 || en(f, i, j + b) < 0))) continue; mv = e; m = [i + a, j + b]; } if (!m) break; [i, j] = m; v = mv; } return v === 0 ? null : [(i + 0.5 + w.lx) * f.celda, (j + f.j0 + 0.5 + w.ly) * f.celda];
    }

    /* ---------- los coches ---------- */
    const CALLE = -9.6, CARRIL = 19.3, IZQ = api.calleIzq || 1.5;
    function arma() {
      if (coches) return; coches = api.coches().map((o, i) => { const s = o.solido, orig = [...s], x = (s[0] + s[2]) / 2, y = (s[1] + s[3]) / 2, px = x / K, py = (y - PL(0, 0)[1]) / K, fila = py < -4 ? "A" : py < 0 ? "B" : "C", lane = fila === "C" ? 3.5 : -3.95, izq = i % 3 === 0;
        const pts = [[px, py], [px, lane], [CARRIL, lane], [CARRIL, CALLE - (izq ? IZQ : 0)], [izq ? -9 : 41, CALLE - (izq ? IZQ : 0)]].map(p => PL(...p)); const c = { o, s, orig, x, y, px, py, fila, lane, pts, gente: 0, abordo: 0, estado: "aqui", t: 0, tesla: /tesla/.test(o.id), col: api.colCoche(o), i, seg: 0, ang: -Math.PI / 2, w: orig[2] - orig[0], h: orig[3] - orig[1], vel: 0 };
        const dib = o.dibujar; o.dibujar = q => { if (c.estado === "aqui" || c.estado === "listo") dib(q); }; return c; });
    }
    const quita = c => { for (let i = 0; i < 4; i++) c.s[i] = -999; api.refresca(c.orig); }, regresa = c => { c.orig.forEach((v, i) => { c.s[i] = v; }); api.refresca(c.orig); c.estado = "aqui"; c.x = (c.orig[0] + c.orig[2]) / 2; c.y = (c.orig[1] + c.orig[3]) / 2; c.seg = 0; c.ang = -Math.PI / 2; c.vel = 0; };
    function damecoche(w) { if (w.id === "npc-capi") return coches.find(c => c.tesla); const l = coches.filter(c => !c.tesla && c.estado === "aqui" && c.gente < 4); if (!l.length || turno++ % 7 === 6) return null; const m = Math.min(...l.map(c => c.gente)); const q = l.filter(c => c.gente === m); return q[Math.floor(azar() * q.length)]; }
    function alLote(w) {                                           // de la puerta de la barda a su coche (o a pie, por el paso de cebra)
      w.fase = "lote"; const px = w.x / K, c = w.coche = damecoche(w), P = (a, b) => PL(a + (azar() - 0.5) * 0.35, b + (azar() - 0.5) * 0.3); if (c) c.gente++; const y0 = (w.y - PL(0, 0)[1]) / K; w.pts = [];
      if (y0 > 3.9 && Math.abs(px - 10.1) < 1.6) w.pts.push(P(10.1, 4.1)); if (c && c.fila === "C") { w.pts.push(P(c.px, 3.5), PL(c.px, 3)); return; }
      if (y0 > -2) w.pts.push(P(9.7, 3.6), P(9.7, -3.5)); if (c) w.pts.push(P(c.px, c.fila === "B" ? -3.2 : -4.8), PL(c.px, c.fila === "B" ? -2.7 : -5.2)); else { const x = 12.4 + azar() * 6; w.pts.push(P(x, -5), P(x, -8.5), P(x + (azar() < 0.5 ? -24 : 24), -8.6)); }
    }
    function mueveCoche(c, dt, t) {
      if (c.estado === "aqui" && activa && ((c.gente && c.abordo >= c.gente && t > c.t + 900) || (!c.gente && libres.length === 0 && and.length === 0 && listo && t > t0 + 60000 + c.i * 900))) { c.estado = "va"; c.seg = 1; quita(c); }
      if (c.estado !== "va" && c.estado !== "llega") return; const va = c.estado === "va", m = c.pts[va ? c.seg : c.seg - 1]; if (!m) { if (va) c.estado = "lejos"; else regresa(c); return; }
      const dx = m[0] - c.x, dy = m[1] - c.y, d = Math.hypot(dx, dy); if (d < 0.25) { c.x = m[0]; c.y = m[1]; va ? c.seg++ : c.seg--; return; } const ux = dx / d, uy = dy / d, reversa = va && c.seg === 1 && c.fila !== "B";
      const enfrente = (x, y, r) => { const a = (x - c.x) * ux + (y - c.y) * uy, b = Math.abs((x - c.x) * uy - (y - c.y) * ux); return a > 0.3 && a < 3.2 + r && b < 1.1 + r * 0.4; }, delante = o => { if (enfrente(o.x, o.y, 1.6)) return true; if (Math.abs(Math.cos(o.ang) * uy - Math.sin(o.ang) * ux) < 0.7) return false; const a = (o.x - c.x) * ux + (o.y - c.y) * uy, b = Math.abs((o.x - c.x) * uy - (o.y - c.y) * ux); return a > 1.5 && a < 4.2 && b < 2.9; };   // (o va atravesado: ocupa más a lo ancho)
      let para = enfrente(jug.x, jug.y, 0.4); if (para && t > (c.pita || 0)) { c.pita = t + 2600; c.dice = t + 900; api.son("claxon"); }
      if (!para) para = coches.some(o => o !== c && (o.estado === "va" || o.estado === "llega") && (o.seg > c.seg || (o.seg === c.seg && (Math.hypot(o.x - m[0], o.y - m[1]) < d || (Math.hypot(o.x - m[0], o.y - m[1]) === d && o.i < c.i)))) && delante(o)); if (!para && va && uy < -0.5 && api.cede) para = api.cede(c);   // sale a la avenida cuando no viene nadie
      const vm = para ? 0 : reversa ? 3 : c.seg >= 4 ? NOCHE.coche * 1.5 : Math.min(NOCHE.coche, 2.4 + d * 1.4); c.vel += (vm - c.vel) * Math.min(1, dt * (para ? 9 : 2.6)); const v = Math.min(d, c.vel * dt); c.x += ux * v; c.y += uy * v;
      const ob = Math.atan2(uy, ux) + (reversa || (!va && c.seg === 1 && c.fila !== "C") ? Math.PI : 0), q = ((ob - c.ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI; c.ang += q * Math.min(1, dt * 5.5) * Math.min(1, 0.25 + c.vel / 3);
    }

    /* ---------- la gente ---------- */
    function sale(n, apa, id, espera) { faltan.push({ n, ap: apa, id, t: ya() + espera * 1000 }); }
    function arranca(f) {
      const { n } = f, k = pisoDe(n.y); if (f.id) est.set(f.id, 1); if (f.alSalir) f.alSalir(); if (!k || and.length >= NOCHE.max) return;
      and.push({ id: f.id, ap: f.ap, nom: f.id ? n.apariencia.nombre || n.nombre : null, x: n.x, y: n.y, piso: k, fase: "piso", dir: "down", paso: azar() * 9, mov: true, v: NOCHE.vel * (0.85 + azar() * 0.4), lx: (azar() - 0.5) * 0.5, ly: (azar() - 0.5) * 0.5, dice: azar() < 0.42 ? { txt: ADIOS[Math.floor(azar() * ADIOS.length)], t: ya() + azar() * 5000 } : null, ult: ya(), tr: 0 });
      const w = and[and.length - 1]; if (k === "p1" && n.y < PL(0, 5.9)[1]) alLote(w);
    }
    function mueve(w, dt, t) {
      if (w.espera) { if (t < w.espera) return true; w.espera = 0; } let m;
      if (w.fase === "piso") { m = siguiente(campo(w.piso), w); if (!m) { const r = R[w.piso]; if (w.piso === "p1") { alLote(w); return true; } if (!r.sigue) return false; [w.piso, w.x, w.y] = r.sigue; w.x += (azar() - 0.5) * 1.2; w.espera = t + 700 + azar() * 1600; return true; } }
      else { m = w.pts[0]; if (!m) { if (w.coche) { w.coche.abordo++; w.coche.t = t; } return false; } }
      const dx = m[0] - w.x, dy = m[1] - w.y, d = Math.hypot(dx, dy); if (d < 0.2 && w.fase === "lote") { w.pts.shift(); return true; } const v = Math.min(d, w.v * dt); w.x += dx / (d || 1) * v; w.y += dy / (d || 1) * v; w.paso += v * 5.2; if (d > 0.05) w.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up"; w.tr += dt; return w.tr < 150;
    }
    function empieza(deGolpe) {
      arma(); activa = true; listo = false; vacia = false; t0 = ya(); est.clear(); and.length = 0; faltan = []; turno = 0; coches.forEach(c => { c.gente = c.abordo = 0; if (c.estado !== "aqui") regresa(c); }); quedan = deMision(); const aqui = pisoDe(jug.y);
      api.gente().forEach(n => { if (n.id === "npc-mama" || n.deNoche || quedan.has(n.id)) return; if (deGolpe || !vistos.has(n.id)) { est.set(n.id, 1); return; } sale(n, n.apariencia, n.id, 0.5 + azar() * NOCHE.espera * (pisoDe(n.y) === aqui ? 0.8 : 1)); });
      api.anonimos().forEach(a => { if (deGolpe || pisoDe(a.y) !== aqui || (a.ve && !a.ve())) { a.fuera = true; return; } faltan.push({ n: { x: a.x, y: a.y, apariencia: a.ap }, ap: a.ap, id: null, t: ya() + (0.5 + azar() * NOCHE.espera) * 1000, alSalir: () => { a.fuera = true; } }); });
      if (deGolpe) { coches.forEach(c => { quita(c); c.estado = "lejos"; }); listo = true; vacia = true; }
      else { const l = [...quedan].filter(id => vistos.has(id)).map(api.nombre).filter((q, i, a) => q && a.indexOf(q) === i); api.avisar(l.length ? `🌙 Son las 9: todos se van a su casa. Por tus misiones se ${l.length > 1 ? "quedan" : "queda"}: ${l.slice(0, 4).join(", ")}${l.length > 4 ? "…" : ""}.` : "🌙 Son las 9 de la noche: todos se van a su casa. Tú también deberías."); } api.hud();
    }
    function amanece() { activa = false; vacia = false; est.clear(); and.length = 0; faltan = []; api.anonimos().forEach(a => { a.fuera = false; }); const ve = pisoDe(jug.y) === "p1"; coches.forEach(c => { if (c.estado === "aqui") return; if (!ve || c.estado !== "lejos") { regresa(c); return; } quita(c); c.estado = "llega"; c.seg = c.pts.length - 1; [c.x, c.y] = c.pts[c.pts.length - 1]; c.x += (c.x > 30 ? 1 : -1) * (4 + c.i * 5); c.seg = c.pts.length - 1; }); api.hud(); }
    function paso() {
      const t = ya(), dt = Math.min(0.05, Math.max(0, (t - tAnt) / 1000)); tAnt = t; if (api.reto()) return; const h = api.hora(), noche = h >= 21 || h < 6.5;
      if (!noche) { if (activa) amanece(); if (h >= 20.2 && aviso1 !== api.hoy()) { aviso1 = api.hoy(); api.avisar("🌆 Ya casi son las 9. A esa hora todos se van a su casa: acaba lo que traigas."); } if (t > rev) { rev = t + 900; vistos = new Set(api.gente().filter(n => api.seVe(n)).map(n => n.id)); } if (coches) coches.forEach(c => mueveCoche(c, dt, t)); return; }
      if (!activa) empieza(!vistos.size || !(h >= 21 && h < 21.75)); else if (t > rev) {
        rev = t + 1300; quedan = deMision(); api.gente().forEach(n => { if (n.id === "npc-mama" || n.deNoche) return; const ido = est.has(n.id) || faltan.some(f => f.id === n.id); if (quedan.has(n.id)) { if (!ido) return; est.delete(n.id); faltan = faltan.filter(f => f.id !== n.id); const i = and.findIndex(w => w.id === n.id); if (i >= 0) { const w = and[i]; if (w.coche && w.fase === "lote") w.coche.gente--; and.splice(i, 1); } } else if (!ido && api.seVe(n)) sale(n, n.apariencia, n.id, 1 + azar() * 5); }); }
      for (let i = faltan.length - 1; i >= 0; i--) if (t >= faltan[i].t) arranca(faltan.splice(i, 1)[0]); listo = !faltan.length;
      for (let i = and.length - 1; i >= 0; i--) if (!mueve(and[i], dt, t)) and.splice(i, 1);
      coches.forEach(c => mueveCoche(c, dt, t));
      if (!vacia && listo && !and.length && t > t0 + 8000) { vacia = true; if (!api.enCasa()) api.avisar(quedan.size ? "🌙 Ya casi no hay nadie. Cuando acabes, tu carro está en el estacionamiento." : "🌙 La escuela se quedó sola. Súbete a tu carro, vete a dormir y revisa tu árbol."); api.hud(); }
    }

    /* ---------- dibujo ---------- */
    function dibujaCoche(c0, q, t) {
      const [px, py] = api.P(q.x, q.y), U = api.S2, w = q.w * U, h = q.h * U; c0.save(); c0.translate(px, py); c0.rotate(q.ang + Math.PI / 2);
      c0.save(); c0.globalCompositeOperation = "lighter"; [-1, 1].forEach(s => { const g = c0.createLinearGradient(0, -h / 2, 0, -h / 2 - 190); g.addColorStop(0, "rgba(255,240,180,.42)"); g.addColorStop(1, "rgba(255,240,180,0)"); c0.fillStyle = g; c0.beginPath(); c0.moveTo(s * w * 0.32 - 7, -h / 2); c0.lineTo(s * w * 0.32 + 7, -h / 2); c0.lineTo(s * w * 0.32 + 46 + s * 10, -h / 2 - 190); c0.lineTo(s * w * 0.32 - 46 + s * 10, -h / 2 - 190); c0.fill(); }); c0.restore();
      c0.fillStyle = "rgba(0,0,0,.28)"; c0.fillRect(-w / 2 + 6, -h / 2 + 8, w, h); c0.fillStyle = "#111"; [[-1, -0.32], [1, -0.32], [-1, 0.3], [1, 0.3]].forEach(([sx, sy]) => c0.fillRect(sx * w / 2 - 4, sy * h - 12, 8, 24));
      c0.fillStyle = q.col; c0.strokeStyle = "#111"; c0.lineWidth = 2; c0.beginPath(); c0.roundRect ? c0.roundRect(-w / 2, -h / 2, w, h, 13) : c0.rect(-w / 2, -h / 2, w, h); c0.fill(); c0.stroke(); c0.fillStyle = "rgba(30,41,59,.88)"; c0.fillRect(-w * 0.36, -h * 0.26, w * 0.72, h * 0.15); c0.fillRect(-w * 0.34, h * 0.24, w * 0.68, h * 0.1); c0.fillStyle = "rgba(255,255,255,.18)"; c0.fillRect(-w * 0.36, -h * 0.09, w * 0.72, h * 0.3);
      c0.fillStyle = "#fff7cf"; c0.fillRect(-w * 0.42, -h / 2 + 1, w * 0.2, 6); c0.fillRect(w * 0.22, -h / 2 + 1, w * 0.2, 6); c0.fillStyle = q.vel < 1.2 ? "#ff2a2a" : "#a01020"; c0.fillRect(-w * 0.42, h / 2 - 7, w * 0.2, 6); c0.fillRect(w * 0.22, h / 2 - 7, w * 0.2, 6); c0.restore();
      if (q.dice > t) globo(c0, px, py - 70, "¡PIIIP!");
    }
    function globo(c0, px, py, txt) { c0.save(); c0.font = "700 11px system-ui"; c0.textAlign = "center"; c0.textBaseline = "middle"; const w = c0.measureText(txt).width + 16; c0.fillStyle = "#00120B"; c0.beginPath(); c0.moveTo(px - w / 2 - 3, py - 12); c0.lineTo(px + w / 2 + 5, py - 14); c0.lineTo(px + w / 2 + 2, py + 12); c0.lineTo(px + 5, py + 11); c0.lineTo(px, py + 20); c0.lineTo(px - 4, py + 11); c0.lineTo(px - w / 2 - 1, py + 11); c0.fill(); c0.fillStyle = "#fff"; c0.beginPath(); c0.moveTo(px - w / 2, py - 9); c0.lineTo(px + w / 2 + 1, py - 11); c0.lineTo(px + w / 2 - 1, py + 9); c0.lineTo(px - w / 2 + 2, py + 8); c0.fill(); c0.fillStyle = "#00120B"; c0.fillText(txt, px, py); c0.restore(); }
    function dibuja(dyn) {
      if (api.reto()) return; const c0 = api.c(), t = ya();
      if (coches) coches.forEach(q => { if ((q.estado === "va" || q.estado === "llega") && api.enVista(q.x, q.y, 6)) dyn.push({ k: q.x + q.y, h: 98, fn: () => dibujaCoche(c0, q, t) }); });
      and.forEach(w => { if (w.espera || !api.enVista(w.x, w.y, 2)) return; dyn.push({ k: w.x + w.y, h: 97, fn: () => { const [px, py] = api.P(w.x, w.y); api.avatar(c0, w.ap, { x: px, y: py, dir: w.dir, mov: true, paso: w.paso }); if (w.nom) { c0.font = "600 11px system-ui, sans-serif"; c0.textAlign = "center"; c0.textBaseline = "middle"; const q = c0.measureText(w.nom).width + 12; c0.fillStyle = "rgba(7,48,31,.86)"; c0.fillRect(px - q / 2, py - 66, q, 16); c0.fillStyle = "#eaf6ef"; c0.fillText(w.nom, px, py - 57.5); } if (w.dice && t > w.dice.t && t < w.dice.t + 2600) globo(c0, px, py - 84, w.dice.txt); } }); });
    }
    return { fuera, paso, dibuja, esta: () => activa, vacio: () => activa && !api.reto(), aviso: () => activa && !api.enCasa(), and, est, quedan: () => quedan, coches: () => coches, deMision, faltan: () => faltan, NOCHE };
  }
  global.Noche = { crear };
})(typeof window !== "undefined" ? window : globalThis);
