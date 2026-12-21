/* 💼 LAS CHAMBAS DE MEDIO TIEMPO: un turno al día en el Loxo, en El Cremas y en la barbería de JP.
     Los minijuegos de la caja y de la barra están en mini.js; el de cortar pelo es el de siempre. Va ANTES de mapa.js.
     ►► PUESTOS: turnos que llevas → cómo te dicen y cuánto más te pagan. TRABAJOS: por cliente bien atendido, lo que te quitan por cada mal y el tope del turno. */
(function (global) {
  "use strict";
  const CLAVE = "espacio.chamba.v1", PUESTOS = [[0, "En prueba", 1], [3, "De planta", 1.2], [8, "Empleado del mes", 1.4]];
  const TRABAJOS = {
    loxo: { de: "npc-oxxo", n: "Loxo", juego: "loxo", base: 30, bien: 16, mal: 8, tope: 170, dice: ["¿Quieres turno? La caja 2 nunca abre. La 1 es tuya.", "Cobras, das el cambio exacto y no preguntas por el microondas."], fin: [["Faltan como cuarenta pesos en la caja. Yo no vi nada."], ["Bien. Nadie gritó. Eso aquí es un récord."], ["¡¿Cero errores?! ¿Seguro que eres humano?"]] },
    cremas: { de: "npc-creamio", n: "El Cremas", juego: "cremas", base: 30, bien: 20, mal: 8, tope: 180, dice: ["¿Buscas chamba? Necesito a alguien en la barra.", "El orden de la comanda es sagrado. Si le echas las chispas antes, alguien llora."], fin: [["Le pusiste hielo a un café caliente. Hubo testigos."], ["Salieron casi todos. El del moka regresó, pero a dar las gracias."], ["Perfecto. Te ganaste el mandil limpio."]] },
    barberia: { de: "npc-jp-barbero", n: "LIONS BARBER SHOP", dice: ["¿Quieres chambear, hermano? Tengo un cliente y ya me duele la muñeca.", "Si queda bien, cobras. Si queda mal, se le regala un gorro."], paga: 120 },
  };
  function crear(api) {
    const est = Object.assign({ n: {}, dia: {}, total: 0 }, api.leer(CLAVE, null) || {}), guarda = () => api.escribir(CLAVE, est), por = id => Object.keys(TRABAJOS).find(k => TRABAJOS[k].de === id), puesto = k => PUESTOS.filter(p => (est.n[k] || 0) >= p[0]).pop(), libre = k => est.dia[k] !== api.dia();
    const di = (k, paginas, botones = []) => { const n = api.npc(TRABAJOS[k].de); api.dialogo({ nombre: k === "barberia" ? "JP" : n.nombre, apariencia: n.apariencia, paginas, botones: [...botones, ...(botones.length ? [{ texto: "Ahorita no", accion: "cerrarDlg" }] : [])] }); };
    const boton = id => { const k = por(id); return k ? `<button type="button" class="ee-btn ee-btn--sec" data-a="chamba" data-id="pide|${k}">${libre(k) ? "Pedir turno" : "Hoy ya trabajaste"}</button>` : ""; };
    function platica(o) { if (o.npcId !== "npc-jp-barbero" || api.sinJP()) return null; const l = o.botones || []; return { ...o, botones: [...l.filter(b => b.accion !== "cerrarDlg"), { texto: libre("barberia") ? "¿Tienes chamba?" : "¿Otro corte?", accion: "chamba", id: "pide|barberia" }, { texto: "Adiós", accion: "cerrarDlg" }] }; }
    function pide(k) {
      const T = TRABAJOS[k], p = puesto(k), n = est.n[k] || 0, s = PUESTOS[PUESTOS.indexOf(p) + 1], h = api.hora(); api.cierra(); if (!libre(k)) return di(k, [["Por hoy ya. Regresa mañana, que la ley dice que hay que dormir.", "¿Otra vez? Ve a tu casa. Mañana hay más."][n % 2]]); if (h < 7 || h >= 21) return di(k, ["A esta hora ya no hay turnos. De siete de la mañana a nueve de la noche."]);
      di(k, [...T.dice, [`Puesto: ${p[1]} · Llevas ${n} ${n === 1 ? "turno" : "turnos"}`, k === "barberia" ? `Pagan: $${Math.round(T.paga * p[2])} por corte bien hecho` : `Pagan: $${Math.round(T.base * p[2])} más $${Math.round(T.bien * p[2])} por cliente bien atendido`, ...(s ? [`Con ${s[0]} turnos te suben a: ${s[1]}`] : [])]], [{ texto: "Empezar el turno", accion: "chamba", id: "entra|" + k }]);
    }
    function cobra(k, $, pag, sinTurno) { const antes = puesto(k); est.dia[k] = api.dia(); if (!sinTurno) est.n[k] = (est.n[k] || 0) + 1; est.total += $; guarda(); if ($) { api.gana($); api.son("ficha"); } const p = puesto(k), sube = p !== antes; di(k, [...pag, [`(Te pagaron $${$}.${sube ? ` ¡Te subieron a «${p[1]}»!` : ""})`], ...(sube && p[0] === 8 ? ["*Pusieron tu foto junto a la puerta. Saliste parpadeando.*"] : [])]); }
    function entra(k) {
      const T = TRABAJOS[k], x = puesto(k)[2]; if (!libre(k)) return; api.cierra(); if (k === "barberia") return api.corte(ok => setTimeout(() => cobra(k, ok ? Math.round(T.paga * x) : 20, ok ? ["Mira nomás ese degradado. Con todo respeto: estoy orgulloso.", "El cliente dice que va a regresar. Nadie dice eso."] : ["…Le vamos a regalar el gorro, hermano.", "Toma, para tu camión. La próxima sale."]), 60));
      const paga = j => Math.max(10, Math.round((Math.min(T.tope, T.base + (j.bien || 0) * T.bien) - (j.mal || 0) * T.mal) * x));   // (los errores se descuentan después del tope) let fin = null;
      api.mini().juega(T.juego, { unaVez: true, titulo: `TURNO EN ${T.n.toUpperCase()}`, resumen: (p, j) => { fin = j; return `Bien atendidos: ${j.bien || 0}. Con errores: ${j.mal || 0}. Te tocan $${paga(j)}.`; }, alTerminar: (p, j) => setTimeout(() => { if (p == null) return di(k, ["¿Te vas a medio turno? Bueno. Ahí cuando quieras, pero en serio."]); j = fin || j; const b = j.bien || 0, m = j.mal || 0; cobra(k, paga(j), T.fin[b >= 5 && !m ? 2 : b > m ? 1 : 0]); }, 60) });
    }
    const accion = id => { const [q, k] = id.split("|"); if (q === "pide") pide(k); else if (q === "entra") entra(k); };
    return { boton, platica, accion, est, puesto, pide, entra };
  }
  global.Chamba = { TRABAJOS, PUESTOS, crear };
})(typeof window !== "undefined" ? window : globalThis);
