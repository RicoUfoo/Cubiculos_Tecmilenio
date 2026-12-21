/* =====================================================================================
   SOPORTE PARA MANDO (Gamepad API)
   -------------------------------------------------------------------------------------
   Archivo independiente: lee el mando y lo traduce a las mismas teclas y movimientos
   de puntero que ya usa el juego. Se carga en mapa.html, plano-espiritual.html y barberia-jp.html.

   Los nombres de botones son los de Xbox y valen por posición (en PlayStation: A = ✕, B = ○, X = □, Y = △;
   en Nintendo: A = B, B = A, X = Y, Y = X). La guía en pantalla usa los iconos de la carpeta Mando/.

   JUGANDO                                  EN MENÚS, DIÁLOGOS Y MINIJUEGOS
     Stick izq. / cruceta  moverse            Cruceta / stick izq.  elegir botón o moverse
     Stick der.            apuntar (mira)     A                     aceptar / acción
     RT                    disparar (clic)    B                     cerrar
     LT                    rayo cargado (P)   Stick der.            mover el cursor
     A                     dash (Espacio)     RT                    clic (mantener = arrastrar)
     X                     interactuar (E)    Piano: LT LB RB RT = D F J K
     Y                     rayo definitivo (G)
     B                     cerrar detalle / parry (raqueta; en la embestida de David, Q)
     LB                    correr (Shift)
     RB                    teletransporte (R)
     R3 (clic stick der.)  cuerno (C)
     Select / Back / Share elegir botones de la pantalla (como en Roblox)
     L3 (clic stick izq.)  Torta de La Aglomeración (F)
     Barbería de JP        X = hackear; durante el hackeo X, Y, B = 1, 2, 3
     Start                 mostrar el cursor (mapa) / ajustes (pelea final)
     Duelo de baile        cruceta / stick izq. / X A Y B = ← ↓ ↑ →  ·  LB RB LT RT = pose (Espacio)
     PugBerto Show y sus minijuegos (llanta, muro, curling, escaleras, vasos, sumo):
                           cruceta / stick izq. = flechas · A = Espacio · Start = Enter · Select = mostrar/ocultar controles (H)
                           y cada minijuego pone sus botones extra en window.mandoModoShow() (p. ej. muro: LB/RB brazos, Y piernas, X cámara)

   Mientras usas el mando se muestran en pantalla los botones que sirven en ese momento
   (cada pantalla los informa con window.mandoEstado; los menús y minijuegos, en ayudaMenu).

   ELIGIENDO BOTONES (después de Select)
     Cruceta / stick izq.  moverse entre botones (izq./der. cambia los deslizantes)
     A                     pulsar el botón marcado
     B o Select            volver al juego
     Y                     guía en pantalla: automática → completa → compacta → oculta
     X                     asistencia de mira (se pega suave al enemigo más cercano a donde apuntas)
     RB                    vibración sí / no
   Los ajustes se guardan en este navegador (localStorage "mando.ajustes").
   ===================================================================================== */
