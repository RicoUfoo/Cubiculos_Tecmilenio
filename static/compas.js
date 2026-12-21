/* 🤝 EL GRUPITO: Brandon, JP, Richie y tú. Cuatro misiones para salir juntos y luego salidas cuando quieran (una por día).
     Te siguen caminando, platican entre ellos y en cada lugar pasa algo. Va después de tiendas.js y ANTES de mapa.js.
     ►► MISIONES: lo que sale en la lista de misiones. CHARLA: lo que van diciendo según dónde anden. PEDIDOS: el cambio de look. METAS: los puntos que hace cada quien en las maquinitas. */
(function (global) {
  "use strict";
  const CLAVE = "espacio.compas.v1", B = "npc-brandon", R = "npc-richie", J = "npc-jp-barbero", TODOS = [B, R, J], TAU = Math.PI * 2, PASO_RASTRO = 0.22;
  const { letra, papel, red, caja, bola, linea, grad } = global.Mini, LIN = "#16120f", LIMA = "#E2FF3B";
  const M = (titulo, npc, descripcion, ...obj) => ({ titulo, npc, secreta: true, amistad: true, secuencial: true, requisitos: ["__amistad"], descripcion, objetivos: obj.map(([texto, id]) => ({ tipo: "hablar", npc: id, texto })), recompensa: { texto: "Una salida con tus compas" }, dialogos: { enCurso: ["¿Qué pasó? ¿Vamos o no vamos?"] } });
  const MISIONES = {
    "com-1": M("EL CAMBIO DE LOOK", B, "Brandon quiere dejar de ser «el Güero Mítico». Acompáñalo a comprar ropa.", ["Ve con Brandon a SUBURRIA (Patas Zone, planta baja)", "com-1-a"]),
    "com-2": M("RETA EN LAS MAQUINITAS", R, "Richie dice que es bueno en todos los juegos. Alguien tiene que averiguarlo.", ["Ve con Richie a MAQUINITAS (Patas Zone, nivel 2)", "com-2-a"]),
    "com-3": M("FUNCIÓN DE LAS SIETE", J, "JP invita el cine. Los cuatro juntos por primera vez.", ["Ve al CINÉPOLVO con los tres, de 6 de la tarde a 9:30 de la noche (Patas Zone, nivel 2)", "com-3-a"]),
    "com-4": M("NOCHE DE COMPAS", R, "Todos a tu casa. Hay pizza. Bueno, va a haber.", ["Llega a tu casa con los tres", "com-4-a"]),
  };
  const CHARLA = {
    libre: [[R, "Oigan, ¿y si hacemos esto todos los días?"], [B, "Caminen normal. Nos están viendo."], [J, "Hermano, ese fade que trae ese vato es un crimen."], [B, "¿Quién trae hambre? Yo traigo hambre."], [R, "En el server esto está a dos bloques."], [J, "Yo conozco un atajo. No, no lo conozco."], [B, "Si preguntan, ustedes no me conocen."], [R, "Alguien dígame que cerré la compu."]],
    plaza: [[J, "Esa de allá es mi chamba. Saluden."], [R, "¡Está enorme! ¿Dónde se respawnea uno?"], [B, "Aquí nadie me conoce. Qué paz."], [J, "Los patos y yo no nos hablamos."], [R, "¿Nos tomamos una foto en las letras?"]],
    calle: [[B, "¡Verde, verde! ¡El monito está en verde!"], [R, "Yo corro y ustedes me cubren."], [J, "El que se quede, paga."]],
    escuela: [[R, "¿Y si nos ve un maestro?"], [B, "Bajen la voz. El Buscador anda por aquí."], [J, "Esta escuela tiene una vibra, hermano. Una vibra."]],
    casa: [[R, "¡Tu casa está bien chida!"], [B, "¿Dónde está el baño? Es una emergencia."], [J, "Aquí le hace falta un corte a esa alfombra."]],
  };
  const PEDIDOS = [
    { t: "«Quiero verme serio. Pero no de funeral.»", o: [[{ prenda: "cuadros" }, 3, "Parezco alguien que sabe de impuestos. Me gusta."], [{ prenda: "traje", gorro: "copa" }, 1, "Te dije que NO de funeral."], [{ prenda: "hawaiana" }, 0, "¿Serio? Parezco el tío que pone la hielera."]] },
    { t: "«Algo para que los del culto ya no me reconozcan.»", o: [[{ prenda: "esqueleto", gorro: "gato" }, 1, "Creo que esto les va a gustar MÁS."], [{ prenda: "chamarra", gorro: "casco" }, 3, "No me reconozco ni yo. Perfecto."], [{ prenda: "jersey", gorro: "corona" }, 0, "Les estás poniendo una corona. ¡UNA CORONA!"]] },
    { t: "«Y ahora uno que diga: este vato es buena persona.»", o: [[{ prenda: "rosa" }, 2, "¿Buena persona o galán de telenovela?"], [{ prenda: "capa" }, 1, "Dice «superhéroe que cobra»."], [{ prenda: "overol", gorro: "pescador" }, 3, "Este vato te ayuda a mudarte. Sí."]] },
    { t: "«Sorpréndeme. Confío en ti. No la riegues.»", o: [[{ prenda: "rayas", gorro: "boina" }, 2, "Me dieron ganas de opinar de una película."], [{ prenda: "grupito" }, 3, "…Está bien feo. Me encanta."], [{ prenda: "sudadera", gorro: "charro" }, 1, "¿Las dos cosas al mismo tiempo? ¿Por qué?"]] },
  ];
  const METAS = { paquetes: [700, 900, 500], vibora: [120, 160, 200], pegale: [320, 200, 260], axel: [1400, 1000, 2600] };
  const PELI = {
    primogenito: { de: R, l: [[2.2, 2, "¿Ya entendieron? Yo no."], [6, 1, "Shhh. Esto es lore."], [10.5, 0, "Ese reloj me da ansiedad."], [15, 2, "Hermano, estoy llorando y no sé por qué."], [19, 1, "¡¿YA SE ACABÓ?!"]], fin: ["Richie: «Tengo una teoría. Son cuarenta teorías.»", "JP: «Yo pensé que era de terror. Era de tristeza.»"] },
    gorda: { de: B, l: [[2, 0, "¡ESO! ¡Ya explotó algo!"], [5.4, 1, "Se ve la cuerda. Ahí. Se ve la cuerda."], [9, 2, "Esa torta actúa mejor que el actor."], [12.8, 0, "¿Ese es Hormiga?"], [16, 1, "Voy a escribir una reseña de ocho páginas."]], fin: ["Brandon: «La mejor película que he visto. Solo he visto tres.»", "Richie: «El dragón decía “aquí va un dragón”.» Brandon: «Y QUÉ DRAGÓN.»"] },
    respeto: { de: J, l: [[2, 2, "Ese soy yo. Ahí. El de atrás. El codo."], [6, 2, "Esa línea la improvisé."], [10, 0, "¿Por qué yo salgo de villano?"], [14, 1, "Van cuatro minutos de puras tijeras."], [18, 2, "*Llora.* Con todo respeto."]], fin: ["JP: «¿Y? ¿Qué tal mi codo?»", "Brandon: «Nadie me avisó que salía en una película.»"] },
  };
  const ORDEN_PELI = [B, R, J];

  const CSS = `.co-dlg { width:min(1080px,96vw); max-width:96vw; max-height:95vh; } .co-dlg .ee-dlg-caja { padding:16px 22px 22px; } .co-dlg .co-pide { margin:10px 0 14px; padding:10px 18px; background:#fff; color:var(--p3-tinta); font:800 24px/1.15 var(--p3-flaca); clip-path:polygon(0 0,100% 0,calc(100% - 14px) 100%,0 100%); }
  .co-ops { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; } .co-ops button { border:0; padding:0 0 12px; background:linear-gradient(170deg,#7c1d6f,#1b0620); border-bottom:7px solid #f0abfc; color:#fff; font:800 20px/1.1 var(--p3-flaca); cursor:pointer; transition:transform .12s; } .co-ops button:hover,.co-ops button:focus-visible { transform:rotate(-1.5deg) scale(1.03); border-color:var(--p3-lima); outline:none; } .co-ops canvas { display:block; width:100%; aspect-ratio:.8; } .co-ops button[disabled] { opacity:.32; } .co-ops button.co-si { border-color:var(--p3-lima); box-shadow:0 0 0 5px var(--p3-lima); opacity:1; }
  .co-corazones { display:flex; gap:6px; font:400 30px/1 var(--p3-gorda); color:#ff3b5f; } .co-corazones i { font-style:normal; opacity:.25; } .co-corazones i.si { opacity:1; }
  .co-foto { width:min(900px,94vw); max-width:94vw; } .co-foto canvas { display:block; width:100%; border:12px solid #fff; border-bottom-width:56px; box-shadow:0 14px 40px rgba(0,0,0,.6); transform:rotate(-1.6deg); } @media (max-width:640px) { .co-ops { gap:8px; } .co-ops button { font-size:15px; } }`;

  function crear(api) {
    const est = Object.assign({ paso: 0, va: null, look: null, jp: 0, dia: 0, n: 0, retas: [0, 0] }, api.leer(CLAVE, null) || {}), guarda = () => api.escribir(CLAVE, est), { jug, esc, cual } = api, T = () => api.tiendas();
    const st = document.createElement("style"); st.textContent = CSS; api.raiz.appendChild(st); const npc = k => api.npc(k), ap = k => { const n = npc(k); return n ? n.apariencia : null; }, nom = k => ({ [B]: "Brandon", [R]: "Richie", [J]: "JP" })[k] || k, de = k => (k === "npc-jp" ? J : k);
    const dlg = document.createElement("dialog"), dlgF = document.createElement("dialog"); [dlg, dlgF].forEach((d, i) => { d.className = "ee-dlg " + (i ? "co-foto" : "co-dlg"); d.setAttribute("aria-label", i ? "La foto del grupito" : "El cambio de look"); api.ponDlg(d); d.addEventListener("close", () => { if (!d.open) api.alCerrar(); }); });
    const viste = () => { const a = ap(B); if (!a) return; delete a.prenda; delete a.gorro; if (est.look) Object.assign(a, est.look); }; viste();
    const di = (k, paginas, botones = []) => api.dialogo({ nombre: nom(k), apariencia: ap(k), paginas, botones: botones.map(([texto, id]) => (id ? { texto, accion: "com", id } : { texto, accion: "cerrarDlg" })) }), luego = (f, ms = 70) => setTimeout(f, ms);
    const activa = i => api.mision.activa("com-" + i), con = () => (est.va ? est.va.con : []), esta = k => con().includes(de(k)), acaba = (oid, id) => { api.mision.hablo(oid); api.mision.completar(id); };
    const listo = i => (i === 1 ? T().abierta("ropa") : i === 2 ? T().abierta("maquinas") : i === 3 ? T().abierta("cine") : true), jefeDe = { 1: B, 2: R, 3: J, 4: R };
    const ocupado = l => l.find(k => k !== J && api.mision.esperan(k));

    /* ---------- cuando les hablas ---------- */
    function platica(o) {
      const k = de(o.npcId); if (!TODOS.includes(k) || est.va) return null; const i = est.paso + 1, b = [];
      if (i <= 4 && jefeDe[i] === k && listo(i)) b.push({ texto: activa(i) ? "★ Ahora sí, vámonos" : i === 1 ? "★ ¿Qué traes?" : "★ ¿Qué plan?", accion: "com", id: "ofrece|" + i });
      else if (est.paso >= 1 && (k !== J || est.paso >= 2 || est.jp)) b.push({ texto: "¿Salimos?", accion: "com", id: "salir|" + k }); else if (i === 1 && k === B) b.push({ texto: "¿Qué cuentas?", accion: "com", id: "antes" });
      if (!b.length) return null; const l = o.botones || []; return { ...o, botones: [...b, ...(l.length ? l : [{ texto: "Adiós", accion: "cerrarDlg" }])] };
    }
    const OFRECE = {
      1: [["*Brandon está de perfil, como siempre.*", "Oye, {yo}. Te voy a pedir algo raro.", "Llevo la misma sudadera desde primero. Ya hasta la reconocen. Hay unos vatos que LA SIGUEN.", "Ya abrió SUBURRIA en Patas Zone. Acompáñame. Tú sí tienes ojo. Bueno, tienes dos."], "Va, vamos", "Vamos a SUBURRIA"],
      2: [["¡{yo}! ¡Ya abrieron las maquinitas!", "Brandon dice que nos gana a los dos. Le dije que eso se arregla jugando.", "Vamos. El que pierda paga las aguas."], "¡Vamos!", "Vamos a las maquinitas"],
      3: [["Hermano. Hermanito. {yo}.", "Ya abrió el cine. Salgo en una. Bueno, sale mi codo.", "Yo invito. A los cuatro. Es la primera vez que invito algo, así que aprovechen."], "¡Vamos todos!", "Vamos al cine"],
      4: [["Estaba pensando… ya tenemos grupo, ¿no?", "Ya fuimos por ropa, a las maquinitas y al cine. Nos falta lo más importante: no hacer nada, juntos.", "¿En tu casa? Yo llevo el control. Brandon lleva la pizza. JP lleva… a JP."], "A mi casa", "Noche de compas"] };
    const yo = () => (/^tú$/i.test(api.yo().nombre || "Tú") ? "compa" : api.yo().nombre), pon = l => l.map(q => q.replace(/\{yo\}/g, yo()));
    function ofrece(i) { const [p, si] = OFRECE[i], k = jefeDe[i]; if (activa(i)) return arranca(i); di(k, pon(p), [[si, "acepta|" + i], ["Ahorita no"]]); }
    function arranca(i) {
      const l = i === 1 ? [B] : i === 2 ? [R, B] : TODOS, oc = ocupado(l); if (oc) return di(jefeDe[i], [`Espérame: ${nom(oc)} todavía tiene algo pendiente contigo. Primero termina eso.`]); if (i === 3 && !hayCine()) return di(J, ["La función empieza a las seis, hermano. Regresa en la tarde.", "*Mira un reloj que no trae.*"]);
      est.va = { m: i, con: l, lugar: { 1: "ropa", 2: "maquinas", 3: "cine", 4: "casa" }[i] }; guarda(); ponAtras(); di(jefeDe[i], i === 1 ? ["Va. Yo te sigo. Si ves a alguien con incienso, corre."] : i === 2 ? ["¡Brandon! ¡Vente!", "Brandon: «Ya voy. No griten mi nombre.»"] : i === 3 ? ["¡RICHIE! ¡BRANDON! ¡Yo pago!", "Richie: «¿Quién dijo eso? ¿JP?» Brandon: «Corran, antes de que se arrepienta.»"] : ["¡Todos a casa de {yo}!", "JP: «¿Hay sillas?» Brandon: «¿Hay catsup?»"].map(q => pon([q])[0]));
    }
    const hayCine = () => { const h = api.hora(); return h >= 18 && h < 21.5; };
    function salir(k) {
      if (est.dia === api.dia()) return di(k, [cual(["Hoy ya salimos. Mi cartera necesita descansar.", "Mañana. Hoy ya me duelen los pies.", "Ya mañana, ¿no? Hoy ya fue un día."])]); const t = T(), l = [["ropa", "Por ropa"], ["maquinas", "A las maquinitas"], ["cine", "Al cine"]].filter(([q]) => t.abierta(q)); if (est.paso >= 4) l.push(["casa", "A mi casa"]);
      di(k, [cual(["¿A dónde?", "Tú di y ahí caemos.", "¡Va! ¿Qué hacemos?"])], [...l.map(([q, n]) => [n, "ir|" + q]), ["Luego"]]);
    }
    function ir(lugar) { const l = est.paso >= 2 ? (est.jp || api.jpEsta() ? TODOS : [B, R]) : [B], oc = ocupado(l); if (oc) return di(l[0], [`${nom(oc)} tiene algo pendiente contigo. Termínalo y salimos.`]); est.va = { m: 0, con: l, lugar }; guarda(); ponAtras(); di(l[0], [cual(["¡Va! Te seguimos.", "Sale. Tú guía.", "Vamos. Caminen como si supiéramos a dónde."])]); }
    function termina(dice) { if (!est.va) return; const l = con(); est.va = null; guarda(); cuerpos = []; if (dice) api.avisar(dice.replace("{q}", l.map(nom).join(", ").replace(/, ([^,]*)$/, " y $1"))); }

    /* ---------- te siguen ---------- */
    let cuerpos = [], rastro = [], bur = null, sigB = 0, escondidos = false, tCasa = 0, revH = 0;
    function ponAtras() { rastro = []; for (let i = 0; i < 40; i++) rastro.push([jug.x, jug.y]); cuerpos = con().map((k, i) => ({ k, x: jug.x, y: jug.y, dir: "down", mov: false, paso: i * 2 })); sigB = global.performance.now() + 5000; }
    if (est.va) ponAtras();
    function paso(dyn) {
      if (!est.va) return; const t = global.performance.now(), dt = Math.min(0.05, (t - (paso.a || t)) / 1000); paso.a = t; const u = rastro[0], d = Math.hypot(jug.x - u[0], jug.y - u[1]); if (d > 4) ponAtras(); else if (d > PASO_RASTRO) { rastro.unshift([jug.x, jug.y]); if (rastro.length > 40) rastro.pop(); }
      const pel = api.peligro(); if (pel) { if (!escondidos) { escondidos = true; api.avisar("Tus compas se escondieron."); } bur = null; return; } if (escondidos) { escondidos = false; ponAtras(); bur = { k: cual(con()), t: cual(["¿Ya se acabó?", "Estábamos… cubriendo la retaguardia.", "Te echamos porras. Bajito."]), a: t }; sigB = t + 16000; }
      cuerpos.forEach((q, i) => { const m = rastro[Math.min(rastro.length - 1, (i + 1) * 6)], dx = m[0] - q.x, dy = m[1] - q.y, l = Math.hypot(dx, dy); q.mov = l > 0.08; if (q.mov) { const v = Math.min(l, Math.max(2.5, l * 6) * dt); q.x += dx / l * v; q.y += dy / l * v; q.paso += v * 4.4; q.dir = Math.abs(dx) > Math.abs(dy) * 1.1 ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up"; } else if (!jug.mov && Math.abs(jug.x - q.x) > 0.5) q.dir = jug.x > q.x ? "right" : "left"; });
      if (!api.ocupado() && t > sigB) { const z = api.zona(), l = [...CHARLA.libre, ...(CHARLA[z] || []), ...(CHARLA[z] || [])].filter(([k]) => esta(k)), [k, tx] = cual(l); bur = { k, t: tx, a: t }; sigB = t + 15000 + Math.random() * 13000; } if (bur && t - bur.a > 4200) bur = null;
      if (t > revH) { revH = t + 1500; const h = api.hora(); if (h >= 23 || h < 6) { if (est.va.lugar !== "casa" || h >= 2 && h < 6) termina("Ya es tardísimo: {q} se fueron a su casa."); } if (est.va && est.va.lugar === "casa" && api.enCasa() && !api.ocupado()) { if (++tCasa >= 2) { tCasa = 0; enCasa(); } } else tCasa = 0; }
      cuerpos.forEach((q, i) => dyn.push({ k: q.y, h: jug.y > q.y ? 99.4 - i * 0.01 : 102.1 + i * 0.01, fn: () => { const c = api.c(), [x, y] = api.P(q.x, q.y), a = ap(q.k); if (!a) return; api.avatar(c, a, { x, y, dir: q.dir, mov: q.mov, paso: q.paso }); c.font = "600 11px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; const n = nom(q.k), w = c.measureText(n).width + 12; c.fillStyle = "rgba(124,29,111,.88)"; c.beginPath(); c.roundRect(x - w / 2, y - 66, w, 16, 8); c.fill(); c.fillStyle = "#fff"; c.fillText(n, x, y - 57.5); } }));
      if (bur) dyn.push({ k: 1e8, h: 210, fn: () => { const q = cuerpos.find(z => z.k === bur?.k); if (!q) return; const c = api.c(), [x, y] = api.P(q.x, q.y), e = (t - bur.a) / 1000, k = Math.min(1, e / 0.14); c.save(); c.translate(x, y - 74); c.scale(k, k); c.globalAlpha = e > 3.8 ? Math.max(0, (4.2 - e) / 0.4) : 1; c.font = '800 13px BarlowP3,"Arial Narrow",sans-serif'; const w = c.measureText(bur.t).width + 22; c.fillStyle = "#00120B"; c.beginPath(); c.moveTo(-w / 2, -24); c.lineTo(w / 2, -26); c.lineTo(w / 2 - 5, 0); c.lineTo(5, 0); c.lineTo(0, 9); c.lineTo(-4, 0); c.lineTo(-w / 2 + 4, 0); c.closePath(); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 1.6; c.stroke(); c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(bur.t, 0, -12); c.restore(); } });
    }

    /* ---------- al llegar a una tienda con ellos ---------- */ // (la llama tiendas.js: regresa true si ya se encargó)
    function antes(k) {
      if (!est.va) return false; if (est.va.lugar !== k) { bur = { k: con()[0], t: "¿Aquí era? Yo digo que no era aquí.", a: global.performance.now() }; return false; }
      if (k === "ropa") ropa(); else if (k === "maquinas") maquinas(); else if (k === "cine") cine(); return true;
    }
    function hecho(i) { est.paso = Math.max(est.paso, i); est.dia = api.dia(); est.n++; guarda(); }
    function otraHecha(p, k = con()[0]) { est.dia = api.dia(); est.n++; const l = con(); est.va = { ...est.va, lugar: "nada" }; guarda(); di(k, p, [["Cada quien para su casa", "adios"], ["Sigan conmigo un rato"]]); return l; }

    /* 👕 el cambio de look */
    let L = null;
    function ropa() { const quien = est.va.m === 1 || !esta(R) ? B : cual([B, R]); L = { quien, i: 0, pts: 0, l: est.va.m === 1 ? PEDIDOS : [cual(PEDIDOS), cual(PEDIDOS)], g: [] }; pide(); }
    function pide() {
      const q = L.l[L.i], o = q.o.map((v, i) => ({ v, i })); if (!L.ord) L.ord = o.sort(() => Math.random() - 0.5).map(z => z.i); dlg.innerHTML = `<div class="ee-dlg-caja"><div class="ee-dlg-cab"><h2>EL PROBADOR</h2><span class="co-corazones" aria-label="Le ha gustado">${L.l.map((_, i) => `<i class="${i < L.i && L.g[i][1] >= 2 ? "si" : ""}">♥</i>`).join("")}</span></div><p class="co-pide"><b>${nom(L.quien)}:</b> <span data-co-t>${esc(q.t)}</span></p><div class="co-ops">${L.ord.map(i => `<button type="button" data-co="${i}"><canvas width="440" height="550"></canvas>${esc(Object.entries(q.o[i][0]).map(([c, id]) => (c === "prenda" ? global.Ropa.PRENDAS : global.Ropa.GORROS)[id].n).join(" + "))}</button>`).join("")}</div></div>`;
      const pinta = () => { if (!dlg.open || !dlg.isConnected) return; global.requestAnimationFrame(pinta); const t = global.performance.now() / 1000; dlg.querySelectorAll("[data-co]").forEach((b, n) => { const g = b.querySelector("canvas").getContext("2d"); caja(g, 0, 0, 440, 550, grad(g, 0, 550, "#fdf4ff", "#f0abfc", "#a21caf")); for (let k = 0; k < 8; k++) if (k % 2) caja(g, k * 55, 0, 55, 460, "rgba(88,16,80,.16)"); caja(g, 0, 460, 440, 90, "#f5f3ff"); bola(g, 220, 492, 150, "#e9d5ff", 24); const a = { ...ap(L.quien), prenda: undefined, gorro: undefined, accesorio: "ninguno", ...q.o[+b.dataset.co][0] }; api.avatar(g, a, { x: 220, y: 500, esc: 8.4, dir: ["down", "left", "down", "right"][Math.floor(t * 0.7 + n) % 4], mov: true, paso: t * 4 }); }); }; const habia = dlg.open; if (!habia) api.abrir(dlg); pinta(); const b = dlg.querySelector("[data-co]"); if (b) b.focus();
    }
    dlg.addEventListener("cancel", ev => ev.preventDefault());
    dlg.addEventListener("click", ev => {
      const b = ev.target.closest("[data-co]"); if (!b || L.ya) return; const v = L.l[L.i].o[+b.dataset.co]; L.ya = true; L.g.push(v); L.pts += v[1]; b.classList.add("co-si"); dlg.querySelectorAll("[data-co]").forEach(q => { q.disabled = true; }); dlg.querySelector("[data-co-t]").textContent = `«${v[2]}»`; api.son(v[1] >= 2 ? "sube" : v[1] ? "ok" : "no");
      setTimeout(() => { L.i++; L.ya = false; L.ord = null; if (L.i < L.l.length) return pide(); dlg.close(); finRopa(); }, 2100);
    });
    function finRopa() {
      const mejor = L.g.slice().sort((a, b) => b[1] - a[1])[0], max = L.l.length * 3, bien = L.pts >= max * 0.6; if (L.quien === B) { est.look = { ...mejor[0] }; viste(); guarda(); }
      if (est.va.m === 1) {
        const t = T(), g = !t.tengo("gorrareves") ? "gorrareves" : "rayas"; t.da(g); acaba("com-1-a", "com-1"); hecho(1); const vuelve = !api.jpEsta(); est.jp = 1; est.va = { ...est.va, lugar: "nada" }; guarda();
        luego(() => di(B, [bien ? "*Brandon se ve en el espejo. Casi, casi de frente.*" : "*Brandon se ve en el espejo un buen rato.*", bien ? "Güey. Me veo… bien. ¿Siempre me pude ver así?" : "Está rarísimo. O sea, me lo llevo. Pero está rarísimo.", "Toma, esto es para ti. No preguntes cuánto costó. Estaba en la canasta de la entrada.", [`Te regaló: ${(global.Ropa.GORROS[g] || global.Ropa.PRENDAS[g]).n}. Póntelo en SUBURRIA cuando quieras.`], ...(vuelve ? ["*Alguien carraspea atrás de los percheros.*", "JP: «Ese pantalón no te queda, hermano. Con todo respeto.»", "¡¿JP?! ¿No que ya no estabas?", "JP: «Me fui a pensar. Ya pensé. Ya volví a abrir la barbería. No hagan preguntas.»"] : ["JP: «Yo lo vi todo desde la barbería. Le pongo un ocho.»"]), "Oye… hay que salir más. Dile a Richie. El vato no sale ni a cargar el celular."], [["Cada quien para su casa", "adios"], ["Sigue conmigo un rato"]]));
      } else luego(() => otraHecha([bien ? "Me lo llevo puesto. Que se note que tengo estilista." : "Me lo llevo. Va a ser mi ropa de domingo.", `${nom(L.quien === B ? (esta(R) ? R : B) : B)}: «${bien ? "Te ves como el que sí hizo la tarea." : "Pareces el que perdió una apuesta."}»`], L.quien));
    }

    /* 🕹️ la reta */
    let Rt = null;
    function maquinas() { const m2 = est.va.m === 2; Rt = { m2, g: 0, n: 0, contra: m2 ? [R, B] : [cual(con())] }; di(m2 ? R : Rt.contra[0], m2 ? ["¡Huele a fichas y a calcetín! ¡Es perfecto!", "Primero contra mí. Luego contra Brandon. Tú escoges el juego.", "El que pierda más paga las aguas."] : ["Una reta. Tú y yo. ¿A qué le pegas?"], juegos()); }
    const juegos = () => ["paquetes", "vibora", "pegale", "axel"].map(id => [global.Mini.JUEGOS[id].n, "juega|" + id]);
    function juega(id) {
      const k = Rt.contra[Rt.n], i = TODOS.indexOf(k), meta = Math.round(METAS[id][i] * (0.85 + Math.random() * 0.3) / 10) * 10; api.cierraDlg();
      api.mini().juega(id, { rival: { n: nom(k), ap: ap(k), meta }, unaVez: true, alTerminar: p => { const gano = p != null && p >= meta; est.retas[gano ? 0 : 1]++; if (gano) Rt.g++; Rt.n++; guarda(); luego(() => trasReta(k, gano, p, meta)); } });
    }
    function trasReta(k, gano, p, meta) {
      const r = p == null ? "¿Te rajaste? Cuenta como mía." : gano ? cual(["¡NOOO! ¡Se trabó el botón! ¡Lo juro!", "Te dejé ganar. Pregúntale a quien sea.", "Otra. No. Ya no. Me ganaste."]) : cual(["¡ESO! ¡Anótenlo!", "Años de práctica. Cero amigos. Hasta ahora.", "Se llama talento. No lo vendo."]), m = [p == null ? `${nom(k)}: ${meta}. Tú: te saliste.` : `${nom(k)}: ${meta}. Tú: ${p}.`];
      if (Rt.n < Rt.contra.length) return di(k, [r, m, `${nom(Rt.contra[Rt.n])}: «Quítate. Ahora yo. Escoge.»`], juegos());
      if (Rt.m2) { acaba("com-2-a", "com-2"); hecho(2); T().da("grupito"); est.va = { ...est.va, lugar: "nada" }; guarda(); if (Rt.g) api.gana(Rt.g * 30); else api.paga(Math.min(30, api.saldo()));
        return di(R, [m, Rt.g === 2 ? "Nos ganaste a los dos. A LOS DOS. Está bien. Las aguas van por mi cuenta." : Rt.g ? "Una y una. Empate técnico. Brandon paga, por caminar raro." : "Perdiste las dos, {yo}. Paga las aguas. Es la ley.".replace("{yo}", yo()), "Oigan… les hice algo. No se rían.", "*Saca tres playeras con cuatro caritas. Están horribles. Son perfectas.*", "Brandon: «¿Ese soy yo? ¿Por qué no tengo cara?» Richie: «Es que nunca volteas.»", [`Te llevas la playera del grupito. ${Rt.g ? `(+$${Rt.g * 30})` : "(−$30 de las aguas)"}`], "La otra es para JP. Dice que no llora, pero ya lo vi con la de La Gorda."], [["Cada quien para su casa", "adios"], ["Sigan conmigo un rato"]]); }
      if (gano) api.gana(20); else api.paga(Math.min(20, api.saldo())); otraHecha([r, m, [gano ? "(Te pagó la reta: +$20)" : "(Pagaste la reta: −$20)"]], k);
    }

    /* 🎬 el cine */
    function cine() {
      if (est.va.m === 3 && !hayCine()) return di(J, ["La función es en la tarde, hermano. De seis a nueve y media.", "Mientras, camínenle."]); const m3 = est.va.m === 3, n = con().length + 1;
      di(m3 ? J : con()[0], m3 ? ["Cuatro boletos, por favor. Yo pago. *Cuenta monedas.* …Yo pago casi todo.", "Brandon: «La Gorda 2. Dicen que explota todo.»", "Richie: «El Primogénito. Tiene LORE.»", "Con Todo Respeto. Salgo yo. No quiero presionar, pero salgo yo.", `${yo()}, tú decides. Sin presión. SALGO YO.`] : [`Son $${global.Tiendas.BOLETO} del tuyo. Nosotros ponemos las palomitas.`], [...global.Tiendas.PELIS.map(p => [p.t, "peli|" + p.id]), ...(m3 ? [] : [["Mejor no"]])]);
    }
    function peli(id) {
      const m3 = est.va.m === 3, q = PELI[id], l = con(), dicen = q.l.filter(([, i]) => l.includes(ORDEN_PELI[i])).map(([s, i, t]) => [s, l.indexOf(ORDEN_PELI[i]) + 1, t]), o = { con: l.map(ap), dicen, alTerminar: () => luego(() => finCine(id)) }; api.cierraDlg(); if (m3) T().proyecta(id, o); else T().ve(id, o);
    }
    function finCine(id) {
      const q = PELI[id], fin = q.fin.filter(t => TODOS.every(k => esta(k) || !t.startsWith(nom(k)))); if (est.va.m !== 3) return otraHecha([...fin, cual(["Estuvo chida. O estuvo fea. Pero chida.", "¿Y si hacemos una nosotros?"])], con()[0]);
      acaba("com-3-a", "com-3"); hecho(3); est.va = { ...est.va, lugar: "nada" }; guarda(); di(J, [...fin, q.de === J ? "Escogiste la mía. *Se limpia un ojo.* Me entró palomita." : `Ya ni modo, ${nom(q.de)}. La próxima me toca a mí escoger. Salgo en tres.`, "Oigan. Yo no tenía con quién ir al cine. O sea, sí tenía. Clientes.", "Richie: «Pues ya tienes.» Brandon: «Sí, güey. Ya tienes.»", "…Con todo respeto, los quiero un chingo.", ["Ya son cuatro."]], [["Cada quien para su casa", "adios"], ["Sigan conmigo un rato"]]);
    }

    /* 🍕 en tu casa */
    function enCasa() {
      est.va.lugar = "nada"; const m4 = est.va.m === 4; guarda(); if (!m4) return di(con()[0], [cual(["¡Ya llegamos! ¿Qué hay de cenar?", "Tu sala huele a hogar. Y a pecera."]), "¿Una reta? Aquí no cobran."], [...juegos().map(([a, b]) => [a, b.replace("juega", "jcasa")]), ["Nada más estar", "nada"]]);
      di(R, ["¡NOCHE DE COMPAS! ¡Nadie se duerme antes de las dos!", "Brandon: «Traje la pizza. Le falta una rebanada. Ya venía así.»", "JP: «Traje mis tijeras. Por si se ofrece.»", "Primero: un juego. Perdedor recoge la mesa."], [...juegos().map(([a, b]) => [a, b.replace("juega", "jcasa")])]);
    }
    function jcasa(id) { api.cierraDlg(); const k = esta(J) ? J : con()[0], i = TODOS.indexOf(k), meta = Math.round(METAS[id][i] * 0.9 / 10) * 10; api.mini().juega(id, { rival: { n: nom(k), ap: ap(k), meta }, unaVez: true, alTerminar: p => luego(() => (est.va && est.va.m === 4 ? trasCasa(p != null && p >= meta) : otraHecha([p != null && p >= meta ? "¡Perdí en tu propia sala! Qué vergüenza." : "¡Te gané en tu casa! ¿Eso no es ilegal?", "Gracias por la cena. No hubo cena. Pero gracias."], k))) }); }
    function trasCasa(gano) {
      di(R, [gano ? "JP: «Recojo la mesa. Pero con estilo.»" : "JP: «¡GANÉ! ¡{yo} recoge la mesa!»".replace("{yo}", yo()), "*Se acaban la pizza. Alguien pone música bajito. Afuera ya no pasa ningún coche.*", "Brandon: «Oigan. Yo siempre andaba escondiéndome de la gente. Con ustedes se me olvida.»", "JP: «Yo una vez me enojé bien feo con alguien de aquí. Ya no me acuerdo por qué.»", "Yo antes comía solo. Ya les conté. Les cuento otra vez porque ya no.", "*Nadie dice nada un ratito. Está bien así.*", "¿Cómo se va a llamar el grupo? Ocupo ponerle algo al chat."], [["El Grupito", "nombre|El Grupito"], ["Los de la Banqueta", "nombre|Los de la Banqueta"], ["Sin Erick", "nombre|Sin Erick"]]);
    }
    function nombre(n) { est.nombre = n; guarda(); di(R, [n === "Sin Erick" ? "¡JAJAJA! Ya quedó. Erick va a pedir que lo metamos. NO." : `«${n}». Está perfecto. Ya lo guardé.`, "Ahora la foto. ¡Todos juntos! ¡Brandon, voltea!", "Brandon: «ESTOY volteando.»"], [["¡Foto!", "foto"]]); }
    function pintaFoto(g, W, H) {
      caja(g, 0, 0, W, H, grad(g, 0, H, "#3b2a5c", "#7c3f5e", "#c9794f")); for (let i = 0; i < 12; i++) caja(g, i * W / 12, 0, 2, H * 0.7, "rgba(0,0,0,.1)"); caja(g, 0, H * 0.72, W, H * 0.28, "#6b4226"); for (let i = 0; i < 9; i++) caja(g, 0, H * 0.72 + i * 22, W, 2, "rgba(0,0,0,.18)"); papel(g, W * 0.09, H * 0.1, 190, 120, "#0b1130"); for (let i = 0; i < 26; i++) bola(g, W * 0.09 + 12 + (i * 37) % 166, H * 0.1 + 10 + (i * 23) % 100, 1.6, "#fff"); bola(g, W * 0.09 + 140, H * 0.1 + 34, 15, "#fde68a");
      for (let i = 0; i < 18; i++) { const x = i * W / 17, y = 26 + Math.sin(i * 0.9) * 12; bola(g, x, y, 5, ["#fde047", "#fb7185", "#67e8f9", "#86efac"][i % 4]); g.globalAlpha = 0.18; bola(g, x, y, 20, "#fff3b0"); g.globalAlpha = 1; } letra(g, (est.nombre || "EL GRUPITO").toUpperCase(), W * 0.66, H * 0.2, 54, LIMA, { max: W * 0.55, giro: -0.05, borde: "#00120B", gr: 10, chueca: true });
      red(g, W * 0.06, H * 0.5, W * 0.88, H * 0.36, 34, "#7f1d1d"); linea(g, "#2b0a0a", 6); red(g, W * 0.09, H * 0.62, W * 0.82, H * 0.2, 24, "#b91c1c"); linea(g, "#2b0a0a", 5); const l = [[B, 0.2, "pistolas"], [null, 0.4, "arriba"], [J, 0.6, "arriba"], [R, 0.8, "arriba"]]; l.forEach(([k, x, br], i) => { const a = k ? ap(k) : api.yo(); if (a) api.avatar(g, a, { x: W * x, y: H * 0.95, esc: H / 92, dir: "down", brazos: br, brazosT: i * 0.7 }); });
      red(g, W * 0.36, H * 0.9, W * 0.28, H * 0.13, 10, "#d6b98a"); linea(g, LIN, 4); for (let i = 0; i < 5; i++) { g.save(); g.translate(W * 0.5, H * 0.955); g.rotate(i * 1.05 + 0.2); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 34, 0, 0.95); g.closePath(); g.fillStyle = "#f59e0b"; g.fill(); bola(g, 20, 10, 5, "#dc2626"); g.restore(); }
    }
    function foto() {
      api.cierraDlg(); api.son("foto"); const cv = document.createElement("canvas"); cv.width = 960; cv.height = 600; const g = cv.getContext("2d"); pintaFoto(g, 960, 600); const id = api.guardaFoto ? api.guardaFoto(cv, est.nombre || "El Grupito") : null; if (id) api.casa().da("p-" + id); dlgF.innerHTML = ""; dlgF.appendChild(cv); api.abrir(dlgF); let ya = false; const sigue = () => { if (ya) return; ya = true; dlgF.close(); acaba("com-4-a", "com-4"); hecho(4); luego(() => di(R, ["Salimos todos. Hasta Brandon. Casi.", ["Guardaste la foto: ponla en tu sala con la tecla B.", "Ya pueden salir los cuatro cuando quieras: pregúntale a cualquiera."], "Bueno. ¿Otra reta?"], [["Cada quien para su casa", "adios"], ["Quédense un rato"]])); }; dlgF.onclick = sigue; dlgF.oncancel = ev => { ev.preventDefault(); sigue(); }; setTimeout(sigue, 6000);
    }

    function accion(id) {
      const [q, a] = id.split("|");
      if (q === "ofrece") ofrece(+a); else if (q === "acepta") { api.mision.da("com-" + a); arranca(+a); } else if (q === "salir") salir(a); else if (q === "ir") ir(a); else if (q === "juega") juega(a); else if (q === "jcasa") jcasa(a); else if (q === "peli") peli(a); else if (q === "nombre") nombre(a); else if (q === "foto") foto();
      else if (q === "nada") otraHecha(["*Se quedan viendo la pecera. Nadie dice nada. Está bien chido.*"]); else if (q === "adios") { api.cierraDlg(); termina("{q} ya se fueron. ¡Estuvo chido!"); } else if (q === "antes") { const f = T().falta("ropa"); di(B, [`Ando esperando a que abran SUBURRIA. Dicen que ${f === 1 ? "mañana" : `en ${f} días`}.`, "¿Por qué? Por nada. Es que esta sudadera ya tiene fans."]); }
    }
    return { platica, accion, paso, antes, fuera: k => esta(k), jpVolvio: () => !!est.jp, est, guarda, con, termina, pintaFoto, cuerpos: () => cuerpos, hayCine, ir, pide, vio() {} };
  }
  global.Compas = { crear, MISIONES, TODOS };
})(typeof window !== "undefined" ? window : globalThis);
