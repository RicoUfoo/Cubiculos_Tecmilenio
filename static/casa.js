/* 🛋️ TU CASA: comprar muebles en la compu de tu cuarto, acomodarlos donde quieras (tecla B), trofeos de los jefes y la pecera.
     Va después de casa-arte.js y ANTES de mapa.js.
     ►► Para agregar un mueble: dibújalo en casa-arte.js (M) y ponlo en MUEBLES. w, d = lo que ocupa en metros. `fichas` = solo lo vende El Tlacuache de noche. */
(function (global) {
  "use strict";
  const A = global.CasaArte, U = 40, CLAVE = "espacio.casa.v1", TOPE_PECERA = 24;
  const MUEBLES = {
    pecera: { n: "Pecera", w: 4.6, d: 1.0, alto: 122, precio: 0, unico: true, d1: "Aquí viven tus mejores pescas. Ya venía con la casa." },
    puff: { n: "Puff rojo", w: 1.2, d: 0.7, alto: 40, precio: 120, dice: ["*Te sientas. Te hundes. Ya no te puedes parar.*"] },
    planta: { n: "Planta grandota", w: 0.9, d: 0.6, alto: 72, precio: 90, dice: ["*Es de verdad. La tocaste para comprobarlo. Todos la tocan.*"] },
    maceton: { n: "Macetón con flores", w: 1.4, d: 0.5, alto: 62, precio: 110, dice: ["*Huelen rico. O sea, huelen a algo que no es el estanque.*"] },
    lava: { n: "Lámpara de lava", w: 0.6, d: 0.5, alto: 68, precio: 180, dice: ["*La ves diez minutos seguidos. No tienes ninguna prisa.*"] },
    tele: { n: "Tele viejita", w: 1.4, d: 0.6, alto: 82, precio: 200, dice: ["*Pura estática.*", "*…Se oye como si alguien estuviera pescando.*"] },
    silla: { n: "Silla gamer", w: 1.1, d: 0.6, alto: 78, precio: 320, dice: ["*Dice que sube el rendimiento 40 %. El tuyo sigue igual.*"] },
    refri: { n: "Refri chiquito", w: 0.9, d: 0.6, alto: 60, precio: 280, dice: ["*Hay media torta y un limón seco.*", "*El limón ya venía con el refri.*"] },
    costal: { n: "Costal de box", w: 1.4, d: 0.5, alto: 104, precio: 350, dice: ["*¡PUM! ¡PUM!*", "*Dice COACH. Le pegas otra vez, nada más por si acaso.*"] },
    librero: { n: "Librero lleno", w: 1.8, d: 0.5, alto: 94, precio: 380, dice: ["*Tres libros de cálculo, todos nuevecitos. Nunca se abrieron.*", "*Los manhwas sí están gastados.*"] },
    palomitas: { n: "Carrito de palomitas", w: 1.1, d: 0.6, alto: 76, precio: 420, dice: ["*Te sirves un puñito. Están saladas. Perfectas.*"] },
    hamaca: { n: "Hamaca", w: 3.0, d: 0.5, alto: 58, precio: 450, dice: ["*Te acuestas, te volteas y ya estás en el piso.*", "*Segundo intento: peor.*"] },
    neon: { n: "Letrero de neón", w: 2.3, d: 0.4, alto: 72, precio: 520, dice: ["*PURO DESVELO.* No es decoración, es tu horario."] },
    futbolito: { n: "Futbolito", w: 3.0, d: 1.4, alto: 22, precio: 600, dice: ["*Juegas tú contra ti.*", "*Pierdes.*"] },
    rocola: { n: "Rocola", w: 1.2, d: 0.6, alto: 84, precio: 750, dice: ["*Le pones una moneda y le pegas tantito.*", "*Solo trae rolas de Persona. Bien.*"] },
    arcade: { n: "Maquinita REXI-MAN", w: 1.2, d: 0.7, alto: 100, precio: 900, dice: ["*Eres Rexi. Te persiguen cuatro barberos.*", "*Récord de la máquina: JP, 99 990 puntos. Claro.*"] },
    maquinita: { n: "Maquinita de primer lugar", w: 1.2, d: 0.7, alto: 100, juega: true },   // te la regalan en MAQUINITAS (tiendas.js)
    gamer: { n: "Tapete AFK", w: 3.6, d: 2.4, piso: true, precio: 260 },
    redondo: { n: "Tapete redondo", w: 3.2, d: 3.2, piso: true, precio: 220 },
    sarape: { n: "Sarape", w: 4.2, d: 2.4, piso: true, precio: 240 },
    // solo con El Tlacuache (fichas viejas)
    luna: { n: "Lámpara de luna", w: 1.1, d: 0.6, alto: 78, fichas: 6, dice: ["*Alumbra como la luna de verdad.*", "*Afuera, la luna parpadea.*"] },
    cuadro: { n: "Cuadro que te ve", w: 1.0, d: 0.5, alto: 84, fichas: 7, dice: ["*Te mueves a la izquierda. Te sigue viendo.*", "*Te mueves a la derecha. Ahora sonríe.*"] },
    carnivora: { n: "Planta carnívora", w: 0.9, d: 0.6, alto: 84, fichas: 8, dice: ["*Ya se comió tu tarea. Tres veces.*", "*Ningún maestro te cree.*"] },
    mascara: { n: "Máscara sonriente", w: 0.9, d: 0.6, alto: 88, fichas: 9, dice: ["*Te la pruebas. Te queda.*", "*Te la quitas. Tarda un poquito en soltarte.*"] },
    maniqui: { n: "Maniquí elegante", w: 0.8, d: 0.5, alto: 100, fichas: 10, dice: ["*Estaba viendo para el otro lado. Estás seguro.*"] },
    relojreves: { n: "Reloj al revés", w: 0.9, d: 0.5, alto: 112, fichas: 14, dice: ["*Va para atrás.*", "*Si te quedas viéndolo, casi te acuerdas de mañana.*"] },
  };
  const TROFEOS = { rexi: "Rexi, el Hombre Lobo", centinela: "El Centinela del patio", aglomeracion: "La Aglomeración", guardian: "El Guardián del Banquete", luigi: "Luigi, el Doctor de la Pestilencia", horasimen: "Los líderes de Hora Simen", jp: "JP, el Barbero Enfurecido", axel: "Axel, el del duelo de baile", angel: "Angel y el alma de Beethoven", gordo: "El Gordo de FL Studio", aureo: "Áureo, el Centinela del Primogénito", sello: "El Sello de David", teocles: "Teocles, el Fundador", ellos: "David Pro y el Primogénito" };
  const LEMA = { rexi: "Trae un mechón de verdad.", centinela: "Todavía prende el foquito si le gritas.", aglomeracion: "Pesa más de lo que debería.", guardian: "Huele a buffet.", luigi: "Se lavó cuatro veces.", horasimen: "No lo lamas.", jp: "«Con todo respeto, hermano.»", axel: "Da vueltas solo cuando pones cumbia.", angel: "A veces suena un piano en la madrugada.", gordo: "Reventó el limitador.", aureo: "Marca la hora de tu pelea. Siempre.", sello: "Por dentro se mueve algo.", teocles: "El ojo parpadea. Poquito.", ellos: "Él solo quería un mañana." };
  Object.entries(TROFEOS).forEach(([k, n]) => { MUEBLES["t-" + k] = { n: "Trofeo: " + n, w: 1.1, d: 0.6, alto: 84, trofeo: k, unico: true, dice: [`*${n}.*`, `*${LEMA[k]}*`] }; });

  Object.entries(TROFEOS).forEach(([k, n]) => { MUEBLES["o-" + k] = { n: "Trofeo de oro: " + n, w: 1.2, d: 0.6, alto: 92, oro: k, unico: true, dice: [`*${n}. Versión de oro.*`, "*Te lo ganaste en la revancha. Brilla tanto que no te deja dormir.*"] }; });
  MUEBLES["o-todos"] = { n: "Trofeo de oro: La copa de todos", w: 1.2, d: 0.6, alto: 100, oro: "todos", unico: true, dice: ["*Todos los jefes, uno tras otro.*", "*Adentro todavía hay refresco.*"] };

  const CSS = `
  .ca-dlg { width:min(1120px,96vw); max-width:96vw; max-height:94vh; } .ca-dlg .ee-dlg-caja { padding:18px 24px 24px; }
  .ca-tabs { display:flex; flex-wrap:wrap; gap:8px; margin:12px 0 4px; } .ca-tabs button { border:0; padding:7px 20px 8px 16px; background:var(--p3-tinta); color:#fff; font:800 18px/1 var(--p3-flaca); text-transform:uppercase; clip-path:polygon(7px 0,100% 0,calc(100% - 7px) 100%,0 100%); cursor:pointer; } .ca-tabs button[aria-pressed="true"] { background:var(--p3-lima); color:var(--p3-tinta); }
  .ca-cosas { display:grid; grid-template-columns:repeat(auto-fill,minmax(168px,1fr)); gap:12px; margin-top:12px; }
  .ca-cosa { position:relative; display:flex; flex-direction:column; align-items:center; gap:4px; padding:10px 8px 12px; background:linear-gradient(170deg,#0a5c3f,#02241A 70%); border-bottom:5px solid var(--p3-verde); clip-path:polygon(0 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%); text-align:center; }
  .ca-cosa canvas { width:150px; height:118px; } .ca-cosa b { font:800 18px/1.05 var(--p3-flaca); min-height:2.1em; display:flex; align-items:center; } .ca-cosa small { font:600 14px/1.15 var(--p3-flaca); color:#b7f5d6; min-height:1.2em; }
  .ca-cosa button { width:calc(100% - 14px); border:0; padding:8px 10px; background:var(--p3-verde); color:var(--p3-tinta); font:800 18px/1 var(--p3-flaca); clip-path:polygon(6px 0,100% 0,calc(100% - 6px) 100%,0 100%); cursor:pointer; } .ca-cosa button:hover:not(:disabled) { background:var(--p3-lima); } .ca-cosa button:disabled { background:#34544a; color:#a9c9bb; cursor:default; }
  .ca-cosa--no { filter:saturate(.35); } .ca-cosa--no canvas { filter:brightness(.16); } .ca-cosa--no b { color:#8fb5a4; }
  .ca-tiene { position:absolute; right:0; top:8px; padding:2px 8px 3px 12px; background:#fff; color:var(--p3-tinta); font:800 14px/1.1 var(--p3-flaca); clip-path:polygon(7px 0,100% 0,100% 100%,0 100%); }
  .ca-agua { display:block; width:100%; aspect-ratio:2.35; margin-top:10px; cursor:pointer; box-shadow:0 0 0 5px #1f2937,0 0 0 8px var(--p3-tinta),0 0 40px rgba(56,208,232,.45); }
  .ca-ficha { display:flex; align-items:center; gap:14px; min-height:64px; margin:18px 0 4px; padding:9px 16px; background:#fff; color:var(--p3-tinta); clip-path:polygon(0 0,100% 0,calc(100% - 14px) 100%,0 100%); font:600 17px/1.2 var(--p3-flaca); } .ca-ficha b { font:800 22px/1 var(--p3-flaca); } .ca-ficha > div { flex:1; } .ca-ficha button { flex:0 0 auto; }
  .ca-lista { display:flex; flex-wrap:wrap; gap:7px; margin-top:8px; } .ca-pez { display:flex; align-items:center; gap:7px; padding:4px 13px 4px 6px; border:0; border-left:5px solid var(--c); background:var(--p3-tinta); color:#fff; font:600 16px/1.1 var(--p3-flaca); cursor:pointer; } .ca-pez:hover { background:#fff; color:var(--p3-tinta); } .ca-pez img,.ca-pez canvas { width:36px; height:36px; image-rendering:pixelated; }
  .ca-modo { position:absolute; left:0; right:0; bottom:0; z-index:90; display:flex; flex-direction:column; gap:8px; padding:0 18px 14px; pointer-events:none; font-family:var(--p3-flaca); } .ca-modo[hidden] { display:none; } .ca-modo > * { pointer-events:auto; }
  .ca-modo-cab { align-self:flex-start; display:flex; align-items:center; gap:16px; padding:5px 26px 7px 14px; background:var(--p3-lima); color:var(--p3-tinta); font:800 17px/1.15 var(--p3-flaca); clip-path:polygon(0 0,100% 0,calc(100% - 14px) 100%,0 100%); } .ca-modo-cab b { font:400 25px/1 var(--p3-gorda); letter-spacing:-.05em; transform:skewX(-12deg); } .ca-modo-cab--mal { background:#ff3b5f; color:#fff; }
  .ca-modo-bot { display:flex; flex-wrap:wrap; gap:8px; } .ca-modo-bot button { border:0; padding:10px 20px; background:var(--p3-tinta); color:#fff; font:800 18px/1 var(--p3-flaca); clip-path:polygon(7px 0,100% 0,calc(100% - 7px) 100%,0 100%); cursor:pointer; } .ca-modo-bot button:hover { background:#fff; color:var(--p3-tinta); } .ca-modo-bot kbd { margin-right:8px; padding:1px 7px; background:#fff; color:var(--p3-tinta); border-radius:4px; font:800 14px/1.2 var(--p3-flaca); } .ca-modo-bot button:hover kbd { background:var(--p3-tinta); color:#fff; } .ca-modo-bot button.ca-si { background:var(--p3-verde); color:var(--p3-tinta); }
  .ca-tira { display:flex; gap:8px; overflow-x:auto; padding:8px; background:rgba(0,18,11,.88); min-height:98px; align-items:center; } .ca-tira p { margin:0 12px; color:#b7f5d6; font-size:17px; } .ca-tira button { position:relative; flex:0 0 104px; border:0; border-bottom:4px solid var(--p3-verde); padding:2px; background:#0a5c3f; color:#fff; font:800 13px/1 var(--p3-flaca); cursor:pointer; } .ca-tira button canvas { display:block; width:100px; height:70px; } .ca-tira button span { display:block; padding:2px 2px 4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .ca-tira button[aria-pressed="true"] { background:var(--p3-lima); color:var(--p3-tinta); } .ca-tira i { position:absolute; right:3px; top:3px; padding:1px 6px; background:#fff; color:var(--p3-tinta); font-style:normal; }
  @media (max-width:700px) { .ca-cosas { grid-template-columns:repeat(2,1fr); } .ca-cosa canvas { width:126px; height:99px; } .ca-modo-cab { font-size:14px; } }`;

  function crear(api) {                                            // api: lo que necesita del mapa (ver «TU CASA» en mapa.js)
    const { raiz, jug, CASA, esc } = api, ya = api.ahora, X0 = CASA.x0, Y0 = CASA.y0, est = Object.assign({ tiene: { pecera: 1 }, puestos: [{ id: "pecera", x: 24.5, y: 28.4, f: 0 }], pecera: {}, vistos: [], n: 1 }, api.leer(CLAVE, null) || {});
    const guarda = () => api.escribir(CLAVE, est), def = id => (!id ? null : MUEBLES[id]) || (id && id.startsWith("f-") && api.amigo(id.slice(2)) ? { n: "Foto con " + api.amigo(id.slice(2)).nombre, w: 1.3, d: 0.5, alto: 74, foto: id.slice(2), unico: true, dice: ["*Salieron los dos con los ojos abiertos. Es un milagro.*", "*Atrás dice: «Para que no se te olvide».*"] } : id && id.startsWith("p-") && api.foto && api.foto(id.slice(2)) ? { n: "Foto: " + api.foto(id.slice(2)).t, w: 2.2, d: 0.5, alto: 90, album: id.slice(2), unico: true, dice: ["*La tomaste tú. Se nota.*"] } : null);
    est.puestos = est.puestos.filter(p => def(p.id) || /^[fp]-/.test(p.id)); const puestos = id => est.puestos.filter(p => p.id === id).length, libres = id => Math.max(0, (est.tiene[id] || 0) - puestos(id));
    const st = document.createElement("style"); st.textContent = CSS + " .ca-on .ee-controles, .ca-on .ee-pista, .ca-on .ee-mision-hud, .ca-on .ee-joy, .ca-on .ee-rola { display:none !important; }"; raiz.appendChild(st);
    const rectDe = (q, id = q.id) => { const m = def(id); return m && !m.piso ? [X0 + q.x - m.w / 2, Y0 + q.y - m.d, X0 + q.x + m.w / 2, Y0 + q.y] : null; };

    /* ---------- dibujar una cosa ---------- */
    const listaPecera = () => { const l = []; Object.entries(est.pecera).forEach(([id, n]) => { const p = api.pesca(id); if (p) for (let i = 0; i < n; i++) l.push({ id, pez: !!p.pez, brillo: p.r === "mitico" ? "#f0abfc" : p.r === "legendario" ? "#fbbf24" : p.luz || null }); }); return l.slice(0, TOPE_PECERA); };
    let listaP = null; const peces = () => listaP || (listaP = listaPecera());
    function pinta(g, id, t, o) {
      const m = def(id); if (!m) return; const w = m.w * U, d = m.d * U; g.save(); if (o && o.f) g.scale(-1, 1);
      if (m.piso) A.T[id](g, w, d, t); else if (id === "pecera") A.pecera(g, w, d, t, peces(), api.dibPesca); else if (m.trofeo) A.trofeo(g, m.trofeo, t); else if (m.oro) A.oroT(g, m.oro, t); else if (m.album) A.marcoFoto(g, api.foto(m.album).img, t); else if (m.foto) A.foto(g, t, api.yo(), api.amigo(m.foto).apariencia, api.avatar); else A.M[id](g, w, d, t, o); g.restore();
    }
    const mini = (cv, id, W, H) => { const m = def(id), g = cv.getContext("2d"); cv.width = W * 2; cv.height = H * 2; if (!m) return cv; const w = m.w * U + 16, h = (m.piso ? m.d * U : m.alto + 8) + 12, k = Math.min(W / w, H / h, 1.5); g.scale(2, 2); g.translate(W / 2, H / 2 + (h / 2 - 8) * k); g.scale(k, k); pinta(g, id, 1.3); return cv; };
    const retrato = id => () => { const cv = document.createElement("canvas"); cv.className = "ee-retrato"; mini(cv, id, 142, 142); cv.style.width = cv.style.height = "142px"; return cv; };

    /* ---------- ponerlas en el mundo ---------- */
    const vivos = new Map();                                       // cosa puesta → { solido, inter }
    function coloca(q) {
      const m = def(q.id), s = rectDe(q), v = {}; if (!m) return; if (s) { api.solidos.push(s); v.solido = s; api.refresca(s); }
      if (!m.piso) { const x = X0 + q.x, y = Y0 + q.y; v.inter = { id: "casa-mueble", deMueble: true, nombre: q.id === "pecera" ? "tu pecera" : "tu " + m.n[0].toLowerCase() + m.n.slice(1), etiquetaAccion: "Ver", zona: [x - m.w / 2 - 0.8, y - m.d - 0.9, x + m.w / 2 + 0.8, y + 1.2], ancla: [x, y + 0.4], alHablar: () => (q.id === "pecera" ? abrirPecera() : m.juega && api.maquinita ? api.maquinita() : m.album && api.verFoto ? api.verFoto(m.album) : api.dialogo({ nombre: m.n, retrato: retrato(q.id), paginas: m.dice })) }; api.interactivos.push(v.inter); }
      vivos.set(q, v);
    }
    function levanta(q) { const v = vivos.get(q); vivos.delete(q); if (!v) return; if (v.solido) { const i = api.solidos.indexOf(v.solido); if (i >= 0) api.solidos.splice(i, 1); api.refresca(v.solido); } if (v.inter) { const i = api.interactivos.indexOf(v.inter); if (i >= 0) api.interactivos.splice(i, 1); } }
    api.alListo(() => est.puestos.forEach(coloca));

    /* ---------- ¿cabe aquí? ---------- sin encimarse, sin tapar puertas y sin dejarte encerrado */
    const cruza = (a, b, e = 0.02) => a[2] > b[0] + e && a[0] < b[2] - e && a[3] > b[1] + e && a[1] < b[3] - e;
    function alcanza(r) {                                          // celdas a las que se llega caminando desde el pasillo, con el mueble `r` puesto
      const { bloq, cols, celda } = api.red(), i0 = Math.floor(CASA.x0 / celda), j0 = Math.floor(CASA.y0 / celda), n = Math.ceil((CASA.x1 - CASA.x0) / celda), m = Math.ceil((CASA.y1 - CASA.y0) / celda), v = new Uint8Array(n * m);
      const libre = (i, j) => { if (i < 0 || j < 0 || i >= n || j >= m || bloq[(j + j0) * cols + i + i0]) return false; if (!r) return true; const x = (i + i0 + 0.5) * celda, y = (j + j0 + 0.5) * celda; return !(x + 0.31 > r[0] && x - 0.31 < r[2] && y + 0.31 > r[1] && y - 0.31 < r[3]); };
      const s = [Math.floor(26 / celda), Math.floor(14 / celda)], cola = []; for (let q = 0; q < 8 && !cola.length; q++) if (libre(s[0] + q, s[1])) cola.push((s[1]) * n + s[0] + q); cola.forEach(k => { v[k] = 1; });
      for (let h = 0; h < cola.length; h++) { const k = cola[h], i = k % n, j = (k / n) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (libre(i + a, j + b) && !v[(j + b) * n + i + a]) { v[(j + b) * n + i + a] = 1; cola.push((j + b) * n + i + a); } }
      return (x0, y0, x1, y1) => { for (let j = Math.floor((y0 - CASA.y0) / celda); j <= (y1 - CASA.y0) / celda; j++) for (let i = Math.floor((x0 - CASA.x0) / celda); i <= (x1 - CASA.x0) / celda; i++) if (i >= 0 && j >= 0 && i < n && j < m && v[j * n + i]) return true; return false; };
    }
    const CLAVES_CASA = [[8, 19, 10, 21], [25, 3, 27, 5], [jug, 0.6]];
    function cabe(id, x, y) {
      const m = def(id); if (x - m.w / 2 < 0.2 || x + m.w / 2 > 59.8 || y - m.d < 0.2 || y > 29.9) return "Se sale de la casa";
      const todo = [X0 + x - m.w / 2, Y0 + y - m.d, X0 + x + m.w / 2, Y0 + y]; if (m.piso) return api.solidos.some(s => cruza(todo, s) && (s[2] - s[0] < 0.4 || s[3] - s[1] < 0.4 || s[2] - s[0] > 10)) ? "Ahí hay una pared" : "";
      if (api.solidos.some(s => cruza(todo, s))) return "Ahí ya hay algo"; if (cruza(todo, [jug.x - 0.3, jug.y - 0.3, jug.x + 0.3, jug.y + 0.3])) return "Ahí estás parado tú";
      const llega = alcanza(todo); if (!CLAVES_CASA.every(k => (k[0] === jug ? llega(jug.x - k[1], jug.y - k[1], jug.x + k[1], jug.y + k[1]) : llega(X0 + k[0], Y0 + k[1], X0 + k[2], Y0 + k[3]))) || !(api.puntos || []).every(p => llega(p[0] - 1.6, p[1] - 1.6, p[0] + 1.6, p[1] + 1.6)) || !api.interactivos.every(i => !i.ancla || i.ancla[1] < CASA.y0 || i.ancla[1] > CASA.y1 || i.deMueble || llega(...i.zona))) return "Tapa el paso"; return "";
    }

    /* ---------- MODO DECORAR ---------- */
    const barra = document.createElement("div"); barra.className = "ca-modo"; barra.hidden = true; raiz.appendChild(barra); let D = null, tAnt = 0; const teclas = new Set();
    const cosas = () => Object.keys(est.tiene).filter(id => def(id) && libres(id) > 0);
    function renglones() {
      const l = cosas(); barra.innerHTML = `<div class="ca-modo-cab"><b>DECORAR</b><span data-ca-dice></span></div>
        <div class="ca-modo-bot">${D.id ? `<button type="button" class="ca-si" data-ca="pon"><kbd>E</kbd>Poner aquí</button><button type="button" data-ca="voltea"><kbd>R</kbd>Voltear</button><button type="button" data-ca="caja"><kbd>X</kbd>Guardar en la caja</button>` : `<button type="button" class="ca-si" data-ca="pon"><kbd>E</kbd>Agarrar</button>`}<button type="button" data-ca="sig"><kbd>Q</kbd>Siguiente de la caja</button><button type="button" data-ca="sal"><kbd>Esc</kbd>Listo</button></div>
        <div class="ca-tira">${l.length ? l.map(id => `<button type="button" data-ca-id="${id}" aria-pressed="${D.id === id && !D.de}"><canvas></canvas><span>${esc(def(id).n.replace("Trofeo: ", "🏆 ").replace("Trofeo de oro: ", "🥇 "))}</span>${libres(id) > 1 ? `<i>${libres(id)}</i>` : ""}</button>`).join("") : "<p>Tu caja está vacía. Compra muebles en la compu de tu cuarto. Los trofeos te los ganas con los jefes.</p>"}</div>`;
      barra.querySelectorAll("[data-ca-id]").forEach(b => mini(b.querySelector("canvas"), b.dataset.caId, 100, 70)); D.txt = null;
    }
    function decorar(id) {
      if (!api.enCasa()) { api.avisar("Solo puedes decorar en tu casa."); return; } if (D) { if (id) { suelta(); D.id = id; renglones(); } return; }
      D = { id: id || null, x: jug.x - X0, y: Math.min(29.6, jug.y - Y0 + 1.6), f: 0, cx: jug.x, cy: jug.y, de: null, rat: false, sx: 0, sy: 0, txt: null, mal: "", rev: "" }; if (!id) D.y = jug.y - Y0; barra.hidden = false; api.oculta(true); tAnt = ya(); teclas.clear(); renglones(); api.son("abre");
    }
    function suelta() { if (D && D.de) { est.puestos.push(D.de); coloca(D.de); guarda(); } if (D) { D.de = null; D.id = null; } }   // lo que traías en la mano regresa a donde estaba
    function termina() { if (!D) return; suelta(); D = null; barra.hidden = true; api.camara(null); api.oculta(false); teclas.clear(); api.son("cierra"); }
    const bajo = () => { const v = est.puestos.filter(q => { const m = def(q.id); return m && Math.abs(D.x - q.x) < m.w / 2 + 0.15 && D.y < q.y + 0.2 && D.y > q.y - (m.piso ? m.d : Math.max(m.d, m.alto / U)) - 0.1; }); return v.sort((a, b) => (def(a.id).piso ? 1 : 0) - (def(b.id).piso ? 1 : 0) || b.y - a.y)[0] || null; };
    function accion(k) {
      if (!D) return;
      if (k === "sal") { if (D.de) { suelta(); renglones(); } else if (D.id) { D.id = null; renglones(); } else termina(); return; }
      if (k === "voltea") { D.f = D.f ? 0 : 1; return; }
      if (k === "sig") { const l = cosas(); if (!l.length) return api.avisar("Tu caja está vacía."); const i = l.indexOf(D.id); suelta(); D.id = l[(i + 1) % l.length]; renglones(); api.son("mueve"); return; }
      if (k === "caja") { if (!D.id) return; D.de = null; D.id = null; guarda(); renglones(); api.son("cierra"); return; }
      if (k === "pon") {
        if (!D.id) { const q = bajo(); if (!q) return api.avisar("Pon el cursor sobre un mueble tuyo, o escoge uno de la caja."); est.puestos.splice(est.puestos.indexOf(q), 1); levanta(q); Object.assign(D, { de: q, id: q.id, f: q.f, x: q.x, y: q.y, rev: "" }); renglones(); api.son("mueve"); return; }
        const mal = cabe(D.id, D.x, D.y); if (mal) { api.avisar(`Aquí no cabe: ${mal.toLowerCase()}.`); return; }
        const q = { id: D.id, x: D.x, y: D.y, f: D.f }; est.puestos.push(q); coloca(q); D.de = null; const otra = libres(D.id) > 0; if (!otra) D.id = null; D.rev = ""; guarda(); renglones(); api.son("ok");
      }
    }
    barra.addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b || !D) return; b.blur(); if (b.dataset.ca) accion(b.dataset.ca); else if (b.dataset.caId) { suelta(); D.id = b.dataset.caId; D.f = 0; renglones(); api.son("mueve"); } });
    const MOV = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
    global.addEventListener("keydown", ev => {
      const k = ev.key.toLowerCase(); if (!D) { if (k === "b" && !ev.repeat && !ev.ctrlKey && !ev.metaKey && !ev.altKey && api.enCasa() && !api.ocupado() && !/^(INPUT|SELECT|TEXTAREA)$/.test(ev.target.tagName || "")) { ev.preventDefault(); ev.stopImmediatePropagation(); decorar(); } return; }
      if (/^f\d+$/.test(k) || ev.ctrlKey || ev.metaKey || ev.altKey || api.ocupado()) return; ev.preventDefault(); ev.stopImmediatePropagation(); if (MOV[k]) { teclas.add(k); D.rat = false; return; } if (ev.repeat) return;
      const q = { e: "pon", enter: "pon", " ": "pon", r: "voltea", x: "caja", backspace: "caja", delete: "caja", q: "sig", tab: "sig", escape: "sal", b: "sal" }[k]; if (q) accion(q);
    }, { capture: true, signal: api.signal });
    global.addEventListener("keyup", ev => { teclas.delete(ev.key.toLowerCase()); }, { capture: true, signal: api.signal });
    const raton = ev => { if (!D || ev.target !== api.lienzo) return false; D.rat = true; D.sx = ev.clientX; D.sy = ev.clientY; return true; };
    raiz.addEventListener("pointermove", raton, { capture: true, signal: api.signal });
    raiz.addEventListener("pointerdown", ev => { if (!raton(ev)) return; ev.stopPropagation(); ev.preventDefault(); sigue(); if (ev.pointerType === "mouse" && ev.button === 0) accion("pon"); else if (ev.button === 2) accion("voltea"); else if (!D.id) accion("pon"); }, { capture: true, signal: api.signal });
    raiz.addEventListener("pointerup", ev => { if (D && ev.target === api.lienzo) ev.stopPropagation(); }, { capture: true, signal: api.signal });
    function sigue() { if (!D.rat) return; const [x, y] = api.aMundo(D.sx, D.sy); D.x = x - X0; D.y = y - Y0 + (D.id && !def(D.id).piso ? def(D.id).alto / U * 0.3 : D.id ? def(D.id).d / 2 : 0); ajusta(); }
    function ajusta() { const m = D.id && def(D.id); D.x = Math.max(m ? m.w / 2 + 0.2 : 0.2, Math.min(60 - (m ? m.w / 2 + 0.2 : 0.2), D.x)); D.y = Math.max(m ? m.d + 0.2 : 0.2, Math.min(29.85, D.y)); if (m) { D.x = Math.round(D.x * 4) / 4; D.y = Math.round(D.y * 4) / 4 - 0.15; } }
    let fx = 0, fy = 0;                                            // lo que falta por mover con el teclado (el mueble brinca de a cuartito de metro)
    function pasoD() {
      if (!api.enCasa()) { termina(); return; } const t = ya(), dt = Math.min(0.05, (t - tAnt) / 1000); tAnt = t; api.quieto(); let mx = 0, my = 0; teclas.forEach(k => { if (MOV[k]) { mx += MOV[k][0]; my += MOV[k][1]; } });
      if (mx || my) { fx += mx * dt * 9; fy += my * dt * 9; const p = D.id ? 0.25 : 0.01, ix = Math.trunc(fx / p) * p, iy = Math.trunc(fy / p) * p; fx -= ix; fy -= iy; D.x += ix; D.y += iy; if (ix || iy) { const m = D.id && def(D.id); D.x = Math.max(m ? m.w / 2 + 0.2 : 0.2, Math.min(60 - (m ? m.w / 2 + 0.2 : 0.2), D.x)); D.y = Math.max(m ? m.d + 0.2 : 0.2, Math.min(29.85, D.y)); } D.cx = X0 + D.x; D.cy = Y0 + D.y - 0.5; }
      else if (D.rat) { const r = api.lienzo.getBoundingClientRect(), px = (D.sx - r.left) / r.width, py = (D.sy - r.top) / r.height, v = dt * 9; if (px < 0.07) D.cx -= v; if (px > 0.93) D.cx += v; if (py < 0.1) D.cy -= v; if (py > 0.9) D.cy += v; D.cx = Math.max(X0 + 4, Math.min(X0 + 56, D.cx)); D.cy = Math.max(Y0 + 2, Math.min(Y0 + 28, D.cy)); sigue(); }
      api.camara([D.cx, D.cy]); const rev = `${D.id}|${D.x}|${D.y}`; if (rev !== D.rev) { D.rev = rev; D.mal = D.id ? cabe(D.id, D.x, D.y) : ""; }
      const q = !D.id && bajo(), txt = D.id ? (D.mal ? `${def(D.id).n}: ${D.mal.toLowerCase()}` : def(D.id).n) : q ? `Agarra: ${def(q.id).n}` : "Escoge algo de la caja o agarra un mueble tuyo. Muévete con las flechas o el mouse."; if (txt !== D.txt) { D.txt = txt; const e = barra.querySelector("[data-ca-dice]"); if (e) e.textContent = txt; barra.querySelector(".ca-modo-cab").classList.toggle("ca-modo-cab--mal", !!D.mal); }
    }

    /* ---------- cada cuadro ---------- */
    let rev = 0;
    function trofeos() { const l = Object.keys(TROFEOS).filter(k => api.jefe(k) && !est.tiene["t-" + k]); if (!l.length) return; l.forEach(k => { est.tiene["t-" + k] = 1; }); guarda(); api.avisar(l.length === 1 ? `🏆 En tu casa te espera un trofeo: ${TROFEOS[l[0]]}. Ponlo con la tecla B.` : `🏆 En tu casa te esperan ${l.length} trofeos de jefes. Ponlos con la tecla B.`); }
    function paso() { const t = global.performance.now(); if (t > rev) { rev = t + 1500; if (api.enCasa() && !api.ocupado() && !D) trofeos(); } if (D) pasoD(); }
    const enVista = (q, m) => api.enVista(X0 + q.x, Y0 + q.y - 1, m.w / 2 + 3);
    function piso() { if (!api.cerca()) return; const c = api.c(), t = ya() / 1000; est.puestos.forEach(q => { const m = def(q.id); if (!m || !m.piso || !enVista(q, m)) return; const [px, py] = api.P(X0 + q.x, Y0 + q.y); c.save(); c.translate(px, py); pinta(c, q.id, t, q); c.restore(); }); }
    function dibuja(dyn) {
      if (!api.cerca()) return; const c = api.c(), t = ya() / 1000;
      est.puestos.forEach(q => { const m = def(q.id); if (!m || m.piso || !enVista(q, m)) return; const y = Y0 + q.y; dyn.push({ k: y, h: jug.y > y - m.d / 2 ? 60 + y * 1e-4 : 101 + y * 1e-4, fn: () => { const [px, py] = api.P(X0 + q.x, y); c.save(); c.translate(px, py); if (jug.y <= y - m.d && jug.y > y - m.alto / U - 0.2 && Math.abs(jug.x - X0 - q.x) < m.w / 2) c.globalAlpha = 0.55; pinta(c, q.id, t, { f: q.f, mira: (jug.x - X0 - q.x) / 4 }); c.restore(); } }); });
      if (!D) return; const q = !D.id && bajo();
      dyn.push({ k: 1e9, h: 300, fn: () => { const m = D && def(D.id || (q && q.id)); c.save(); if (D && D.id) { const [px, py] = api.P(X0 + D.x, Y0 + D.y); c.fillStyle = D.mal ? "rgba(255,59,95,.4)" : "rgba(25,229,132,.38)"; c.strokeStyle = D.mal ? "#ff3b5f" : "#E2FF3B"; c.lineWidth = 3; c.fillRect(px - m.w * U / 2, py - m.d * U, m.w * U, m.d * U); c.strokeRect(px - m.w * U / 2, py - m.d * U, m.w * U, m.d * U); c.translate(px, py - (m.piso ? 0 : 5 + Math.sin(t * 5) * 2)); c.globalAlpha = D.mal ? 0.6 : 0.95; pinta(c, D.id, t, { f: D.f }); }
        else if (D) { const [px, py] = api.P(X0 + D.x, Y0 + D.y); if (q) { const [a, b] = api.P(X0 + q.x - m.w / 2, Y0 + q.y), h = m.piso ? m.d * U : m.alto + 6; c.strokeStyle = "#E2FF3B"; c.lineWidth = 3.5; c.setLineDash([10, 6]); c.lineDashOffset = -t * 30; c.strokeRect(a - 4, b - h, m.w * U + 8, h + 5); c.setLineDash([]); } c.strokeStyle = "#00120B"; c.lineWidth = 6; c.beginPath(); c.moveTo(px - 13, py); c.lineTo(px + 13, py); c.moveTo(px, py - 13); c.lineTo(px, py + 13); c.stroke(); c.strokeStyle = "#E2FF3B"; c.lineWidth = 3; c.stroke(); } c.restore(); } });
    }

    /* ---------- LA COMPU ---------- */
    const dlg = document.createElement("dialog"), dlgP = document.createElement("dialog"); [dlg, dlgP].forEach((d, i) => { d.className = "ee-dlg ca-dlg"; d.setAttribute("aria-labelledby", i ? "caPecTit" : "caTit"); api.ponDlg(d); d.addEventListener("click", ev => { if (ev.target === d) d.close(); }); d.addEventListener("close", api.alCerrar); });
    let pest = "tienda"; const cab = (id, t) => `<div class="ee-dlg-cab"><h2 id="${id}">${t}</h2><button type="button" class="ee-cerrar" data-ca="cierra" aria-label="Cerrar">&times;</button></div>`;
    function compu(p) {
      if (p) pest = p; const sal = api.saldo(), ids = pest === "tienda" ? Object.keys(MUEBLES).filter(id => MUEBLES[id].precio > 0) : pest === "trofeos" ? Object.keys(TROFEOS).map(k => "t-" + k) : Object.keys(est.tiene).filter(id => def(id) && est.tiene[id] > 0), hechos = Object.keys(TROFEOS).filter(k => est.tiene["t-" + k]).length, arr = dlg.scrollTop;
      dlg.innerHTML = `<div class="ee-dlg-caja">${cab("caTit", "TU CASA")}
        <div class="ca-tabs">${[["tienda", "Comprar"], ["mias", "Lo que tienes"], ["trofeos", `Trofeos ${hechos}/${Object.keys(TROFEOS).length}`]].map(([k, n]) => `<button type="button" data-ca-p="${k}" aria-pressed="${pest === k}">${n}</button>`).join("")}${api.revancha ? '<button type="button" data-ca="rev">⚔️ Revanchas</button>' : ""}</div>
        <p class="ee-nota">${pest === "tienda" ? `Traes <b>$${sal}</b>. Te llega luego luego.` : pest === "trofeos" ? "Cada jefe que le ganes te deja uno." : "Para acomodarlos también puedes picarle a la <b>B</b> en cualquier parte de tu casa."}</p>
        <div class="ca-cosas">${ids.map(id => { const m = def(id), no = pest === "trofeos" && !est.tiene[id], n = est.tiene[id] || 0; return `<div class="ca-cosa${no ? " ca-cosa--no" : ""}" data-ca-mini="${id}"><canvas></canvas>${n && pest !== "trofeos" ? `<span class="ca-tiene">Tienes ${n}</span>` : ""}<b>${esc(m.trofeo ? TROFEOS[m.trofeo] : m.n)}</b>${pest === "tienda" ? `<button type="button" data-ca-compra="${id}"${sal < m.precio ? " disabled" : ""}>$${m.precio}</button>` : no ? "<small>Todavía no le ganas</small>" : `<button type="button" data-ca-pon="${id}">${libres(id) ? "Poner" : "Mover"}</button>`}</div>`; }).join("")}</div></div>`;
      dlg.querySelectorAll("[data-ca-mini]").forEach(q => mini(q.querySelector("canvas"), q.dataset.caMini, 150, 118)); api.abrir(dlg); dlg.scrollTop = arr;
    }
    dlg.addEventListener("click", ev => {
      const b = ev.target.closest("button"); if (!b) return; if (b.dataset.ca === "cierra") return dlg.close(); if (b.dataset.ca === "rev") { dlg.close(); setTimeout(() => api.revancha(), 60); return; } if (b.dataset.caP) { dlg.scrollTop = 0; compu(b.dataset.caP); return; }
      if (b.dataset.caCompra) { const id = b.dataset.caCompra, m = MUEBLES[id]; if (api.saldo() < m.precio) return; api.paga(m.precio); est.tiene[id] = (est.tiene[id] || 0) + 1; guarda(); api.son("ok"); api.avisar(`📦 Llegó: ${m.n}. Ponlo con la tecla B.`); compu(); return; }
      if (b.dataset.caPon) { const id = b.dataset.caPon; dlg.close(); setTimeout(() => { if (libres(id)) return decorar(id); decorar(); if (!D) return; const q = est.puestos.find(p => p.id === id); D.x = q.x; D.y = q.y - 0.2; D.cx = X0 + q.x; D.cy = Y0 + q.y; }, 30); }
    });

    /* ---------- LA PECERA ---------- */
    let sel = null, pos = [], raf = 0;
    const total = () => Object.values(est.pecera).reduce((a, b) => a + b, 0), colec = () => Object.keys(est.pecera).filter(id => est.pecera[id] > 0).length;
    function ficha() { const l = peces(), q = sel != null && l[sel], p = q && api.pesca(q.id), e = dlgP.querySelector("[data-ca-ficha]"); if (!e) return; e.innerHTML = p ? `<div><b style="color:${api.rareza(p.r).osc}">${esc(p.nombre)}</b> · ${api.rareza(p.r).nombre}<br>${esc(p.desc)}</div><button type="button" class="ee-btn" data-ca-saca="${p.id}">Sacar</button>` : `<div>${l.length ? "Pícale a lo que quieras ver de cerca." : "Está vacía. Mete algo de lo que has pescado."}</div>`; }
    function abrirPecera() {
      const bolsa = api.pescaTodos().filter(p => api.pescados[p.id] > 0 && !p.dinero); sel = null; listaP = null;
      dlgP.innerHTML = `<div class="ee-dlg-caja">${cab("caPecTit", "TU PECERA")}<p class="ee-nota"><b>${total()}</b> de ${TOPE_PECERA} lugares · ${colec()} de ${api.pescaTodos().filter(p => !p.dinero).length} especies presumidas</p>
        <canvas class="ca-agua" width="1410" height="600" aria-label="Tu pecera"></canvas><div class="ca-ficha" data-ca-ficha></div>
        <h3 class="ee-inv-sub">Lo que traes para meter</h3>${bolsa.length ? `<div class="ca-lista">${bolsa.map(p => `<button type="button" class="ca-pez" style="--c:${api.rareza(p.r).col}" data-ca-mete="${p.id}"><canvas width="48" height="48"></canvas>${esc(p.nombre)} × ${api.pescados[p.id]}</button>`).join("")}</div><div class="ee-fila-botones"><button type="button" class="ee-btn" data-ca="uno">Meter uno de cada</button></div>` : '<p class="ee-nota">No traes nada. Pesca en el estanque del baño de la derecha (primer piso). De noche salen otros peces.</p>'}
        <p class="ee-nota">Lo que metes ya no se puede vender por accidente. Si lo sacas, regresa a tu bolsa.</p></div>`;
      dlgP.querySelectorAll("[data-ca-mete] canvas").forEach(cv => api.dibPesca(cv.getContext("2d"), cv.parentNode.dataset.caMete, 24, 24, 44)); ficha(); api.abrir(dlgP); cancelAnimationFrame(raf); const cv = dlgP.querySelector(".ca-agua"), g = cv.getContext("2d"), cuadro = () => { if (!dlgP.open || !cv.isConnected) return; raf = requestAnimationFrame(cuadro); pos = A.tanque(g, 0, 0, 1410, 600, global.performance.now() / 1000, peces(), api.dibPesca, { sel, tam: 108 }); }; cuadro();
    }
    const mete = (id, calla) => { if (!(api.pescados[id] > 0)) return false; if (total() >= TOPE_PECERA) { if (!calla) api.avisar("Ya no cabe nada más en tu pecera."); return false; } api.pescados[id]--; est.pecera[id] = (est.pecera[id] || 0) + 1; return true; };
    dlgP.addEventListener("click", ev => {
      const cv = ev.target.closest(".ca-agua"), b = ev.target.closest("button"); if (cv) { const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) * 1410 / r.width, y = (ev.clientY - r.top) * 600 / r.height; let m = null, md = 1e9; pos.forEach(p => { const d = Math.hypot(p.x - x, p.y - y); if (d < p.r && d < md) { md = d; m = p.i; } }); sel = m; ficha(); if (m != null) api.son("mueve"); return; }
      if (!b) return; const arr = dlgP.scrollTop, otra = () => { listaP = null; api.guardaPesca(); guarda(); abrirPecera(); dlgP.scrollTop = arr; };
      if (b.dataset.ca === "cierra") dlgP.close(); else if (b.dataset.caMete) { if (mete(b.dataset.caMete)) { api.son("ok"); otra(); } } else if (b.dataset.ca === "uno") { let n = 0; api.pescaTodos().forEach(p => { if (!p.dinero && !est.pecera[p.id] && mete(p.id, true)) n++; }); if (n) { api.son("ok"); otra(); } else api.avisar("Ya tienes uno de cada cosa que traes."); }
      else if (b.dataset.caSaca) { const id = b.dataset.caSaca; est.pecera[id]--; if (est.pecera[id] <= 0) delete est.pecera[id]; api.pescados[id] = (api.pescados[id] || 0) + 1; api.son("cierra"); otra(); }
    });

    function quita(id) { est.puestos.filter(q => q.id === id).forEach(q => { levanta(q); est.puestos.splice(est.puestos.indexOf(q), 1); }); delete est.tiene[id]; guarda(); }
    const da = id => { est.tiene[id] = (est.tiene[id] || 0) + 1; guarda(); };
    return { paso, piso, dibuja, compu, decorar, abrirPecera, da, quita, tiene: id => est.tiene[id] || 0, def, mini, activo: () => !!D, termina, cabe, est, D: () => D, accion, resumen: () => ({ peces: total(), especies: colec(), trofeos: est.puestos.filter(q => q.id.startsWith("t-")).length, muebles: est.puestos.filter(q => q.id !== "pecera" && !q.id.startsWith("t-")).length, raro: Object.keys(est.pecera).map(api.pesca).filter(p => p && /legendario|mitico/.test(p.r))[0] || null, ultimo: est.puestos.filter(q => q.id !== "pecera").slice(-1)[0] || null }) };
  }
  global.Casa = { MUEBLES, TROFEOS, crear };
})(typeof window !== "undefined" ? window : globalThis);
