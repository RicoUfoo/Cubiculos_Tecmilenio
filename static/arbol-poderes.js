/* 🌳 LO QUE HACEN LAS MATERIAS DEL KARDEX en el juego (las materias y la pantalla están en arbol.js; va ANTES que él).
     mapa.js llama: dano() en cada golpe tuyo · recibe() / esquive() / salva() cuando te pegan · dash(), bala(), kata()… al moverte o atacar ·
     paso() y dibuja() en cada cuadro · pantalla() para los cortes estilo Persona.
     ►► Todos los números que NO salen en el texto de la materia están en PODER. */
(function (global) {
  "use strict";
  const TAU = Math.PI * 2, fuente = (n, w = "400") => `${w} ${n}px ArchivoP3, "Arial Black", Impact, sans-serif`;
  const PODER = { lento: 0.34, lentoDura: 420, esquiveBuff: 3000, primerTiro: 1000, tacleada: 40, examen: { meta: 6000 /* ►► daño para llenar la X */, minimo: 90000 /* ►► y lo menos que tarda (ms), pegues lo que pegues */, dano: 560, hojas: 14, dura: 1900 }, porra: { dura: 6000, cd: 25000, moral: 60 }, dominio: { r: 6.2, dura: 7000, cura: 4 }, extraCd: 180000, soborno: 3000 /* lo que cuesta revivir con dinero: UNA vez por pelea */, sobornoFin: 12 /* s sin nadie enfrente para que cuente como otra pelea */, becario: [7, 1250], escudo: [30, 5], alcance: 15 };
  const azar = Math.random, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function crear(api, { tiene, suma, x }) {
    const { jug } = api, ya = api.ahora /* el reloj del JUEGO: se detiene en pausa */, S = { dash: 1, dashT: 0, racha: 0, seg: { en: null, n: 0 }, golpes: 0, katas: 0, comboK: 0, comboT: -1e9, esq: -1e9, contra: 0, lento: -1e9, salsa: -1e9, porra: -1e9, porraCd: 0, escudo: 0, debe: 0, debeT: -1e9, examen: 0, exaT: ya(), cast: null, dom: null, inercia: -1e9, cambio: 0, atq: -1e9, pelea: 0, prop: 0, prov: 0, provT: 0 /* segundos que ya le quitaste a ESTA torta (tope 10) */, ex: 0, sob: null, sobFin: 0, sobReto: false, ultCont: 0, tocados: new Set(), finDash: 0 };
    const cola = [], fuegos = [], textos = [], rayos = [], hojas = [], tajos = [], cora = [], part = [], cortes = []; let bec = [], tAnt = 0, hudPrev = "";
    const vivo = e => e && e.hp > 0 && !e.derrotado && !e.caido && !e.caeJefe && !e.muriendo && !e.esDios0 && e.x !== undefined && !(api.inmune && api.inmune(e));
    const cerca = (p, r = PODER.alcance, n = 1) => api.enemigos().filter(e => vivo(e) && dist(e, p) < r * (api.alcance || 1)).sort((a, b) => dist(a, p) - dist(b, p)).slice(0, n);
    const texto = (px, py, txt, col = "#fff", tam = 20) => { if (textos.length < 40) textos.push({ x: px + (azar() - 0.5) * 0.5, y: py, txt, col, tam, t0: ya(), g: (azar() - 0.5) * 0.24 }); };
    const chispa = (px, py, n, col, v = 3) => { for (let i = 0; i < n && part.length < 260; i++) { const a = azar() * TAU, q = v * (0.3 + azar()); part.push({ x: px, y: py, z: 0.6, vx: Math.cos(a) * q, vy: Math.sin(a) * q, t0: ya(), vida: 300 + azar() * 400, r: 1.5 + azar() * 3, col }); } };
    const corte = (a, b, col, seg = 900) => { cortes.length = 0; cortes.push({ a, b, col, t0: ya(), seg }); };
    const cura = n => { if (api.vida() > 0) api.ponVida(Math.min(api.vidaMax(), api.vida() + n)); };
    const marcado = e => (e.kMarca || 0) > ya(), enDom = e => S.dom && Math.hypot(e.x - S.dom.x, e.y - S.dom.y) < PODER.dominio.r + 0.6;
    const mundoM = e => (marcado(e) ? 1 + 0.15 * x() : 1) * (enDom(e) ? 1 + 0.25 * x() : 1);

    /* ---------- pegar ---------- */
    function herir(e, d, col = "#fff", tam = 17) {                // daño de un poder (no cuenta como golpe tuyo)
      if (!vivo(e)) return; d *= mundoM(e); cargaX(d * 0.4); texto(e.x, e.y - 1.2, Math.max(1, Math.round(d)), col, tam); if (api.quita) { api.quita(e, d); return; } /* (fuera del mapa cada jefe tiene sus reglas) */ e.hp -= d; if (e.hp <= 0) api.derrotar(e, ya());
    }
    function dano(e, d, tipo = "bala", dt = 0) {                   // cada golpe tuyo pasa por aquí y regresa cuánto pega de verdad
      const t = ya(), mio = tipo !== "verity", kata = tipo === "kata" || tipo === "onda", cont = tipo === "rayo"; let m = mundoM(e), crit = false;
      if (mio) {
        if (tiene("li3")) m *= 1 + Math.min(S.racha, tiene("li7") ? 35 : 20) / 100 * x(); if (tiene("li4") && api.moral() >= 80) m *= 1 + 0.1 * x(); if (t < S.porra) m *= 1 + 0.3 * x(); if (t < S.esq) m *= 1 + 0.3 * x(); if (t < S.salsa) m *= 1 + 0.4 * x();
        if (tiene("in7") && e.hp < e.hpMax * 0.3) m *= 1 + 0.15 * x(); if (tiene("ad8")) m *= 1 + Math.min(api.saldo() / 150, tiene("ad16") ? 22 : 12) / 100 * x(); if (tiene("ad14") && S.pelea) m *= 1 + Math.min(16, Math.floor((t - S.pelea) / 15000) * 2) / 100 * x();
        if (kata && tiene("am11") && t - S.comboT < 1600) m *= 1 + Math.min(24, S.comboK * 2) / 100 * x();
        if (!cont && S.contra > t) { m *= 1 + 1.5 * x(); S.contra = 0; texto(e.x, e.y - 1.9, "¡CONTRAGOLPE!", "#E2FF3B", 25); chispa(e.x, e.y, 16, "#E2FF3B", 5); api.temblor(6); }
        const pc = suma("crit"), mc = 2 + suma("critX"); if (pc) { if (cont) m *= 1 + pc * (mc - 1); else if (azar() < pc) { m *= mc; crit = true; } }
      }
      let f = d * m; if (tiene("ad15") && e.hp - f > 0 && e.hp - f < e.hpMax * 0.05 && !e.esReto) { f = e.hp; texto(e.x, e.y - 2, "¡AUDITADO!", "#19d3c5", 30); chispa(e.x, e.y, 22, "#19d3c5", 5); }
      if (crit) { texto(e.x, e.y - 1.6, Math.round(f) + "!", "#ffd24a", 30); chispa(e.x, e.y, 9, "#ffd24a", 4); }
      cont ? (t - S.ultCont > 160 && (S.ultCont = t, cola.push(() => pego(e, f, tipo, 160 / Math.max(1, dt * 1000))))) : cola.push(() => pego(e, f, tipo, 1)); return f;
    }
    function pego(e, f, tipo, mult) {                              // lo que pasa DESPUÉS de atinar
      const t = ya(), total = f * mult, kata = tipo === "kata" || tipo === "onda"; if (tipo === "verity") { junta(total); return; }
      S.racha++; S.golpes++; junta(total); if (S.seg.en === e) S.seg.n++; else S.seg = { en: e, n: 1 };
      if (tiene("li5") && S.debe > 0 && t - S.debeT < 3000) { const r = Math.min(S.debe, total * 0.35); S.debe -= r; cura(r); chispa(jug.x, jug.y, 3, "#ffc933", 2); }
      if (vivo(e)) {
        if (tiene("co4") && S.seg.n >= 5 && !marcado(e)) { e.kMarca = t + (tiene("co14") ? 12000 : 6000); S.seg.n = 0; texto(e.x, e.y - 2, "MAL DE OJO", "#c9a2ff", 22); }
        if (tiene("co2") && azar() < 0.2) e.kVen = { hasta: t + 4000, d: 8 * (tiene("co5") ? 2 : 1) * x(), sig: t + 500, col: "#8ee04a" };
        if (tiene("am6") && kata) e.kSan = { hasta: t + (tiene("am8") ? 6000 : 3000), d: 10 * x(), sig: (e.kSan && e.kSan.hasta > t ? e.kSan.sig : t + 500), col: "#ff4a6a" };
      }
      if (tiene("in5") && S.golpes % 12 === 0) { let de = e; cerca(e, 9, 3).forEach(o => { rayos.push({ a: [de.x, de.y - 0.8], b: [o.x, o.y - 0.8], t0: t, s: azar() * 99 }); herir(o, 45 * x(), "#8fd0ff", 21); de = o; }); if (de === e) rayos.push({ a: [e.x, e.y - 5], b: [e.x, e.y - 0.6], t0: t, s: 3 }); api.suena("tic"); }
      if (kata) {
        S.comboK = t - S.comboT < 1600 ? S.comboK + 1 : 1; S.comboT = t; if (tiene("am7")) cura(Math.min(6, total * 0.005 * x()));
        if (tiene("am15") && tipo === "kata" && ++S.katas % 10 === 0 && vivo(e)) { if (t > (S.letreroMil || 0)) { S.letreroMil = t + 45000; corte("MIL CORTES", "Filo Carmesí", "#ff3b5f", 800); } else texto(e.x, e.y - 2.4, "¡MIL CORTES!", "#ff6a86", 26);   /* el letrero grande sale cada 45 s: con la katana al máximo tapaba la pelea */
          tajos.push({ en: e, t0: t, n: 0, d: 140 * x() / 14 }); }
      }
    }
    function cargaX(n) { const E = PODER.examen, a = S.examen; S.examen = Math.max(a, Math.min(E.meta, a + n, E.meta * (ya() - S.exaT) / E.minimo)); if ((tiene("in15") || tiene("co15")) && a < E.meta && S.examen >= E.meta) { texto(jug.x, jug.y - 2.4, "¡X LISTO!", "#E2FF3B", 26); api.suena("ok"); } }
    function junta(n) {                                           // el daño que se va sumando: examen, torta, propina
      if (tiene("in15") || tiene("co15")) cargaX(n);
      if (tiene("nu6")) { S.prov += n; const s = Math.floor(S.prov / 200), v = Math.min(s, 10 - S.provT); if (s) S.prov -= s * 200; if (v > 0) { S.provT += v; api.recarga(v * 1000, ["torta"]); } }
      if (tiene("ad12")) { S.prop += n; if (S.prop >= 350) { S.prop = 0; const e = cerca(jug, 12)[0] || jug, a = azar() * TAU; cora.push({ x: e.x + (jug.x - e.x) * 0.45 + Math.cos(a), y: e.y + (jug.y - e.y) * 0.45 + Math.sin(a), t0: ya() }); } }
    }

    /* ---------- que te peguen ---------- */
    function esquive() {                                          // un ataque te atravesó en pleno dash
      const t = ya(); if (!tiene("ef6") || S.finDash === jug.dashHasta) return; S.finDash = jug.dashHasta; S.esq = t + PODER.esquiveBuff; if (!api.reto()) S.lento = t + PODER.lentoDura * (tiene("ef7") ? 1.5 : 1); if (tiene("ef8")) S.contra = t + 4000;
      texto(jug.x, jug.y - 2.2, "¡PERFECTO!", "#E2FF3B", 34); chispa(jug.x, jug.y, 26, "#67e8f9", 6); api.suena("mueve");
    }
    function recibe(n) {
      const t = ya(); S.racha = 0; S.comboK = 0; if (tiene("ad10")) { const e = cerca(jug, 9)[0]; if (e) cola.push(() => { rayos.push({ a: [jug.x, jug.y - 0.7], b: [e.x, e.y - 0.7], t0: t, s: 7, col: "25,211,197" }); herir(e, 30 * x(), "#19d3c5", 20); }); }
      if (S.escudo > 0) { const a = Math.min(S.escudo, n); S.escudo -= a; n -= a; texto(jug.x, jug.y - 2, `ESCUDO −${Math.round(a)}`, "#7de3a8", 19); chispa(jug.x, jug.y, 12, "#7de3a8", 4); }
      S.debe = n * (tiene("li6") ? 0.55 : 0.35); S.debeT = t; return n;
    }
    function salva() {                                            // te quedaste sin vida: ¿hay segunda vuelta?  regresa con cuánta vida sigues (0 = ni modo)
      const t = ya(); if (tiene("nu14") && t >= S.ex) { S.ex = t + PODER.extraCd; corte("EXTRAORDINARIO", "Segunda vuelta", "#35d07f", 1150); chispa(jug.x, jug.y, 50, "#35d07f", 7); return api.vidaMax() * 0.5; }
      if (tiene("ad17") && !S.sob && api.saldo() >= PODER.soborno) { S.sob = new Set(api.enemigos().filter(e => dist(e, jug) < 45)); S.sobFin = 0; S.sobReto = !!api.reto(); api.paga(PODER.soborno); corte("SOBORNO", `−$${PODER.soborno}. En esta pelea ya no hay otro`, "#19d3c5", 1150); chispa(jug.x, jug.y, 40, "#19d3c5", 6); return api.vidaMax() * 0.3; } return 0;
    }
    const alCaer = () => { if (tiene("ad9")) api.recarga(1e9, ["torta", "tp", "raqueta"]); Object.assign(S, { escudo: 0, racha: 0, cast: null, dom: null, debe: 0, pelea: 0 }); if (!api.reto()) S.sob = null; };

    /* ---------- moverse y atacar ---------- */
    const dashMax = () => 1 + (tiene("ef5") ? 1 : 0) + (tiene("ef14") ? 1 : 0);
    function dash(t, cd) {                                        // ¿puedes? (y lo gasta). cd: lo que tarda en recargar cada uno
      cd *= 1 - Math.min(0.5, suma("dashCd")); while (S.dash < dashMax() && t >= S.dashT) { S.dash++; S.dashT += cd; } S.dash = Math.min(S.dash, dashMax()); if (S.dash < 1 || t < jug.dashHasta) return false;
      if (S.dash >= dashMax()) S.dashT = t + cd; S.dash--; S.tocados = new Set(); S.inercia = t + 1760; if (tiene("ef14")) api.recarga(1500, ["tp", "raqueta"]); return true;
    }
    const enKata = () => { const a = api.arma(); return !!(a && a.esEspada); };
    const fuerza = () => { const t = ya(); let m = 1; if (tiene("in6") && t - S.atq > PODER.primerTiro) { m *= 1 + 1.5 * x(); if (cerca(jug, 14).length) texto(jug.x, jug.y - 2.2, "¡PRIMER TIRO!", "#8fd0ff", 21); } if (S.cambio > t) { m *= 1 + 0.6 * x(); S.cambio = 0; } S.atq = t; return m; };
    let fz = 1, fzT = 0; const fuerzaDe = t => { if (t !== fzT) { fzT = t; fz = fuerza(); } return fz; };   // (los 5 perdigones de la escopeta comparten el mismo)
    function bala(b) { b.dano *= fuerzaDe(b.nace); b.velBala *= 1 + suma("velBala"); b.vida = 900 * (1 + suma("lejos")); if (tiene("in9")) b.per = 1; if (tiene("in10")) b.reb = 1; return b; }
    const yaDio = (b, e) => !!(b.kg && b.kg.has(e)); function perfora(b, e) { if (!b.per) return false; b.per--; (b.kg = b.kg || new Set()).add(e); return true; }
    function rebota(b) { if (!b.reb) return false; const l = cerca(b, 10, 4).filter(e => !yaDio(b, e)); if (!l.length) return false; const a = Math.atan2(l[0].y - b.y, l[0].x - b.x); b.reb--; b.x -= b.dx * 0.45; b.y -= b.dy * 0.45; b.dx = Math.cos(a); b.dy = Math.sin(a); chispa(b.x, b.y, 6, "#8fd0ff", 3); return true; }
    const kata = (fuerte, t) => (1 + suma("kata")) * (fuerte && tiene("am4") ? 1 + 0.4 * x() : 1) * fuerzaDe(t);
    function lunas(fuerte, ang, d) { if (fuerte && tiene("am13")) { api.onda(ang - 0.42, d * 0.25); api.onda(ang + 0.42, d * 0.25); } else if (!fuerte && tiene("am5")) api.onda(ang, d * 0.15); }
    const cad = () => (1 + suma("cad")) * (enKata() ? 1 + suma("cadK") : 1);
    const vel = () => { const t = ya(); return (1 + suma("vel")) * (tiene("ef11") && t < S.inercia ? 1.25 : 1) * (t < S.porra ? 1.2 : 1) * (t < S.lento ? 1.7 : 1); };
    const regen = () => (1 + suma("regen")) * (tiene("nu8") && api.vida() < api.vidaMax() / 4 ? 3 : 1) * (tiene("ef13") && jug.mov ? 1.4 : 1);
    const defensa = () => suma("def") + (tiene("am12") && enKata() ? 0.07 * x() : 0);
    const golpeMoral = m => (tiene("li2") ? m / 2 : 0), moralBase = () => (tiene("li14") ? 150 : 100);
    function alTP(px, py) { if (!tiene("co7")) return; cola.push(() => { api.explota(px, py); api.enemigos().slice().forEach(e => { if (vivo(e) && Math.hypot(e.x - px, e.y - py) < 2.8 + (e.radio || 0.5)) herir(e, 70 * x(), "#c9a2ff", 22); }); }); }
    function alParry() { if (!tiene("co6")) return; cura(10); const e = cerca(jug, 14)[0]; if (e) cola.push(() => { rayos.push({ a: [jug.x, jug.y - 0.7], b: [e.x, e.y - 0.7], t0: ya(), s: 5, col: "201,162,255" }); herir(e, 120 * x(), "#c9a2ff", 30); }); }
    const alTorta = () => { S.prov = S.provT = 0; if (tiene("nu7")) { S.salsa = ya() + 8000; texto(jug.x, jug.y - 2.6, "¡PICA!", "#ff6a3d", 30); } };

    /* ---------- teclas Z, X y Q ---------- */
    function tecla(k) {
      const t = ya();
      if (k === "z" && tiene("li8")) { if (t < S.porraCd) { api.avisar(`La porra se está recuperando: ${Math.ceil((S.porraCd - t) / 1000)} s.`); return true; } if (api.moral() < PODER.porra.moral) { api.avisar(`Necesitas ${PODER.porra.moral} de moral para echar la porra.`); return true; }
        api.ponMoral(api.moral() - PODER.porra.moral); S.porra = t + PODER.porra.dura; S.porraCd = t + PODER.porra.cd; if (tiene("li13")) cura(25); corte("¡PORRA!", "Se ve, se siente", "#ffc933", 900); chispa(jug.x, jug.y, 34, "#ffc933", 6); api.suena("tiras"); return true; }
      if (k === "x" && (tiene("in15") || tiene("co15"))) { if (S.examen < PODER.examen.meta) { api.avisar(`Todavía no: llevas ${Math.floor(S.examen / PODER.examen.meta * 100)} %. Se llena pegando.`); return true; }
        const e = cerca(jug, api.lejosX || 18)[0]; if (!e) { api.avisar("No hay enemigos cerca."); return true; } S.examen = 0; S.exaT = t; const ex = tiene("in15"); if (ex) S.cast = { t0: t + 500, n: 0 }; if (tiene("co15")) S.dom = { x: e.x, y: e.y, t0: t + (ex ? 350 : 0), hasta: t + PODER.dominio.dura + 350 };
        corte(ex ? "EXAMEN FINAL" : "DOMINIO", tiene("co15") ? "Expansión de dominio: el salón de clases" : "Guarden todo. Saquen una hoja", ex ? "#3ea2ff" : "#b07bff", 1000); if (!api.reto()) S.lento = t + 200; api.suena("golpe"); return true; }
      if (k === "q" && tiene("in8")) { if (api.sigArma()) S.cambio = t + 4000; return true; } return false;
    }

    /* ---------- cada cuadro ---------- */
    function sigueSoborno(ens, dt) {                              // ¿ya acabó la pelea en la que pagaste?  mientras siga (aunque te alejes o cambie de fase) no puedes pagar otra vez
      const reto = !!api.reto(); if (S.sobReto && !reto) { S.sob = null; S.sobReto = false; return; }
      const sigue = reto || api.dios() || ens.some(e => !e.derrotado && !e.caido && (S.sob.has(e) || (vivo(e) && dist(e, jug) < 22)));
      S.sobFin = sigue ? 0 : S.sobFin + dt; if (S.sobFin > PODER.sobornoFin) S.sob = null;
    }
    function paso() {
      const t = ya(), dt = Math.min(0.05, Math.max(0, (t - tAnt) / 1000)); tAnt = t; let n = cola.length; while (n--) cola.shift()(); const ens = api.enemigos(); if (S.sob) sigueSoborno(ens, dt);
      const hay = ens.some(e => vivo(e) && dist(e, jug) < 22); if (hay) { S.pelea = S.pelea || t; S.sinPelea = t; } else if (t - (S.sinPelea || 0) > 5000) S.pelea = 0;
      if (tiene("nu9")) { if (api.vida() >= api.vidaMax() - 0.5) S.escudo = Math.min(PODER.escudo[0] * x(), S.escudo + PODER.escudo[1] * dt); } else S.escudo = 0;
      // dash: tacleada, katana y lumbre
      if (t < jug.dashHasta) { const tac = tiene("ef9"), som = tiene("am14") && enKata(); if (tac || som) ens.slice().forEach(e => { if (!vivo(e) || S.tocados.has(e) || dist(e, jug) > 1.1 + (e.radio || 0.5)) return; S.tocados.add(e); if (tac) herir(e, PODER.tacleada * x(), "#ff8a2a", 22); if (som) { herir(e, api.arma().dano * 1.3 * (1 + suma("kata")) * x(), "#ff3b5f", 26); rayos.push({ a: [e.x - jug.dashDx * 2, e.y - jug.dashDy * 2 - 0.6], b: [e.x + jug.dashDx * 2, e.y + jug.dashDy * 2 - 0.6], t0: t, s: 1, col: "255,59,95", recto: true }); } chispa(e.x, e.y, 12, "#ff8a2a", 5); });
        if (tiene("ef10") && t - (S.ultF || 0) > 38) { S.ultF = t; fuegos.push({ x: jug.x, y: jug.y, t0: t, s: azar() * 9, d: new Map() }); } }
      for (let i = fuegos.length - 1; i >= 0; i--) { const f = fuegos[i]; if (t - f.t0 > 2200) { fuegos.splice(i, 1); continue; } ens.slice().forEach(e => { if (vivo(e) && dist(e, f) < 0.5 + (e.radio || 0.5) && t - (e.kFue || 0) > 350) { e.kFue = t; herir(e, 11 * x(), "#ff8a2a", 16); } }); }
      ens.slice().forEach(e => [e.kVen, e.kSan].forEach(v => { if (v && t < v.hasta + 10 && t >= v.sig) { v.sig += 500; herir(e, v.d / 2, v.col, 14); } }));
      for (let i = tajos.length - 1; i >= 0; i--) { const q = tajos[i], k = Math.floor((t - q.t0) / 55); while (q.n < Math.min(14, k)) { q.n++; if (!vivo(q.en)) { q.n = 14; break; } const a = azar() * TAU, L = 2.2 + azar() * 1.8; rayos.push({ a: [q.en.x - Math.cos(a) * L, q.en.y - Math.sin(a) * L - 0.8], b: [q.en.x + Math.cos(a) * L, q.en.y + Math.sin(a) * L - 0.8], t0: t, s: 2, col: q.n % 3 ? "255,59,95" : "255,255,255", recto: true }); herir(q.en, q.d, "#ff6a86", 17); } if (q.n >= 14) tajos.splice(i, 1); }
      // examen final: caen las hojas
      if (S.cast) { const q = S.cast, E = PODER.examen; while (q.n < E.hojas && t >= q.t0 + q.n * (E.dura / E.hojas)) { q.n++; const l = cerca(jug, api.lejosX || 20, 4); if (!l.length) continue; const e = l[azar() < 0.65 ? 0 : Math.floor(azar() * l.length)]; hojas.push({ en: e, dx: (azar() - 0.5) * 1.6, dy: (azar() - 0.5) * 1.2, t0: t, g: (azar() - 0.5) * 2.4, nota: [0, 1, 2, 3, 4, 5][Math.floor(azar() * 6)], d: E.dano * x() / E.hojas }); } if (q.n >= E.hojas) S.cast = null; }
      for (let i = hojas.length - 1; i >= 0; i--) { const h = hojas[i]; if (!h.cayo && t - h.t0 > 320) { h.cayo = t; herir(h.en, h.d, "#ff4a4a", 24); chispa(h.en.x + h.dx, h.en.y + h.dy, 7, "#fff", 4); api.temblor(3); } if (h.cayo && t - h.cayo > 700) hojas.splice(i, 1); }
      if (S.dom) { if (t > S.dom.hasta) S.dom = null; else if (t > S.dom.t0 && Math.hypot(jug.x - S.dom.x, jug.y - S.dom.y) < PODER.dominio.r) cura(PODER.dominio.cura * x() * dt); }
      for (let i = cora.length - 1; i >= 0; i--) { const q = cora[i], d = dist(q, jug); if (d < 3) { q.x += (jug.x - q.x) * dt * 5; q.y += (jug.y - q.y) * dt * 5; } if (d < 0.8) { cura(8 * x()); texto(jug.x, jug.y - 2, "+8", "#ff7aa0", 20); cora.splice(i, 1); } else if (t - q.t0 > 12000) cora.splice(i, 1); }
      for (let i = part.length - 1; i >= 0; i--) { const q = part[i]; if (t - q.t0 > q.vida) { part.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.94; q.vy *= 0.94; }
      for (let i = rayos.length - 1; i >= 0; i--) if (t - rayos[i].t0 > 230) rayos.splice(i, 1); for (let i = textos.length - 1; i >= 0; i--) if (t - textos[i].t0 > 900) textos.splice(i, 1);
      becarios(dt, t); hud(t);
    }
    function becarios(dt, t) {
      const n = api.reto() === "cine" || api.enCasa() ? 0 : tiene("li9") ? (tiene("li12") ? 2 : 1) : 0; while (bec.length < n) bec.push({ x: jug.x, y: jug.y, dir: "down", paso: 0, sig: 0, ap: api.avatarAl(5150 + bec.length * 37) }); bec.length = n;
      bec.forEach((b, i) => { const a = [2.5, 0.65][i], tx = jug.x + Math.cos(a) * 1.5, ty = jug.y + Math.sin(a) * 1.5, dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy); b.mov = d > 0.25; if (d > 9) { b.x = tx; b.y = ty; } else if (b.mov) { const v = Math.min(d, Math.max(4, d * 3.4) * dt); b.x += dx / d * v; b.y += dy / d * v; b.paso += v * 5.2; b.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up"; }
        const e = cerca(b, 10)[0]; if (e && t > b.sig) { const an = Math.atan2(e.y - b.y, e.x - b.x); b.sig = t + PODER.becario[1] / (tiene("li10") ? 2 : 1) * (0.85 + azar() * 0.3); if (!b.mov) b.dir = Math.abs(Math.cos(an)) > 0.7 ? (Math.cos(an) > 0 ? "right" : "left") : Math.sin(an) > 0 ? "down" : "up"; api.balas().push({ x: b.x, y: b.y, dx: Math.cos(an), dy: Math.sin(an), nace: t, dano: PODER.becario[0] * x() * (1 + suma("dano")), velBala: 13, verity: true, beca: true }); } });
    }

    /* ---------- dibujo en el mapa ---------- */
    function dibuja(dyn) {
      const c = api.c(), P = api.P, t = ya(), U = api.S2, pon = (q, h, fn) => dyn.push({ k: q.x + q.y, y: q.y, h, fn });
      if (S.dom && t > S.dom.t0) pon(S.dom, 61, () => { const d = S.dom, k = Math.min(1, (t - d.t0) / 450), s = Math.min(1, (d.hasta - t) / 500), R = PODER.dominio.r * U * (1 - (1 - k) ** 3) * (0.9 + s * 0.1), [px, py] = P(d.x, d.y); c.save(); c.globalAlpha = s; c.beginPath(); c.arc(px, py, R, 0, TAU); c.clip(); c.fillStyle = "rgba(252,250,240,.82)"; c.fillRect(px - R, py - R, R * 2, R * 2); c.lineWidth = 1.5; c.strokeStyle = "rgba(62,130,220,.5)"; for (let y = -R; y < R; y += 20) { c.beginPath(); c.moveTo(px - R, py + y); c.lineTo(px + R, py + y); c.stroke(); } c.strokeStyle = "rgba(230,50,80,.7)"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(px - R * 0.62, py - R); c.lineTo(px - R * 0.62, py + R); c.stroke();
        c.fillStyle = "rgba(90,60,160,.5)"; c.font = fuente(R * 0.34); c.textAlign = "center"; c.textBaseline = "middle"; c.translate(px, py); c.rotate(-0.12); c.fillText("SILENCIO", 0, R * 0.42); c.restore(); c.save(); c.globalAlpha = s; c.strokeStyle = "#b07bff"; c.lineWidth = 6; c.beginPath(); c.arc(px, py, R, 0, TAU); c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = 2; c.setLineDash([16, 11]); c.lineDashOffset = -t / 18; c.beginPath(); c.arc(px, py, Math.max(0, R - 9), 0, TAU); c.stroke(); c.restore(); });
      fuegos.forEach(f => pon(f, 62, () => { const [px, py] = P(f.x, f.y), v = (t - f.t0) / 2200, a = 1 - v; c.save(); c.globalCompositeOperation = "lighter"; for (let k = 0; k < 3; k++) { const h = 18 + Math.sin(t / 70 + f.s + k * 2) * 7; c.fillStyle = ["rgba(255,90,20,.5)", "rgba(255,160,40,.55)", "rgba(255,236,150,.6)"][k]; c.globalAlpha = a; c.beginPath(); c.ellipse(px, py - h * 0.4, 13 - k * 3.6, h * (1 - k * 0.24), 0, 0, TAU); c.fill(); } c.restore(); }));
      if (t < S.porra || t < S.salsa || t < S.esq || S.escudo > 1 || dashMax() > 1) pon({ x: jug.x, y: jug.y - 0.02 }, 99, () => { const [px, py] = P(jug.x, jug.y); c.save();
        const aro = (col, r, vel0) => { c.globalCompositeOperation = "lighter"; c.strokeStyle = col; c.lineWidth = 3; c.setLineDash([14, 9]); c.lineDashOffset = -t / vel0; c.beginPath(); c.ellipse(px, py, r, r * 0.5, 0, 0, TAU); c.stroke(); c.setLineDash([]); c.globalCompositeOperation = "source-over"; }; if (t < S.porra) aro("#ffc933", 30, 12); if (t < S.salsa) aro("#ff6a3d", 25, -14); if (t < S.esq) aro("#67e8f9", 35, 9);
        if (S.escudo > 1) { c.strokeStyle = `rgba(125,227,168,${0.35 + 0.5 * S.escudo / 30})`; c.lineWidth = 2.5; c.beginPath(); c.ellipse(px, py - 26, 25, 34, 0, 0, TAU); c.stroke(); }
        if (dashMax() > 1 && S.dash < dashMax()) for (let i = 0; i < dashMax(); i++) { c.save(); c.translate(px + (i - (dashMax() - 1) / 2) * 15, py + 15); c.transform(1, 0, -0.35, 1, 0, 0); c.fillStyle = "#00120B"; c.fillRect(-7, -4, 14, 8); c.fillStyle = i < S.dash ? "#E2FF3B" : "rgba(255,255,255,.28)"; c.fillRect(-5, -2, 10, 4); c.restore(); } c.restore(); });
      api.enemigos().forEach(e => { if (!vivo(e)) return; const v = e.kVen && e.kVen.hasta > t, s = e.kSan && e.kSan.hasta > t, m = marcado(e); if (!v && !s && !m) return; pon({ x: e.x, y: e.y + 0.1 }, 98, () => { const [px, py] = P(e.x, e.y), r = (e.radio || 0.5) * U; c.save(); if (m) { const y = py - r * 1.5 - 46 + Math.sin(t / 240) * 4; c.strokeStyle = "#00120B"; c.lineWidth = 7; c.fillStyle = "#b07bff"; c.beginPath(); c.ellipse(px, y, 22, 12, 0, 0, TAU); c.stroke(); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(px, y, 15, 8, 0, 0, TAU); c.fill(); c.fillStyle = "#2a0845"; c.beginPath(); c.ellipse(px + Math.sin(t / 500) * 4, y, 4, 8, 0, 0, TAU); c.fill(); }
        for (let k = 0; k < 4; k++) { const f = (t / 800 + k / 4) % 1, ox = Math.sin(k * 2.4 + t / 900) * r * 0.8; if (v) { c.fillStyle = `rgba(142,224,74,${0.8 * (1 - f)})`; c.beginPath(); c.arc(px + ox, py - f * 50, 3.5 + f * 4, 0, TAU); c.fill(); } if (s) { c.fillStyle = `rgba(230,20,60,${0.9 * (1 - f)})`; c.beginPath(); c.arc(px - ox, py - 24 + f * 26, 3, 0, TAU); c.fill(); } } c.restore(); }); });
      cora.forEach(q => pon(q, 98, () => { const [px, py] = P(q.x, q.y), y = py - 12 + Math.sin((t - q.t0) / 210) * 4, e = 1 + Math.sin(t / 130) * 0.08; c.save(); c.translate(px, y); c.scale(e, e); c.fillStyle = "#ff3b6b"; c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 11); c.bezierCurveTo(-18, -2, -10, -16, 0, -6); c.bezierCurveTo(10, -16, 18, -2, 0, 11); c.stroke(); c.fill(); c.restore(); }));
      bec.forEach((b, i) => pon(b, 99, () => { const [px, py] = P(b.x, b.y); api.avatarDe(c, b.ap, { x: px, y: py, dir: b.dir, mov: b.mov, paso: b.paso, esc: 0.9 }); c.font = "600 11px system-ui"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "rgba(0,18,11,.86)"; c.fillRect(px - 27, py - 62, 54, 15); c.fillStyle = "#ffc933"; c.fillText(i ? "Becario 2" : "Becario", px, py - 54); }));
      hojas.forEach(h => pon({ x: h.en.x, y: h.en.y + 2 }, 99, () => { const k = Math.min(1, (t - h.t0) / 320), a = h.cayo ? 1 - (t - h.cayo) / 700 : 1, [px, py] = P(h.en.x + h.dx, h.en.y + h.dy - (1 - k * k) * 8); c.save(); c.globalAlpha = Math.max(0, a); c.translate(px, py - 20); c.rotate(h.g * (1 - k) * 2 + h.g * 0.25); c.fillStyle = "#00120B"; c.fillRect(-21, -27, 46, 58); c.fillStyle = "#fffdf4"; c.fillRect(-24, -31, 46, 58); c.fillStyle = "rgba(70,120,200,.4)"; for (let y = 0; y < 5; y++) c.fillRect(-18, -4 + y * 6, 34, 1.6); c.fillStyle = "#e4002b"; c.font = fuente(26); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(h.nota, 4, -15); c.strokeStyle = "#e4002b"; c.lineWidth = 2.4; c.beginPath(); c.ellipse(4, -16, 15, 12, -0.2, 0, TAU); c.stroke(); c.restore(); }));
      rayos.forEach(r => pon({ x: r.b[0], y: r.b[1] + 1 }, 99, () => { const [ax, ay] = P(...r.a), [bx, by] = P(...r.b), a = 1 - (t - r.t0) / 230, col = r.col || "120,200,255"; c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; const n = r.recto ? 1 : 7; [[11, 0.25], [5, 0.7], [2, 1]].forEach(([w, q], j) => { c.strokeStyle = j === 2 ? `rgba(255,255,255,${a})` : `rgba(${col},${a * q})`; c.lineWidth = w * (r.recto ? 0.6 + a * 0.6 : 1); c.beginPath(); c.moveTo(ax, ay); for (let i = 1; i <= n; i++) { const k = i / n, o = i === n || r.recto ? 0 : Math.sin(i * 12.9 + r.s + Math.floor(t / 45) * 3.1) * 15; c.lineTo(ax + (bx - ax) * k + o, ay + (by - ay) * k + o * 0.6); } c.stroke(); }); c.restore(); }));
      if (part.length) pon({ x: jug.x, y: jug.y + 3 }, 99, () => { c.save(); part.forEach(q => { const [px, py] = P(q.x, q.y), a = 1 - (t - q.t0) / q.vida; c.globalAlpha = a; c.fillStyle = q.col; c.beginPath(); c.arc(px, py - 24, q.r * (0.4 + a), 0, TAU); c.fill(); }); c.restore(); });
      if (textos.length) pon({ x: jug.x, y: jug.y + 4 }, 100, () => { c.save(); c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; textos.forEach(q => { const k = (t - q.t0) / 900, [px, py] = P(q.x, q.y), e = k < 0.12 ? 1.7 - k / 0.12 * 0.7 : 1; c.save(); c.globalAlpha = k > 0.65 ? (1 - k) / 0.35 : 1; c.translate(px, py - 10 - k * 44); c.rotate(q.g); c.transform(1, 0, -0.22, 1, 0, 0); c.scale(e, e); c.font = fuente(q.tam); c.lineWidth = Math.max(4, q.tam * 0.26); c.strokeStyle = "#00120B"; c.strokeText(q.txt, 0, 0); c.fillStyle = q.col; c.fillText(q.txt, 0, 0); c.restore(); }); c.restore(); });
    }

    /* ---------- el corte estilo Persona (tus ojos y el nombre del poder) ---------- */
    function pantalla(w, h) {
      const c = api.c(), t = ya(); if (t < S.lento && t > S.lento - 900) { c.save(); c.fillStyle = "rgba(40,120,255,.13)"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(190,240,255,.4)"; c.lineWidth = 3; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + t / 900, r = Math.max(w, h) * 0.62, q = r * (0.72 + 0.1 * Math.sin(i * 3)); c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); c.lineTo(w / 2 + Math.cos(a) * q, h / 2 + Math.sin(a) * q); c.stroke(); } c.restore(); }
      const q = cortes[0]; if (!q) return; const k = (t - q.t0) / q.seg; if (k >= 1) { cortes.length = 0; return; } const en = Math.min(1, k / 0.14), sale = Math.max(0, (k - 0.8) / 0.2), f = 1 - (1 - en) ** 3, H = Math.min(h * 0.19, 170), L = w * 1.3, y0 = h * 0.15;
      c.save(); c.translate(w / 2, y0); c.rotate(-0.1); c.beginPath(); c.rect(-L / 2 + L * sale, -H, L * f - L * sale, H * 2); c.clip();
      const tira = (o, a, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-L / 2, -a / 2 + o); c.lineTo(L / 2, -a / 2 + o - 14); c.lineTo(L / 2, a / 2 + o + 10); c.lineTo(-L / 2, a / 2 + o); c.fill(); }; tira(0, H * 1.12, "#fff"); tira(0, H, q.col); tira(0, H * 0.84, "#00120B");
      c.save(); c.beginPath(); c.rect(-L / 2, -H * 0.42, L, H * 0.84); c.clip(); c.fillStyle = q.col; c.globalAlpha = 0.5; for (let i = 0; i < 16; i++) { const px = ((i * 193 + t * 1.7) % L) - L / 2; c.fillRect(-px, -H * 0.42 + (i * 47 % 100) / 100 * H * 0.84, 130 + i * 9, 3); } c.globalAlpha = 1;
      const ex = w * 0.27 + (1 - f) * 400 - k * 30, e = H / 13.5; c.save(); c.translate(ex, H * 0.5 + 33 * e * 0.94); c.scale(e, e); try { api.avatar(c, { x: 0, y: 0, dir: "down", mov: false, paso: 0 }); } catch (_) { /* sin retrato */ } c.restore(); c.restore();
      const tam = Math.min(H * 0.56, w * 0.088 * Math.min(1, 12 / q.a.length)); c.transform(1, 0, -0.24, 1, 0, 0); c.textAlign = "left"; c.textBaseline = "alphabetic"; const tx = -w * 0.45 - (1 - f) * 300 + k * 26; c.font = fuente(tam); c.lineWidth = tam * 0.1; c.strokeStyle = q.col; c.lineJoin = "round"; c.strokeText(q.a, tx + 5, tam * 0.26 + 5); c.fillStyle = "#fff"; c.fillText(q.a, tx, tam * 0.26);
      const ts = Math.max(14, tam * 0.27); c.font = `800 ${ts}px BarlowP3, "Arial Narrow", sans-serif`; const bw = c.measureText(q.b).width; c.fillStyle = "#fff"; c.fillRect(tx + 8, H * 0.27, bw + ts * 1.3, ts * 1.45); c.fillStyle = "#00120B"; c.fillText(q.b, tx + 8 + ts * 0.65, H * 0.27 + ts * 1.06); c.restore();
    }

    /* ---------- circulitos junto a la vida ---------- */
    const hudZ = document.createElement("div"), hudX = document.createElement("div"); [[hudZ, "Z", "mega", "Porra (Z)"], [hudX, "X", "examen", "Definitivo (X): se llena pegando"]].forEach(([q, k, ic, tt]) => { q.className = "ee-tp kx-hud"; q.dataset.tecla = k; q.title = tt; q.hidden = true; q.innerHTML = global.ArbolArte.svg(ic); api.hud().appendChild(q); });
    function hud(t) {
      const z = tiene("li8"), xx = tiene("in15") || tiene("co15"), pz = z ? Math.max(0, Math.min(1, 1 - (S.porraCd - t) / PODER.porra.cd)) : 0, px = S.examen / PODER.examen.meta, f = `${z}${xx}${Math.round(pz * 90)}|${Math.round(px * 90)}|${api.moral() >= PODER.porra.moral}`; if (f === hudPrev) return; hudPrev = f;
      hudZ.hidden = !z; hudX.hidden = !xx; hudZ.style.background = `conic-gradient(#ffc933 ${pz * 360}deg,rgba(255,255,255,.18) 0)`; hudX.style.background = `conic-gradient(#E2FF3B ${px * 360}deg,rgba(255,255,255,.18) 0)`; hudZ.classList.toggle("kx-hud--listo", pz >= 1 && api.moral() >= PODER.porra.moral); hudX.classList.toggle("kx-hud--listo", px >= 1);
    }
    const alCambiar = () => { S.dash = Math.min(S.dash, dashMax()); if (S.dash < 1) S.dash = 1; };
    const freno = () => (ya() < S.lento ? 1 - PODER.lento : 0);       // qué parte del tiempo se «pierde» (cámara lenta)
    const verCad = () => 1 + suma("verCad"), botones = () => { const t = ya(), l = []; if (tiene("li8")) l.push(["LB+B", "Porra", S.porraCd]); if (tiene("in15") || tiene("co15")) l.push(["LB+Y", S.examen >= PODER.examen.meta ? "¡Examen final!" : `Examen ${Math.floor(S.examen / PODER.examen.meta * 100)} %`, S.examen >= PODER.examen.meta ? 0 : t, S.examen >= PODER.examen.meta]); if (tiene("in8")) l.push(["LB+X", "Cambiar de arma", 0]); return l; };
    return { S, PODER, fuerzaDe, dano, esquive, recibe, salva, alCaer, dash, bala, yaDio, perfora, rebota, kata, lunas, cad, vel, regen, defensa, golpeMoral, moralBase, alTP, alParry, alTorta, tecla, paso, dibuja, pantalla, alCambiar, freno, verCad, botones, herir, corte };
  }
  global.ArbolPoderes = { crear };
})(typeof window !== "undefined" ? window : globalThis);