(() => {
"use strict";
if (!navigator.getGamepads) return;

const B = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, SELECT: 8, START: 9, L3: 10, R3: 11, ARRIBA: 12, ABAJO: 13, IZQ: 14, DER: 15 };
const ZONA_MUERTA = 0.35;
const ZONA_MUERTA_MIRA = 0.25;          // el stick derecho es más sensible para apuntar fino
const RADIO_MIRA = 220;                 // px entre tu personaje y la mira
const VEL_CURSOR = 900;                 // px por segundo con el stick a fondo
const VEL_CURSOR_MIN = 130;             // px por segundo con el stick apenas inclinado (curva: precisión fina + rapidez a fondo)
const AYUDA_CONO = 0.42, AYUDA_ALCANCE = 640;   // asistencia de mira: ±24° y hasta 640 px
const MIN_NOVATO = 8;                   // minutos con mando antes de que la guía "auto" pase a compacta
const REPETIR_PRIMERA = 380, REPETIR = 140;   // ms: repetición al mantener una dirección en menús
const enBarberia = !!document.getElementById("dlgSig");                      // barberia-jp.html
const enShow = typeof window.mandoModoShow === "function";                  // PugBerto Show y sus minijuegos (la página define mandoModoShow antes de cargar este archivo)
const enPelea = !!document.getElementById("lienzo") && !enBarberia && !enShow;   // plano-espiritual.html
const enBaile = typeof window.mandoModoBaile === "function";                 // duelo-baile.html (la página define mandoModoBaile antes de cargar este archivo)

/* ---------- Ajustes del jugador (se guardan en el navegador) ---------- */
const AJ = Object.assign({ guia: "auto", asistencia: true, vibrar: true, minutos: 0 }, (() => { try { return JSON.parse(localStorage.getItem("mando.ajustes") || "{}") || {}; } catch (e) { return {}; } })());
const guardarAj = () => { try { localStorage.setItem("mando.ajustes", JSON.stringify(AJ)); } catch (e) { /* sin almacenamiento: se queda en esta sesión */ } };
const MODOS_GUIA = ["auto", "completa", "compacta", "oculta"];
const guiaEfectiva = () => AJ.guia === "auto" ? (AJ.minutos >= MIN_NOVATO ? "compacta" : "completa") : AJ.guia;

const abajo = new Map();                // id del control -> función que lo suelta
let antes = [];                         // botones del cuadro anterior
let ultimo = performance.now();
let usandoMando = false;
let cursor = { x: innerWidth / 2, y: innerHeight / 2 }, cursorVisible = false, cursorForzado = false;
let arrastrando = null;
let repetirDir = null, repetirEn = 0;
let moviendo = { x: 0, y: -1 };         // última dirección de movimiento (para apuntar antes de usar el stick derecho)
let mirando = null;                     // última dirección del stick derecho: la mira se queda ahí
let seleccion = false;                  // modo "elegir botones de la pantalla" (Select / Back / Share)

/* ---------- Teclado simulado ---------- */
const CODIGOS = { " ": "Space", Shift: "ShiftLeft", Escape: "Escape", Enter: "Enter",
  1: "Digit1", 2: "Digit2", 3: "Digit3",
  ArrowUp: "ArrowUp", ArrowDown: "ArrowDown", ArrowLeft: "ArrowLeft", ArrowRight: "ArrowRight" };
const dialogoAbierto = () => { const d = document.querySelectorAll("dialog[open]"); return d.length ? d[d.length - 1] : null; };
function destinoTeclas() {
  const dlg = dialogoAbierto(), a = document.activeElement;
  if (dlg) return a && dlg.contains(a) ? a : dlg;
  return document.querySelector(".ee-lienzo") || document.body;
}
function tecla(tipo, key, repeat = false, destino = destinoTeclas()) {
  const ev = new KeyboardEvent(tipo, { key, code: CODIGOS[key] || "Key" + key.toUpperCase(), repeat, bubbles: true, cancelable: true });
  destino.dispatchEvent(ev);
  return ev.defaultPrevented;           // true = el juego usó la tecla
}
// Mantiene una tecla presionada mientras `activo` sea verdadero.
function mantener(id, activo, key) {
  if (activo && !abajo.has(id)) {
    tecla("keydown", key);
    abajo.set(id, () => tecla("keyup", key));
  } else if (!activo && abajo.has(id)) soltar(id);
}
function soltar(id) { const f = abajo.get(id); if (f) { abajo.delete(id); f(); } }
function soltarTodo() { [...abajo.keys()].forEach(soltar); soltarClic(); }

/* ---------- Puntero simulado ---------- */
function puntero(tipo, destino, x, y, extra = {}) {
  destino.dispatchEvent(new PointerEvent(tipo, { clientX: x, clientY: y, button: 0, buttons: tipo === "pointerup" ? 0 : 1,
    pointerId: 1, pointerType: "mouse", isPrimary: true, bubbles: true, cancelable: true, ...extra }));
}
const elementoEn = (x, y) => document.elementFromPoint(x, y) || document.body;
function pulsarClic() {
  if (arrastrando) return;
  const el = elementoEn(cursor.x, cursor.y);
  arrastrando = el;
  puntero("pointerdown", el, cursor.x, cursor.y);
}
function soltarClic() {
  if (!arrastrando) return;
  const inicio = arrastrando; arrastrando = null;
  const fin = elementoEn(cursor.x, cursor.y);
  puntero("pointerup", inicio, cursor.x, cursor.y);
  const boton = inicio.closest && inicio.closest("button, a, input, select, label, summary, [data-a]");
  if (boton && boton.contains(fin)) boton.click();
}

const marca = document.createElement("div");
marca.setAttribute("aria-hidden", "true");
marca.style.cssText = "position:fixed;left:0;top:0;width:18px;height:18px;margin:-9px 0 0 -9px;border:3px solid #fff;border-radius:50%;" +
  "box-shadow:0 0 0 2px #000,0 0 10px #000;pointer-events:none;z-index:2147483647;display:none";

const mira = document.createElement("div");
mira.setAttribute("aria-hidden", "true");
mira.style.cssText = "position:fixed;left:0;top:0;width:34px;height:34px;pointer-events:none;z-index:2147483646;display:none";
// Dos pasadas: contorno negro y encima blanco, para que se vea sobre cualquier fondo.
mira.innerHTML = '<svg width="34" height="34" viewBox="0 0 34 34" fill="none" stroke-linecap="round">' +
  [["#000", 5], ["#fff", 2]].map(([color, grosor]) => `<g stroke="${color}" stroke-width="${grosor}">` +
    '<circle cx="17" cy="17" r="9"/><path d="M17 3v8M17 23v8M3 17h8M23 17h8"/></g>').join("") +
  '<circle cx="17" cy="17" r="2" fill="#ff3b30"/></svg>';
let puntoMira = null;                   // [x, y] en pantalla, o null si no se pinta
let puntoApuntado = null;               // [x, y] del "mouse virtual" (donde cae el clic al disparar)

const marco = document.createElement("div");   // recuadro del botón elegido
marco.setAttribute("aria-hidden", "true");
marco.style.cssText = "position:fixed;left:0;top:0;box-sizing:border-box;border:4px solid #00b2ff;border-radius:10px;" +
  "box-shadow:0 0 0 2px #fff,0 0 14px #00b2ff;pointer-events:none;z-index:2147483647;display:none";

// Pone un elemento flotante con su esquina en (x, y) de la pantalla; con x = null lo esconde.
function colocar(el, padre, x, y) {
  if (x === null) { el.style.display = "none"; return; }
  if (el.parentNode !== padre) padre.appendChild(el);
  el.style.display = "block"; el.style.left = "0px"; el.style.top = "0px";
  const base = el.getBoundingClientRect();            // corrige si el diálogo desplaza a los hijos "fixed"
  el.style.left = (x - base.left) + "px";
  el.style.top = (y - base.top) + "px";
}
/* ---------- Guía de botones según la situación ---------- */
// Cada botón se nombra por su POSICIÓN estándar (la de Xbox). El texto es lo que trae impreso cada plataforma
// y el icono sale de Mando/<id>/<botón>.png. En Nintendo, A/B y X/Y vienen cruzados respecto a Xbox.
const XBOX = { id: "xbox", A: "A", B: "B", X: "X", Y: "Y", LB: "LB", RB: "RB", LT: "LT", RT: "RT",
  L3: "L3", R3: "R3", SELECT: "⧉ Back", START: "☰ Start", CRUZ: "✚", LS: "L ◉", RS: "R ◉" };
const PLAY = { ...XBOX, id: "ps", A: "✕", B: "○", X: "□", Y: "△", LB: "L1", RB: "R1", LT: "L2", RT: "R2", SELECT: "Share", START: "Options" };
const NINTENDO = { ...XBOX, id: "nintendo", A: "B", B: "A", X: "Y", Y: "X", LB: "L", RB: "R", LT: "ZL", RT: "ZR", SELECT: "−", START: "+" };
let botonera = XBOX;                    // cambia según el mando conectado
function detectarBotonera(id = "") {
  if (/xbox|xinput/i.test(id)) return XBOX;
  if (/057e|nintendo|joy-?con|pro controller|switch/i.test(id)) return NINTENDO;
  if (/054c|playstation|dualsense|dualshock|wireless controller/i.test(id)) return PLAY;
  return XBOX;
}
const CARPETA_ICONOS = new URL("Mando/", document.currentScript.src).href;
// Icono del botón en la plataforma actual; si la imagen falta, se queda el texto.
function icono(b) {
  const img = document.createElement("img");
  img.className = "mando-icono"; img.alt = botonera[b];
  if (botonera.id !== "nintendo" && "ABXY".includes(b)) img.classList.add("mando-icono--color");   // estos conservan su color
  if (botonera.id === "ps" && (b === "SELECT" || b === "START")) img.classList.add("mando-icono--alto");   // llevan letrero
  img.onerror = () => { const t = document.createElement("b"); t.textContent = img.alt; img.replaceWith(t); };
  img.src = `${CARPETA_ICONOS}${botonera.id}/${b}.png`;
  return img;
}

const estilo = document.createElement("style");
estilo.textContent = `
  .mando-ayuda { position:fixed; left:0; top:0; pointer-events:none; z-index:2147483645; font:700 13px/1.2 system-ui,sans-serif; }
  .mando-ayuda ul { display:flex; flex-direction:column; align-items:flex-end; gap:5px; margin:0; padding:0; list-style:none; width:max-content; }
  .mando-ayuda--fila ul { flex-direction:row; flex-wrap:wrap; justify-content:center; max-width:calc(100vw - 24px); }
  .mando-ayuda li { display:flex; align-items:center; gap:8px; padding:4px 6px 4px 12px; border-radius:999px; background:rgba(7,48,31,.92); color:#eaf6ef; border:2px solid transparent; box-shadow:0 6px 18px rgba(0,0,0,.25); white-space:nowrap; }
  .mando-ayuda li.alerta { border-color:#ffd84a; box-shadow:0 0 12px #ffd84a; }
  .mando-ayuda li.apagado { opacity:.5; }
  .mando-ayuda--compacta li { padding:3px 5px; }
  .mando-ayuda--compacta li:not(.alerta) { background:rgba(7,48,31,.78); }
  .mando-ayuda b { display:inline-grid; place-items:center; min-width:24px; height:24px; padding:0 6px; box-sizing:border-box; border-radius:12px; background:#454b5c; color:#fff; font:800 12px system-ui,sans-serif; border:2px solid rgba(255,255,255,.75); }
  .mando-icono { display:block; height:30px; width:auto; filter:invert(.94); }   /* los dibujos en negro se ven claros sobre el verde */
  .mando-icono--color { filter:brightness(1.4); }
  .mando-icono--alto { height:38px; }
  .ee-pista kbd.mando-boton { display:inline-flex; align-items:center; flex:none; min-width:0; height:auto; padding:0; border:0; background:none; box-shadow:none; }
  .ee-pista:has(.mando-boton):not([hidden]) { display:flex; align-items:center; gap:10px; }`;
document.head.appendChild(estilo);
const ayuda = document.createElement("div");
ayuda.className = "mando-ayuda";
ayuda.setAttribute("aria-hidden", "true");
ayuda.style.display = "none";
const listaAyuda = ayuda.appendChild(document.createElement("ul"));
let firmaAyuda = "";

// El juego pregunta qué texto poner en sus avisos: el botón del mando, o null si se está usando teclado.
window.mandoTexto = b => usandoMando ? botonera[b] : null;

// El juego pide vibración en golpes, disparos y parrys: window.mandoVibrar(milisegundos, fuerte 0-1, débil 0-1).
window.mandoVibrar = (ms = 100, fuerte = 0.6, debil = 0.6) => {
  if (!usandoMando || !AJ.vibrar) return;
  const m = leerMando(), a = m && m.vibrationActuator;
  if (a && a.playEffect) a.playEffect("dual-rumble", { duration: ms, strongMagnitude: fuerte, weakMagnitude: debil }).catch(() => {});
};
const h = (b, t, alerta = false) => ({ b, t, alerta });
function ayudaMenu(dlg) {
  const hay = sel => !!dlg.querySelector(sel);
  const salir = h("B", "Cerrar");
  if (hay("[data-dif]")) return [h("LT", "Nota D"), h("LB", "Nota F"), h("RB", "Nota J"), h("RT", "Nota K"), h("CRUZ", "Elegir"), h("A", "Aceptar"), salir];
  if (hay(".ee-pp-lienzo")) return [h("CRUZ", "Mover la pala"), h("A", "Sacar", true), salir];
  if (hay(".ee-pesca-lienzo")) return [h("A", "Lanzar / jalar (mantén o repite)", true), salir];
  if (hay(".ee-aim-lienzo")) return [h("RS", "Apuntar"), h("RT", "Disparar", true), h("A", "Aceptar"), salir];
  if (hay(".ee-cc-lienzo")) return [h("CRUZ", "Cruzar"), h("A", "Aceptar"), salir];
  if (hay(".ee-juego-barra")) return [h("A", "¡Ahora!", true), salir];
  if (hay(".ee-dg-lienzo")) return [h("RS", "Mover"), h("RT", "Mantén para usar", true), h("A", "Aceptar / acción"), salir];
  const lista = [h("CRUZ", "Elegir"), h("A", cursorVisible ? "Clic" : "Aceptar"), salir];
  const a = document.activeElement;
  if (a && dlg.contains(a) && (a.type === "range" || a.tagName === "SELECT")) lista.unshift(h("CRUZ", "◀ ▶ Cambiar valor", true));
  lista.push(h("RS", "Cursor"));
  if (cursorVisible) lista.push(h("RT", "Clic (mantén = arrastrar)"));
  return lista;
}
function ayudaActual(dlg) {
  if (dlg) return ayudaMenu(dlg);
  if (capaAbierta() && !ajustesAbiertos()) return [h("CRUZ", "Elegir"), h("A", "Pulsar", true), h("START", "Ajustes")];
  if (seleccion) return [h("CRUZ", "Mover"), h("A", "Pulsar", true), h("B", "Volver al juego"),
    h("Y", `Guía: ${AJ.guia}`), h("X", `Asistencia de mira: ${AJ.asistencia ? "sí" : "no"}`), h("RB", `Vibración: ${AJ.vibrar ? "sí" : "no"}`)];
  if (cursorForzado) return [h("RS", "Mover cursor"), h("RT", "Clic", true), h("START", "Ocultar cursor")];
  if (enBaile) return window.mandoEstado ? window.mandoEstado() : [];
  if (enShow) { const cfg = window.mandoModoShow() || {}; return (cfg.ayuda || [["CRUZ", "Moverte"], ["A", "Acción / aceptar"]]).map(([b, t], i) => h(b, t, i === 1)); }
  const juegoDice = window.mandoEstado ? window.mandoEstado() : [];
  const conMira = window.mandoOrigen && window.mandoOrigen()[2];
  return [...juegoDice.slice(0, -2), ...(conMira ? [h("RS", "Apuntar")] : []), ...juegoDice.slice(-2)];
}
function pintarAyuda(dlg) {
  if (!usandoMando) { colocar(ayuda, null, null); return; }
  const modoGuia = dlg || seleccion || (capaAbierta() && !ajustesAbiertos()) ? "completa" : guiaEfectiva();   // en menús siempre completa
  if (modoGuia === "oculta") { colocar(ayuda, null, null); return; }
  const lista = ayudaActual(dlg);
  const firma = JSON.stringify([botonera.id, modoGuia, lista]);
  if (firma !== firmaAyuda) {
    firmaAyuda = firma;
    listaAyuda.replaceChildren(...lista.map(({ b, t, alerta, apagado }) => {
      const li = document.createElement("li");
      li.className = (alerta ? "alerta " : "") + (apagado ? "apagado" : "");
      if (modoGuia === "compacta" && !alerta) li.title = t; else li.append(t);   // compacta: solo iconos (el texto sale al pasar el cursor) salvo lo importante
      b.split("+").forEach(q => li.append(icono(q)));   // («LB+Y» son dos botones)
      return li;
    }));
  }
  const padre = dlg || document.body;
  if (ayuda.parentNode !== padre) padre.appendChild(ayuda);
  ayuda.style.display = "block";
  // En el juego va a la derecha, encima de los botones de abajo. En menús va a un lado de la ventana;
  // si no cabe, en una fila hasta abajo.
  ayuda.classList.remove("mando-ayuda--fila");
  ayuda.classList.toggle("mando-ayuda--compacta", modoGuia === "compacta");
  let w = listaAyuda.offsetWidth;
  const caja = dlg && (dlg.firstElementChild || dlg).getBoundingClientRect();
  const fila = !!dlg && caja.right + w + 24 > innerWidth;
  if (fila) { ayuda.classList.add("mando-ayuda--fila"); w = listaAyuda.offsetWidth; }
  const alto = listaAyuda.offsetHeight;
  colocar(ayuda, padre, fila ? (innerWidth - w) / 2 : innerWidth - w - 14, innerHeight - alto - (!dlg ? 84 : fila ? 4 : 14));
}
// La pista "Hablar con…" del mapa cambia la tecla E por el botón del mando (y regresa al usar el teclado).
function pintarPista() {
  const pie = document.getElementById("pista");               // pelea final: "CLIC O ESPACIO PARA CONTINUAR"
  if (pie) {
    const t = usandoMando ? `PRESIONA ${botonera.A} PARA CONTINUAR` : "CLIC O ESPACIO PARA CONTINUAR";
    if (pie.textContent !== t) pie.textContent = t;
  }
  const k = document.querySelector(".ee-pista kbd");
  if (!k) return;
  const marcaK = usandoMando ? botonera.id : "";                    // solo se redibuja cuando cambia
  if ((k.dataset.mando || "") !== marcaK) {
    k.dataset.mando = marcaK; k.classList.toggle("mando-boton", usandoMando);
    if (usandoMando) k.replaceChildren(icono("X")); else k.textContent = "E";
  }
}

function pintarCursor(dlg) {
  pintarAyuda(dlg);
  pintarPista();
  // Un <dialog> modal tapa todo lo que esté fuera de él: lo flotante tiene que ir dentro.
  const padre = dlg || document.body;
  colocar(marca, padre, cursorVisible ? cursor.x - 9 : null, cursor.y - 9);
  const p = usandoMando && !dlg ? puntoMira : null;
  colocar(mira, padre, p ? p[0] - 17 : null, p ? p[1] - 17 : 0);
  const a = document.activeElement;
  const marcar = usandoMando && !cursorVisible && (dlg ? dlg.contains(a) && a !== dlg : seleccion || capaAbierta()) && a && a.matches(ENFOCABLES);
  if (!marcar) { colocar(marco, padre, null); return; }
  const r = a.getBoundingClientRect();
  marco.style.width = (r.width + 10) + "px"; marco.style.height = (r.height + 10) + "px";
  colocar(marco, padre, r.left - 5, r.top - 5);
}

/* ---------- Navegación de menús ---------- */
const ENFOCABLES = "button, a[href], input, select, textarea, summary, [tabindex]:not([tabindex='-1']):not(canvas)";
function enfocables(raiz) {
  return [...raiz.querySelectorAll(ENFOCABLES)].filter(e => !e.disabled && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden");
}
// El botón más cercano hacia la dirección pedida, según dónde se ve en pantalla.
function vecino(lista, a, dir) {
  const centro = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const [ax, ay] = centro(a), horizontal = dir === "ArrowLeft" || dir === "ArrowRight", signo = (dir === "ArrowDown" || dir === "ArrowRight") ? 1 : -1;
  let mejor = null, menor = Infinity;
  for (const e of lista) {
    if (e === a) continue;
    const [x, y] = centro(e), frente = (horizontal ? x - ax : y - ay) * signo, lado = Math.abs(horizontal ? y - ay : x - ax);
    if (frente < 4) continue;
    const costo = frente + lado * 2.5;
    if (costo < menor) { menor = costo; mejor = e; }
  }
  return mejor;
}
let elegido = null;                     // botón que se eligió con la cruceta
// Al abrir un diálogo el foco suele caer en la ×: pásalo al primer botón útil para que A no lo cierre.
function acomodarFoco(dlg) {
  const a = document.activeElement;
  if (a && a !== dlg && dlg.contains(a) && (a === elegido || !a.matches(".ee-cerrar"))) return;
  const util = enfocables(dlg).find(e => !e.matches(".ee-cerrar"));
  if (util) util.focus({ preventScroll: true, focusVisible: true });
}
function moverFoco(dlg, dir) {
  const a = document.activeElement;
  // En controles deslizantes y listas, izquierda/derecha cambia el valor.
  if (a && dlg.contains(a) && (dir === "ArrowLeft" || dir === "ArrowRight")) {
    const paso = dir === "ArrowRight" ? 1 : -1;
    if (a.type === "range") { paso > 0 ? a.stepUp() : a.stepDown(); a.dispatchEvent(new Event("input", { bubbles: true })); a.dispatchEvent(new Event("change", { bubbles: true })); return; }
    if (a.tagName === "SELECT") { a.selectedIndex = Math.max(0, Math.min(a.options.length - 1, a.selectedIndex + paso)); a.dispatchEvent(new Event("input", { bubbles: true })); a.dispatchEvent(new Event("change", { bubbles: true })); return; }
  }
  const lista = enfocables(dlg);
  if (!lista.length) return;
  const i = lista.indexOf(a), paso = (dir === "ArrowDown" || dir === "ArrowRight") ? 1 : -1;
  // Primero por posición; si no hay nada hacia ese lado, sigue en orden (y da la vuelta).
  const sig = i < 0 ? lista[0] : vecino(lista, a, dir) || lista[(i + paso + lista.length) % lista.length];
  elegido = sig;
  sig.focus({ focusVisible: true });
  sig.scrollIntoView({ block: "nearest", inline: "nearest" });
}
function cerrar(dlg) {
  const x = enfocables(dlg).find(e => e.matches(".ee-cerrar, [data-a='cerrarDlg']"));
  if (x) x.click(); else if (dlg.dispatchEvent(new Event("cancel", { cancelable: true }))) dlg.close();
}
function aceptar(dlg) {
  if (cursorVisible) { pulsarClic(); soltarClic(); return; }
  acomodarFoco(dlg);
  const destino = destinoTeclas();
  if (tecla("keydown", " ", false, destino)) {          // un minijuego usa Espacio: se mantiene mientras dure A
    abajo.set("aceptar", () => tecla("keyup", " ", false, destino));
    return;
  }
  const a = document.activeElement;
  if (a && dlg.contains(a) && a !== dlg) a.click();
  else moverFoco(dlg, "ArrowDown");
}

/* ---------- Bucle principal ---------- */
function leerMando() {
  const mandos = [...navigator.getGamepads()].filter(m => m && m.connected);
  return mandos.find(m => m.mapping === "standard") || mandos[0] || null;
}
function stick(m, i, zona = ZONA_MUERTA) {
  const x = m.axes[i] || 0, y = m.axes[i + 1] || 0, l = Math.hypot(x, y);
  if (l < zona) return { x: 0, y: 0, l: 0 };
  return { x, y, l: Math.min(1, (l - zona) / (1 - zona)) };   // 0 en el borde de la zona muerta, 1 a fondo
}

function moverCursor(der, dt) {
  if (!der.l) return;
  cursorVisible = true;
  const vel = VEL_CURSOR_MIN + (VEL_CURSOR - VEL_CURSOR_MIN) * der.l * der.l;   // curva cuadrática: suave para afinar, veloz a fondo
  const norma = Math.hypot(der.x, der.y) || 1;
  cursor.x = Math.max(0, Math.min(innerWidth - 1, cursor.x + der.x / norma * vel * dt));
  cursor.y = Math.max(0, Math.min(innerHeight - 1, cursor.y + der.y / norma * vel * dt));
  puntero("pointermove", arrastrando || elementoEn(cursor.x, cursor.y), cursor.x, cursor.y);
}

// Disparar = mantener el clic del "mouse virtual" sobre la mira (el juego ya no dispara con F).
function mantenerDisparo(activo) {
  if (activo && !abajo.has("disparo")) {
    const lienzo = document.querySelector(".ee-lienzo") || document.getElementById("lienzo");
    if (!lienzo || !puntoApuntado) return;
    const [x, y] = puntoApuntado;
    puntero("pointerdown", lienzo, x, y);
    abajo.set("disparo", () => puntero("pointerup", lienzo, ...puntoApuntado));
  } else if (!activo) soltar("disparo");
}

// Asistencia de mira: si hay un enemigo casi en la dirección que señalas, la mira se pega a él (el juego informa dónde están con window.mandoObjetivos).
function imantar(vx, vy, ox, oy, x, y) {
  if (!AJ.asistencia || !window.mandoObjetivos) return [x, y];
  const ang0 = Math.atan2(vy, vx);
  let mejor = null, costo = Infinity;
  for (const [tx, ty] of window.mandoObjetivos()) {
    const dx = tx - ox, dy = ty - oy, d = Math.hypot(dx, dy);
    if (d < 24 || d > AYUDA_ALCANCE) continue;
    let da = Math.abs(Math.atan2(dy, dx) - ang0); if (da > Math.PI) da = 2 * Math.PI - da;
    if (da > AYUDA_CONO) continue;
    const c = da * 400 + d * 0.25;                        // pesa más estar bien alineado que estar cerca
    if (c < costo) { costo = c; mejor = [tx, ty]; }
  }
  return mejor || [x, y];
}
// Apunta moviendo un "mouse virtual" alrededor del personaje, hacia donde señala el stick derecho.
function apuntar(der) {
  if (der.l) mirando = { x: der.x, y: der.y };
  const v = mirando || moviendo, l = Math.hypot(v.x, v.y) || 1;
  const lienzo = document.querySelector(".ee-lienzo") || document.getElementById("lienzo");
  if (!lienzo) return;
  if (!window.mandoOrigen) return;
  const [ox, oy, visible, alto] = window.mandoOrigen();             // la cámara no siempre te centra
  let x = ox + v.x / l * RADIO_MIRA, y = oy + v.y / l * RADIO_MIRA;
  [x, y] = imantar(v.x, v.y, ox, oy, x, y);
  puntoApuntado = [x, y];
  puntero("pointermove", lienzo, x, y, { buttons: abajo.has("disparo") ? 1 : 0 });
  puntoMira = visible ? [x, y + alto] : null;
}

// Direcciones en menús (cruceta o stick izquierdo), con repetición al mantener.
function direccion(pulsado, izq, ahora) {
  const dir = pulsado(B.ARRIBA) || izq.y < -0.6 ? "ArrowUp" : pulsado(B.ABAJO) || izq.y > 0.6 ? "ArrowDown"
    : pulsado(B.IZQ) || izq.x < -0.6 ? "ArrowLeft" : pulsado(B.DER) || izq.x > 0.6 ? "ArrowRight" : null;
  if (dir !== repetirDir || (dir && ahora >= repetirEn)) {
    repetirEn = ahora + (dir !== repetirDir ? REPETIR_PRIMERA : REPETIR);
    repetirDir = dir;
    return dir;
  }
  return null;
}

function menu(m, dlg, pulsado, nuevo, izq, der, dt, ahora) {
  const piano = !!dlg.querySelector("[data-dif]");
  const pingpong = !!dlg.querySelector(".ee-pp-lienzo");     // la pala se mueve MIENTRAS la tecla siga abajo (no a toques)
  const dir = pingpong ? null : direccion(pulsado, izq, ahora);
  if (pingpong) {
    mantener("ppizq", pulsado(B.IZQ) || izq.x < -0.25 || der.x < -0.25, "ArrowLeft");
    mantener("ppder", pulsado(B.DER) || izq.x > 0.25 || der.x > 0.25, "ArrowRight");
    cursorVisible = false;
  }
  if (dir) {
    cursorVisible = false;
    const usada = tecla("keydown", dir);
    tecla("keyup", dir);
    if (!usada) moverFoco(dlg, dir);
  }
  if (piano) {
    [[B.LT, "d"], [B.LB, "f"], [B.RB, "j"], [B.RT, "k"]].forEach(([i, k]) => mantener("piano" + k, pulsado(i), k));
  } else {
    if (nuevo(B.RT)) { cursorVisible = true; pulsarClic(); }
    if (!pulsado(B.RT)) soltarClic();
  }
  if (!pingpong) moverCursor(der, dt);
  if (!cursorVisible) acomodarFoco(dlg);
  if (nuevo(B.A)) aceptar(dlg);
  if (!pulsado(B.A)) soltar("aceptar");
  if (nuevo(B.B)) cerrar(dlg);
}

/* ---------- Elegir botones de la pantalla (Select / Back / Share) ---------- */
const botonAjustes = () => document.getElementById("btnAjustes") || document.getElementById("bAjustes");
// Pantallas de la barbería que tapan el juego (inicio, final y diálogo de JP): se manejan eligiendo sus botones.
const capaAbierta = () => enBarberia ? document.querySelector(".capa:not([hidden]), .dialogo:not([hidden])") : null;
const ajustesAbiertos = () => { const p = document.getElementById("panelAjustes"); return !!p && !p.hidden; };
function entrarSeleccion() {
  const lista = enfocables(document);
  if (!lista.length) return;
  seleccion = true; cursorForzado = false; cursorVisible = false;
  // Empieza en la barra de controles del mapa (no en un enlace que te saque del juego sin querer).
  if (!lista.includes(elegido)) elegido = lista.find(e => e.matches(".ee-controles [data-a='menu']")) || lista.find(e => e.tagName !== "A") || lista[0];
  elegido.focus({ preventScroll: true, focusVisible: true });
}
function salirSeleccion() {
  seleccion = false;
  if (ajustesAbiertos()) botonAjustes().click();
  document.activeElement?.blur?.();
  document.querySelector(".ee-lienzo")?.focus({ preventScroll: true });
}
function elegir(pulsado, nuevo, izq, ahora) {
  const capa = ajustesAbiertos() ? null : capaAbierta();
  if (capa) {                           // Start abre los ajustes también desde estas pantallas
    if (nuevo(B.START)) { botonAjustes().click(); elegido = enfocables(document.getElementById("panelAjustes"))[0]; entrarSeleccion(); return; }
  } else if (nuevo(B.SELECT) || nuevo(B.B) || ((enPelea || enBarberia) && nuevo(B.START))) { salirSeleccion(); return; }
  const lista = enfocables(capa || document);
  if (!lista.length) { salirSeleccion(); return; }
  if (!lista.includes(document.activeElement)) { elegido = lista[0]; elegido.focus({ focusVisible: true }); }   // el botón desapareció
  const dir = direccion(pulsado, izq, ahora);
  if (dir) moverFoco(capa || document.body, dir);
  if (nuevo(B.A)) document.activeElement?.click();
  if (seleccion && !capa) {             // ajustes del mando (solo en "elegir botones", para no estorbar al jugar)
    if (nuevo(B.Y)) { AJ.guia = MODOS_GUIA[(MODOS_GUIA.indexOf(AJ.guia) + 1) % MODOS_GUIA.length]; guardarAj(); }
    if (nuevo(B.X)) { AJ.asistencia = !AJ.asistencia; guardarAj(); }
    if (nuevo(B.RB)) { AJ.vibrar = !AJ.vibrar; guardarAj(); window.mandoVibrar(120, 0.5, 0.5); }
  }
}

// Duelo de baile: las flechas van en la cruceta, en el stick (un solo eje a la vez) y en los botones en rombo (X ← · A ↓ · Y ↑ · B →).
function juegoBaile(pulsado, nuevo, izq) {
  const est = window.mandoModoBaile();
  const toque = k => { tecla("keydown", k); tecla("keyup", k); };
  if (est === "jugando" || est === "finale") {
    const horiz = Math.abs(izq.x) >= Math.abs(izq.y);
    mantener("bIzq", pulsado(B.IZQ) || pulsado(B.X) || (horiz && izq.x < -0.55), "ArrowLeft");
    mantener("bAba", pulsado(B.ABAJO) || pulsado(B.A) || (!horiz && izq.y > 0.55), "ArrowDown");
    mantener("bArr", pulsado(B.ARRIBA) || pulsado(B.Y) || (!horiz && izq.y < -0.55), "ArrowUp");
    mantener("bDer", pulsado(B.DER) || pulsado(B.B) || (horiz && izq.x > 0.55), "ArrowRight");
    mantener("bPose", pulsado(B.LB) || pulsado(B.RB) || pulsado(B.LT) || pulsado(B.RT), " ");
  } else {
    ["bIzq", "bAba", "bArr", "bDer", "bPose"].forEach(soltar);
    if (est === "menu") { if (nuevo(B.A) || nuevo(B.START)) toque("Enter"); if (nuevo(B.Y)) toque("p"); }
    if (est === "fin") {
      if (nuevo(B.A)) toque("Enter");
      if (nuevo(B.X)) toque("r");
      if (nuevo(B.B)) toque("Escape");
    }
  }
}

// PugBerto Show y sus minijuegos: la cruceta y el stick son las flechas; A = Espacio; Start = Enter; Select = H (controles).
function juegoShow(pulsado, nuevo, izq) {
  const cfg = window.mandoModoShow() || {}, extra = cfg.teclas || {};
  mantener("sArr", pulsado(B.ARRIBA) || izq.y < -0.5, "ArrowUp");
  mantener("sAba", pulsado(B.ABAJO) || izq.y > 0.5, "ArrowDown");
  mantener("sIzq", pulsado(B.IZQ) || izq.x < -0.5, "ArrowLeft");
  mantener("sDer", pulsado(B.DER) || izq.x > 0.5, "ArrowRight");
  mantener("sA", pulsado(B.A), extra.A || " ");
  mantener("sStart", pulsado(B.START), extra.START || "Enter");
  mantener("sSel", pulsado(B.SELECT), extra.SELECT || "h");
  ["B", "X", "Y", "LB", "RB", "LT", "RT", "L3", "R3"].forEach(n => { if (extra[n]) mantener("s" + n, pulsado(B[n]), extra[n]); else soltar("s" + n); });
}
window.mandoActivo = () => usandoMando;

function juego(m, pulsado, nuevo, izq, der, dt) {
  if (enBaile) { juegoBaile(pulsado, nuevo, izq); return; }
  if (enShow) { juegoShow(pulsado, nuevo, izq); return; }
  if (nuevo(B.SELECT)) { entrarSeleccion(); return; }
  mantener("arriba", pulsado(B.ARRIBA) || izq.y < -0.4, "w");
  mantener("abajo", pulsado(B.ABAJO) || izq.y > 0.4, "s");
  mantener("izq", pulsado(B.IZQ) || izq.x < -0.4, "a");
  mantener("der", pulsado(B.DER) || izq.x > 0.4, "d");
  const dx = (abajo.has("der") ? 1 : 0) - (abajo.has("izq") ? 1 : 0), dy = (abajo.has("abajo") ? 1 : 0) - (abajo.has("arriba") ? 1 : 0);
  if (dx || dy) moviendo = { x: dx, y: dy };

  if (cursorForzado) {                  // cursor para botones de la pantalla
    puntoMira = null;
    moverCursor(der, dt);
    if (nuevo(B.RT)) pulsarClic();
    if (!pulsado(B.RT)) soltarClic();
    mantenerDisparo(false);
  } else {
    cursorVisible = false;
    apuntar(der);
    // Solo si el juego dice que ahora se puede disparar (sin arma, un clic en el mapa te haría caminar).
    mantenerDisparo(pulsado(B.RT) && !!window.mandoEstado?.().some(o => o.b === "RT"));
  }
  mantener("rayo", pulsado(B.LT), "p");
  mantener("correr", pulsado(B.LB), "Shift");
  mantener("a", pulsado(B.A), " ");
  const hackeando = enBarberia && !!window.mandoHackeando?.();
  const conLB = b => pulsado(B.LB) && !!window.mandoEstado?.().some(o => o.b === "LB+" + b);   // 🌳 poderes del kardex: LB + X / Y / B
  if (enBarberia) {                     // X inicia el hackeo; mientras dura, X Y B son 1 2 3
    mantener("x", pulsado(B.X), hackeando ? "1" : "q");
    if (nuevo(B.Y) && (hackeando || conLB("Y"))) mantener("y", true, hackeando ? "2" : "x"); else if (!pulsado(B.Y)) soltar("y");
  } else {
    if (nuevo(B.X)) mantener("x", true, conLB("X") ? "q" : "e"); else if (!pulsado(B.X)) soltar("x");
    if (nuevo(B.Y)) mantener("y", true, conLB("Y") ? "x" : "g"); else if (!pulsado(B.Y)) soltar("y");
  }
  mantener("l3", pulsado(B.L3), "f");
  mantener("rb", pulsado(B.RB), "r");
  mantener("r3", pulsado(B.R3), "c");
  // B: la tecla se decide al presionarlo y se mantiene hasta soltarlo.
  if (nuevo(B.B)) {
    const hayParry = !!window.mandoEstado?.().some(o => o.b === "B" && o.t.includes("¡PARRY!"));
    const tec = enPelea ? (hayParry ? "q" : conLB("B") ? "z" : "v") : enBarberia ? (hackeando ? "3" : conLB("B") ? "z" : "v")
      : window.mandoEstado?.().some(o => o.b === "B" && o.t === "Cerrar detalle") ? "Escape" : conLB("B") ? "z" : "v";
    mantener("b", true, tec);
  } else if (!pulsado(B.B)) soltar("b");
  if (enPelea || enBarberia) {
    if (nuevo(B.START)) {
      botonAjustes()?.click();
      if (ajustesAbiertos()) { elegido = enfocables(document.getElementById("panelAjustes"))[0]; entrarSeleccion(); }
    }
  } else if (nuevo(B.START)) { cursorForzado = !cursorForzado; cursorVisible = cursorForzado; }
}

let modoAntes = "juego", cuentaGuardado = 0;
let esperarSoltar = new Set();          // botones ya presionados al abrir o cerrar un menú: se ignoran hasta soltarlos

function cuadro(ahora) {
  requestAnimationFrame(cuadro);
  const dt = Math.min(0.05, (ahora - ultimo) / 1000); ultimo = ahora;
  const m = leerMando();
  if (!m || document.hidden) { if (usandoMando) { soltarTodo(); usandoMando = false; cursorVisible = false; seleccion = false; pintarCursor(null); } return; }

  const botones = m.buttons.map(b => b.pressed || b.value > 0.5);
  const izq = stick(m, 0), der = stick(m, 2, ZONA_MUERTA_MIRA);
  const activo = botones.some(Boolean) || izq.l > 0 || der.l > 0;
  botonera = detectarBotonera(m.id || "");
  if (!usandoMando) {
    if (!activo) return;                // no interfiere con teclado/ratón hasta que toques el mando
    usandoMando = true;
  }

  let dlg = dialogoAbierto();
  if (dlg) seleccion = false;           // los diálogos ya se manejan solos
  const modo = dlg ? "menu" : seleccion || capaAbierta() ? "seleccion" : "juego";
  if (modo !== modoAntes) {             // cambió de modo: suelta todo para que no queden teclas pegadas
    modoAntes = modo;
    puntoMira = null;
    soltarTodo();
    cursorForzado = false; cursorVisible = false; repetirDir = null;
    if (dlg) { const r = dlg.getBoundingClientRect(); cursor = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    esperarSoltar = new Set(botones.map((p, i) => p ? i : -1).filter(i => i >= 0));
  }
  esperarSoltar.forEach(i => { if (!botones[i]) esperarSoltar.delete(i); });

  if (modo === "juego" || dlg) { AJ.minutos += dt / 60; if (++cuentaGuardado >= 900) { cuentaGuardado = 0; guardarAj(); } }   // guarda cada ~15 s
  const pulsado = i => !!botones[i] && !esperarSoltar.has(i);
  const nuevo = i => pulsado(i) && !antes[i];
  if (dlg) menu(m, dlg, pulsado, nuevo, izq, der, dt, ahora);
  else if (modo === "seleccion") elegir(pulsado, nuevo, izq, ahora);
  else juego(m, pulsado, nuevo, izq, der, dt);
  antes = botones;
  pintarCursor(dialogoAbierto());
}

// Si usas el mouse o el teclado de verdad, el mando deja de apuntar hasta que lo vuelvas a tocar.
function cederControl(ev) {
  if (!ev.isTrusted || !usandoMando) return;
  const m = leerMando();
  if (m && (m.buttons.some(b => b.pressed) || stick(m, 0).l || stick(m, 2, ZONA_MUERTA_MIRA).l)) return;
  soltarTodo(); usandoMando = false; cursorVisible = false; cursorForzado = false; seleccion = false; pintarCursor(null);
}
["pointermove", "pointerdown", "keydown"].forEach(t => addEventListener(t, cederControl, true));
addEventListener("blur", soltarTodo);
addEventListener("gamepaddisconnected", soltarTodo);

// Aviso para quien edite el juego: si una página perdió sus ganchos tras un merge, se nota en la consola en vez de fallar en silencio.
addEventListener("load", () => setTimeout(() => {
  const falta = [];
  if (!enBaile && !enShow && !window.mandoEstado) falta.push("mandoEstado");
  if (!enBaile && !enShow && !window.mandoOrigen) falta.push("mandoOrigen");
  if (falta.length) console.warn(`[mando.js] Esta página no define window.${falta.join(" ni window.")}: la guía de botones y la mira no van a funcionar. ¿Se perdió en un merge?`);
}, 1500));

requestAnimationFrame(cuadro);
})();