/* 🎭 El humor y la animación de los que hablan en los diálogos. Lo usan mapa.js, barberia-jp.html y boss-angel.html (se carga ANTES que ellos).
     · El humor sale solo de lo que dice cada página (ver PISTAS). Si no le atina, se lo pones tú al principio del texto:
         "[triste] JP: «Ya qué, hermano.»"      humores: enojado · triste · feliz · sorpresa · miedo · normal
     · Platica.de(texto) → humor · .limpia(texto) → sin la marca · .cara → los ojos y la boca · .emote → lo que sale junto al retrato · .mueve → cómo se mueve */
(() => {
  const TAU = Math.PI * 2, HUMOR = ["enojado", "triste", "feliz", "sorpresa", "miedo"], MARCA = /^\s*\[(enojado|triste|feliz|sorpresa|miedo|normal)\]\s*/i;
  // ►► cada pista suma puntos a su humor; gana el que junte más (mínimo 1.5). Lo que va entre *asteriscos* cuenta más
  const PISTAS = {
    enojado: [[2, /pinche|cabr[oó]n|pendej|chingad|hambriento|in[uú]til|maldit|idiota|est[uú]pid|imb[eé]cil|asqueros|porquer[ií]a/], [2, /te dije que|c[aá]llate|l[aá]rgate|ya basta|ya estuvo bueno|me las vas a pagar|no te metas|qu[ií]tate|suéltal|d[eé]jame en paz|estoy harto|me tienes harto|c[oó]mo te atreves|vas a ver|no me vuelvas a|qu[eé] te pasa/], [2, /enoj|furios|molest[oa]\b|gru[ñn]e|rabia|aprieta los (dientes|puños)|golpea la|te arrebata|te fulmina|frunce/], [1, /traidor|mentiros|ladr[oó]n|rob[oó]|ofensa|culpa tuya|¿y a ti qu[eé]/]],
    triste: [[2, /perd[oó]n|lo siento mucho|lo siento\b(?!, socio)|disc[uú]lpa(me|nos)|te extraño|lo extraño|la extraño|me duele|ya no puedo|me rindo|no pude|nunca pude|me qued[eé] solo|nadie me|nadie le cree|me abandon|falleci|muri[oó]|se muri/], [2, /llor|l[aá]grima|solloz|triste|cabizbaj|suspira|baja la (mirada|cabeza|memoria|voz)|ojos (rojos|brillosos|vidriosos)|voz (rota|quebrada)|se le quiebra|de rodillas|cae de espaldas|lugar est[aá] vac[ií]o/], [1.5, /me quitaron todo|qui[eé]n me iba a creer|nadie (pens[oó]|lo iba|se acuerda|m[aá]s sabe)|casi nadie|hace tiempo que nadie|nada m[aá]s quer[ií]a|lo dej[eé] ah[ií]|soy el raro/], [1, /ya qu[eé]\b|ojal[aá]|adi[oó]s|no importa|ya no (est[aá]|hay|voy|quiero)|el raro\b|ni modo|me hubiera|olvid(ado|aron)/]],
    feliz: [[2, /ja(ja)+|je(je)+|qu[eé] bueno|felicidades|genial|excelente|me encanta|qu[eé] (chido|padre|show|rico)|\bganaste|lo logr|encontr[eé]!|aprobaste|por fin!|eres una leyenda|buen[ií]simo|perfecto|¡s[ií]+!|¡eso!|¡vamos!|bravo/], [2, /sonr[ií]|se r[ií]e|\briendo|carcajada|feliz|content[oa]|aplaude|festeja|baila/], [1.5, /¡(gracias|claro|bienvenid|hola|qué onda|te amo|listo)/], [1, /gracias|por fin|buen pedo|mis respetos|rico/]],
    sorpresa: [[2, /¡¿|¿¡|¿¿|\?\?|\?!|!\?/], [2, /no manches|no mames|en serio\?|no puede ser|¿qu[eé]\?|¿neta\?|¿c[oó]mo que|¡?no lo puedo creer/], [2, /abre los ojos|ojos de golpe|se queda (helad|paralizad|con la boca)|sorprendid|boquiabiert|pega un brinco/]],
    miedo: [[2, /tengo miedo|me da miedo|ay[uú]d(a!|ame|enme)|aux!?ilio|nos va a (matar|comer)|vamos a morir|no me (hagas|mates|pegues)|¡(corre|corran|hu[iy])|me estoy pegando|no me puedo/], [2, /asustad|aterrad|temblando|tiembla de|se esconde|retrocede|suda fr[ií]o|voltea a todos lados/], [1, /despertamos algo|algo viene|¿escuchaste/]],
  };
  const GRITONES = /^(el )?(jp|gord|rexi|luigi|mayrrano|sujeto|invasor)/i;                    // ►► cuando estos gritan es de coraje; los demás gritan de emoción
  const limpia = t => typeof t === "string" ? t.replace(MARCA, "") : t;
  function de(texto, nombre = "") {
    const t = String(texto ?? ""), m = MARCA.exec(t); if (m) return m[1].toLowerCase() === "normal" ? "" : m[1].toLowerCase();
    const quien = (/^\s*([A-ZÁÉÍÓÚÑ][^:«»*\n]{0,28}):/.exec(t) || [])[1] || nombre, dicho = t.replace(/^\s*[A-ZÁÉÍÓÚÑ][^:«»*\n]{0,28}:\s*/, ""), b = dicho.toLowerCase(), narra = /^\s*\*[^]*\*\s*$/.test(dicho), P = {}; let mejor = "", max = 1.49;
    for (const h of HUMOR) P[h] = PISTAS[h].reduce((s, [v, r]) => s + (r.test(b) ? v : 0), 0) * (narra ? 1.3 : 1);
    const letras = dicho.replace(/\$\{[^}]*\}/g, "").replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g, ""), may = letras.replace(/[^A-ZÁÉÍÓÚÑ]/g, "").length;
    if (!narra && letras.length > 7 && may / letras.length > 0.6 && /[!¡]/.test(dicho) && !P.feliz && !P.miedo && !P.triste) P[GRITONES.test(quien) || P.enojado ? "enojado" : "sorpresa"] += 1.5;                 // a gritos
    for (const h of HUMOR) if (P[h] > max) { max = P[h]; mejor = h; } return mejor;
  }
  // cuánto abre la boca con cada letra
  const boca = ch => !ch ? 0 : /[aáoó]/i.test(ch) ? 1 : /[eéiíuúy]/i.test(ch) ? 0.6 : /[a-zñ]/i.test(ch) ? 0.22 : 0;

  function labios(g, a, h, mx, my, K, t) {
    g.strokeStyle = "#7c3327"; g.lineWidth = 1.15; const o2 = a === "sorpresa" ? Math.max(h, 0.45) : h;
    if (o2 > 0.1) { const rx = { enojado: 2.9, feliz: 2.7, sorpresa: 1.5, triste: 1.7, miedo: 1.8 }[a] || 2, ry = 0.45 + (a === "enojado" ? 1.7 : 1.9) * o2, w = rx * K; g.save(); g.beginPath(); if (a === "feliz") { g.moveTo(mx - w, my - 0.8); g.lineTo(mx + w, my - 0.8); g.quadraticCurveTo(mx + w * 0.9, my + ry * 1.5, mx, my + ry * 1.5); g.quadraticCurveTo(mx - w * 0.9, my + ry * 1.5, mx - w, my - 0.8); } else g.ellipse(mx, my + 0.2, w, ry, 0, 0, TAU); g.closePath(); g.fillStyle = "#4c0f18"; g.fill(); g.lineWidth = 0.7; g.stroke(); g.clip(); g.fillStyle = "#e2606f"; g.beginPath(); g.ellipse(mx, my + ry + 0.5, w * 0.7, ry * 0.7, 0, 0, TAU); g.fill(); if (a === "enojado" || a === "feliz") { g.fillStyle = "#fff"; g.fillRect(mx - 4, a === "feliz" ? my - 1 : my + 0.2 - ry, 8, 0.95); if (a === "enojado") g.fillRect(mx - 4, my + ry - 0.5, 8, 0.8); } g.restore(); }
    else { g.beginPath(); if (a === "feliz") g.arc(mx, my - 1.7, 3 * K, 0.25, Math.PI - 0.25); else if (a === "triste") g.arc(mx, my + 2, 2.1 * K, Math.PI + 0.4 + 0.06 * Math.sin(t * 9), TAU - 0.4); else if (a === "enojado") { g.moveTo(mx - 2.6 * K, my + 1); g.quadraticCurveTo(mx, my - 1, mx + 2.6 * K, my + 1); } else if (a === "miedo") { const q = 0.5 * Math.sin(t * 20); g.moveTo(mx - 2.4 * K, my); g.quadraticCurveTo(mx - 1.4 * K, my - 1.2 - q, mx - 0.5 * K, my); g.quadraticCurveTo(mx + 0.5 * K, my + 1.2 + q, mx + 2.4 * K, my - 0.2); } else g.arc(mx, my - 1.1, 2.2 * K, 0.2, Math.PI - 0.2); g.stroke(); }
  }

  /* La cara, en las medidas de dibujarAvatar (cabeza de radio 9 con centro en (0, cy)). o: { animo, habla 0..1, guino 0..1, t segundos }; tq = de tres cuartos */
  function cara(g, ap, cy, o, tq) {
    const a = o.animo || "", t = o.t || 0, h = o.habla || 0, K = tq ? 0.82 : 1, NEGRO = "#1d1d1f", mx = tq ? 5.2 : 0, my = cy + 5.3, abierto = 1 - (o.guino || 0), ojos = tq ? [[1.6, 1.5, 1], [6.4, 1.4, 0.8]] : [[-3.4, 1.6, 1], [3.4, 1.6, 1]]; g.save(); g.lineCap = g.lineJoin = "round";
    const tinte = { enojado: "rgba(226,30,16,.26)", triste: "rgba(54,92,210,.2)", miedo: "rgba(70,96,220,.24)" }[a]; if (tinte) { g.save(); g.beginPath(); g.rect(-10, cy + 0.6, 20, 10); g.clip(); g.beginPath(); g.arc(0, cy, 8.8, 0, TAU); g.fillStyle = tinte; g.fill(); g.restore(); }
    if (a === "feliz") { g.fillStyle = "rgba(240,90,110,.42)"; for (const [x, , k] of ojos) { g.beginPath(); g.ellipse(x + (tq ? 0 : Math.sign(x) * 1.9), cy + 4.3, 1.7 * k, 1, 0, 0, TAU); g.fill(); } }
    ojos.forEach(([x, dy, k], i) => {
      const y = cy + dy + 0.2, s = tq ? (i ? 1 : -1) : Math.sign(x), raya = (x0, y0, x1, y1, w = 1.25) => { for (const [col, m] of [[ap.piel, 1.5], [NEGRO, 0]]) { g.strokeStyle = col; g.lineWidth = w + m; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } };   // la ceja lleva orilla de piel para que se note encima del pelo
      const tapa = abierto < 0.35; g.strokeStyle = NEGRO; g.fillStyle = NEGRO;
      if (a === "feliz") { g.lineWidth = 1.2; g.beginPath(); g.arc(x, y + 0.9, 1.7 * k, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); }
      else if (tapa) { g.lineWidth = 1.1; g.beginPath(); g.moveTo(x - 1.6 * k, y + 0.2); g.lineTo(x + 1.6 * k, y + 0.2); g.stroke(); }
      else if (a === "sorpresa" || a === "miedo") { const r = (a === "miedo" ? 2 : 2.25) * k; g.fillStyle = "#fff"; g.lineWidth = 0.8; g.beginPath(); g.ellipse(x, y, r, r * 1.08, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = NEGRO; g.beginPath(); g.arc(x + (a === "miedo" ? Math.sin(t * 23 + i) * 0.22 : 0), y + 0.1, 0.8 * k, 0, TAU); g.fill(); }
      else { const ry = (a === "triste" ? 1.25 : 1.42) * abierto; g.beginPath(); g.ellipse(x, y, 1.42 * k, ry, 0, 0, TAU); g.fill(); if (a) { g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc(x - 0.45 * k, y - 0.5, 0.42 * k, 0, TAU); g.fill(); } }
      if (a === "enojado") raya(x + s * 2.5 * k, y - 3.5, x - s * 2 * k, y - 1.25, 1.5); else if (a === "triste") raya(x + s * 2.4 * k, y - 1.5, x - s * 1.6 * k, y - 3.3); else if (a === "miedo") raya(x + s * 2.2 * k, y - 2.7, x - s * 1.6 * k, y - 4.1); else if (a === "sorpresa") raya(x - 1.6 * k, y - 4.3, x + 1.6 * k, y - 4.3);
      if (a === "triste") { for (const f of [0, 0.5]) { const q = (t * 0.55 + i * 0.27 + f) % 1, lx = x + s * 0.9, ly = y + 1.1 + 6.4 * q * q; g.globalAlpha = Math.min(1, (1 - q) * 3); g.fillStyle = "#4aa8ff"; g.beginPath(); g.moveTo(lx, ly - 1.5); g.quadraticCurveTo(lx + 1.25, ly + 0.3, lx, ly + 0.9); g.quadraticCurveTo(lx - 1.25, ly + 0.3, lx, ly - 1.5); g.fill(); g.fillStyle = "#e6f5ff"; g.fillRect(lx - 0.35, ly - 0.2, 0.4, 0.6); } g.globalAlpha = 1; g.fillStyle = "rgba(120,200,255,.9)"; g.beginPath(); g.ellipse(x, y + 1.35, 1.35 * k, 0.45, 0, 0, TAU); g.fill(); }
    });
    if (a === "miedo") { const q = (t * 0.8) % 1; g.globalAlpha = 1 - q; g.fillStyle = "#7cc7ff"; g.beginPath(); g.ellipse(7.2, cy - 2 + 5 * q, 0.9, 1.4, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
    if (tq) { g.fillStyle = "rgba(0,0,0,.14)"; g.beginPath(); g.moveTo(8.4, cy + 2.2); g.lineTo(9.4, cy + 3.6); g.lineTo(8.2, cy + 4); g.fill(); }
    labios(g, a, h, mx, my, K, t);
    g.restore();
  }

  /* JP es un dibujo: encima se le pintan las cejas, los párpados, la boca y las lágrimas. En los 216×216 de su retrato */
  function caraJP(g, o) {
    const a = o.animo || "", t = o.t || 0, PIEL = "#ffe5b8", ojos = [[87, 121, -1], [138, 118, 1]]; g.save(); g.lineCap = g.lineJoin = "round";
    if (o.guino) for (const [x, y] of ojos) { g.fillStyle = PIEL; g.beginPath(); g.ellipse(x, y, 16, 12.5, 0, 0, TAU); g.fill(); g.strokeStyle = "#111"; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 13, y + 2); g.quadraticCurveTo(x, y + 8, x + 13, y + 2); g.stroke(); }
    if (a && a !== "feliz") for (const [x, y, s] of ojos) { const [y0, y1] = { enojado: [-30, -9], triste: [-12, -28], miedo: [-19, -30], sorpresa: [-31, -31] }[a]; for (const [col, w] of [[PIEL, 13], ["#111", 7.5]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x + s * 21, y + y0); g.lineTo(x - s * 16, y + y1); g.stroke(); } }
    if (a === "triste") for (const [x, y, s] of ojos) for (const f of [0, 0.5]) { const q = (t * 0.55 + f + (s > 0 ? 0.27 : 0)) % 1, lx = x + s * 9, ly = y + 16 + 34 * q * q; g.globalAlpha = Math.min(1, (1 - q) * 3); for (const [col, m] of [["#1c5fae", 1.6], ["#58b2ff", 0]]) { g.fillStyle = col; g.beginPath(); g.moveTo(lx, ly - 10 - m); g.quadraticCurveTo(lx + 8 + m, ly + 3, lx, ly + 6 + m); g.quadraticCurveTo(lx - 8 - m, ly + 3, lx, ly - 10 - m); g.fill(); } g.globalAlpha = 1; }
    if (a || o.platica) { g.fillStyle = PIEL; g.beginPath(); g.ellipse(121, 156, 19.5, 13.8, -0.08, 0, TAU); g.fill(); g.translate(121, 155); g.scale(5, 5); labios(g, a, o.habla || 0, 0, 0, 1, t); } g.restore();
  }

  /* Lo que sale junto al retrato. g = un lienzo cuadrado de lado L con el círculo del retrato en medio (radio 0.36 L); t = segundos; e = segundos desde que se puso así */
  function emote(g, a, t, e, L) {
    g.clearRect(0, 0, L, L); if (!a) return; const s = L / 270, en = Math.min(1, e * 7), z = en * (1 + 0.5 * Math.max(0, 1 - e * 5)); g.save(); g.scale(s, s); g.lineCap = g.lineJoin = "round";
    const orilla = (f, col, w = 5) => { g.strokeStyle = "#fff"; g.lineWidth = w + 7; f(); g.stroke(); g.strokeStyle = "#000"; g.lineWidth = w + 2; f(); g.stroke(); g.strokeStyle = g.fillStyle = col; g.lineWidth = w; f(); g.stroke(); };
    if (a === "enojado") {                                                              // la venita, y echa humo
      g.save(); g.translate(212, 56); g.scale(z * (1 + 0.1 * Math.sin(t * 9)), z * (1 + 0.1 * Math.sin(t * 9))); g.rotate(0.2); orilla(() => { g.beginPath(); for (let i = 0; i < 4; i++) { const c = Math.cos(i * TAU / 4), n = Math.sin(i * TAU / 4), p = (x, y) => [x * c - y * n, x * n + y * c]; g.moveTo(...p(7, 27)); g.quadraticCurveTo(...p(8, 8), ...p(27, 7)); } }, "#ff2b2b", 8); g.restore();
      for (let i = 0; i < 6; i++) { const q = (t * 1.1 + i / 6) % 1, l = i % 2 ? 1 : -1; g.globalAlpha = 0.85 * (1 - q) * en; g.fillStyle = "#fff"; g.beginPath(); g.arc(135 + l * (84 + 34 * q), 66 - 46 * q, 6 + 11 * q, 0, TAU); g.fill(); }
    } else if (a === "triste") {                                                        // su nube, lloviéndole
      g.save(); g.translate(203, 50 + 3 * Math.sin(t * 1.6)); g.scale(z, z); for (let i = 0; i < 6; i++) { const q = (t * 1.3 + i * 0.37) % 1; g.globalAlpha = 1 - q; g.strokeStyle = "#7cc7ff"; g.lineWidth = 4; g.beginPath(); g.moveTo(-30 + i * 12, 20 + 44 * q); g.lineTo(-33 + i * 12, 31 + 44 * q); g.stroke(); } g.globalAlpha = 1; for (const [m, col] of [[8, "#fff"], [4, "#000"], [0, "#7e93b8"]]) { g.fillStyle = col; g.beginPath(); for (const [x, y, r] of [[-25, 6, 15], [-6, -8, 21], [18, -2, 18], [33, 9, 12]]) { g.moveTo(x + r + m, y); g.arc(x, y, r + m, 0, TAU); } g.rect(-27 - m, 6 - m, 62 + 2 * m, 15 + 2 * m); g.fill(); } g.restore();
    } else if (a === "feliz") {
      [[214, 52, 24, 0], [52, 74, 15, 1.3], [232, 104, 13, 2.2]].forEach(([x, y, r, f]) => { const k = z * (0.75 + 0.3 * Math.sin(t * 4 + f)), R = r * k; g.save(); g.translate(x, y); g.rotate(0.25 * Math.sin(t * 2 + f)); const est = m => { g.beginPath(); for (let i = 0; i < 8; i++) { const b = i * TAU / 8 - TAU / 4, l = (i % 2 ? R * 0.34 : R) + m; g.lineTo(Math.cos(b) * l, Math.sin(b) * l); } g.closePath(); g.fill(); }; g.fillStyle = "#000"; est(6); g.fillStyle = "#ffe23b"; est(0); g.restore(); });
    } else if (a === "sorpresa") {
      g.save(); g.translate(212, 52); g.rotate(0.2); g.scale(z, z); g.translate(0, -6 * Math.abs(Math.sin(t * 5)) * Math.exp(-e * 1.5)); orilla(() => { g.beginPath(); g.moveTo(0, -32); g.lineTo(0, 6); g.moveTo(0, 26); g.lineTo(0, 27); }, "#ffd21f", 14); g.restore();
      if (e < 0.5) { g.strokeStyle = "#fff"; g.lineWidth = 5; for (let i = 0; i < 12; i++) { const b = i * TAU / 12, r = 104 + 50 * e; g.globalAlpha = 1 - e * 2; g.beginPath(); g.moveTo(135 + Math.cos(b) * r, 135 + Math.sin(b) * r); g.lineTo(135 + Math.cos(b) * (r + 20), 135 + Math.sin(b) * (r + 20)); g.stroke(); } }
    } else if (a === "miedo") {
      [[206, 46, 1.15, 0], [232, 82, 0.8, 0.5], [60, 56, 0.8, 0.8]].forEach(([x, y, k, f]) => { const q = (t * 0.7 + f) % 1; g.save(); g.globalAlpha = en * Math.min(1, (1 - q) * 2.5); g.translate(x, y + 22 * q * q); g.scale(k * z, k * z); for (const [m, col] of [[6, "#fff"], [3, "#000"], [0, "#5cb8ff"]]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, -24 - m * 1.6); g.quadraticCurveTo(15 + m, 2, 0, 14 + m); g.quadraticCurveTo(-15 - m, 2, 0, -24 - m * 1.6); g.fill(); } g.restore(); });
    } g.restore();
  }

  // cómo se mueve todo el retrato (transform de CSS). h = cuánto está hablando (0..1)
  function mueve(a, t, e, h) {
    let x = 0, y = 2 + 0.9 * Math.sin(t * 2.1), r = 0.7 * Math.sin(t * 1.25), s = 1.07; y -= 1.6 * h * Math.abs(Math.sin(t * 10));
    if (a === "enojado") { const k = 0.35 + h; x = 1.7 * k * Math.sin(t * 47); y += 0.9 * k * Math.sin(t * 39); r = 1.5 * Math.sin(t * 7) * h; s = 1.12 + 0.05 * Math.exp(-e * 6); }
    else if (a === "triste") { y = 5 + 0.8 * Math.sin(t * 1.3); r = -4.5 + 1.1 * Math.sin(t * 0.9); s = 1.05; }
    else if (a === "feliz") { y = 2 - 4 * Math.abs(Math.sin(t * 5.2)) * (0.45 + 0.55 * h); r = 3.2 * Math.sin(t * 5.2); }
    else if (a === "sorpresa") { y -= 9 * Math.exp(-e * 7); s = 1.07 + 0.2 * Math.exp(-e * 6); }
    else if (a === "miedo") { x = 0.9 * Math.sin(t * 61); y += 1.5; r = 1 * Math.sin(t * 53); }
    return `translate(${x.toFixed(2)}%,${y.toFixed(2)}%) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(3)})`;
  }
  const calma = matchMedia("(prefers-reduced-motion: reduce)");

  /* Para un retrato cualquiera (imagen o lienzo) que no pase por mapa.js: pone el lienzo de los gestos encima y lo anima. Devuelve pon(texto), que se llama en cada página */
  function anima(el, caja, repinta) {
    const cv = document.createElement("canvas"); cv.width = cv.height = 270; cv.className = "p5-emote"; cv.setAttribute("aria-hidden", "true"); caja.append(cv); const g = cv.getContext("2d"), mov = el.animate ? "transform" : ""; let a = "", desde = 0, txt = "", corre = false, h = 0;
    const cuadro = () => { if (!el.isConnected || caja.hidden) { corre = false; return; } requestAnimationFrame(cuadro); const q = calma.matches, ahora = performance.now() / 1000, t = q ? 0 : ahora, e = q ? 9 : ahora - desde, i = Math.floor(e * 42), m = q || i >= txt.length ? 0 : boca(txt[i]); h += (m - h) * 0.45; if (mov) el.style.transform = q ? "" : mueve(a, t, e, h); if (repinta) repinta({ animo: a, habla: h, guino: !q && t % 3.7 < 0.12 ? 1 : 0, t }); emote(g, a, t, e, 270); };
    return texto => { const n = de(texto); txt = /^\s*\*[^]*\*\s*$/.test(texto) ? "" : String(texto).replace(/^[^«:]{0,30}:\s*/, ""); a = n; desde = performance.now() / 1000; for (const k of HUMOR) caja.classList.toggle("p5-a--" + k, k === n); if (!corre) { corre = true; requestAnimationFrame(cuadro); } };
  }
  window.Platica = { de, limpia, boca, cara, caraJP, emote, mueve, anima, HUMOR };
})();
