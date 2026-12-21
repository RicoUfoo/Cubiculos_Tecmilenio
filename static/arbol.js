/* 🌳 EL KARDEX: el árbol de habilidades (aparte de los accesorios). Va DESPUÉS de arbol-arte.js y arbol-poderes.js y ANTES de mapa.js.
     · MATERIAS: todo lo que se puede aprender. Para agregar una: ponla en su carrera con [id, t, off, padre, tamaño, nombre, icono, texto, números].
         t: qué tan lejos del tronco va (0 a 1) · off: qué tanto se sale de la rama · tamaño: 1 chica, 2 mediana, 3 grande, 4 título de la carrera.
         números: los que suman solos (ver «suma» abajo). Lo demás lo hace arbol-poderes.js preguntando tiene("id").
     · COSTO: cuánto cuesta cada tamaño.   · CREDITOS: de dónde salen los créditos (se cuentan solos: las partidas viejas ya traen los suyos).
     · Solo se puede mover en tu casa, en el cuarto del árbol. En otro lado (menú o tecla K) nomás se ve. */
(function (global) {
  "use strict";
  const CLAVE = "espacio.kardex.v1", CLAVE_FX = "espacio.kardexFx.v1", W = 2600, H = 1450, TAU = Math.PI * 2, FX = { x0: -0.36 * W, x1: 1.36 * W, y0: -0.48 * H, y1: 1.12 * H };   // FX: hasta dónde llega el paisaje (más grande que el árbol, para poder alejarse y recorrerlo)
  const COSTO = { 1: { cr: 1, dinero: 25 }, 2: { cr: 2, dinero: 60 }, 3: { cr: 3, dinero: 130, semen: 1 }, 4: { cr: 5, dinero: 350, semen: 2, pez: "raro" }, 5: { cr: 8, dinero: 900, chatarra: 2, pez: "legendario" } };
  const CREDITOS = { inicio: 4, misiones: 4, jefes: 5, logros: 2, noches: 1 };
  const RADIO = { 1: 27, 2: 35, 3: 46, 4: 60, 5: 84 }, RANGO = ["", "MATERIA", "MATERIA PESADA", "ESPECIALIDAD", "TÍTULO", "EL BUENO"];

  const CARRERAS = {
    ef: { n: "Educación Física", r: "I", col: "#ff8a2a", c: [[1250, 835], [760, 905], [90, 690]], lema: "Que no te alcancen" },
    nu: { n: "Nutrición", r: "II", col: "#35d07f", c: [[1255, 690], [900, 400], [215, 300]], lema: "Aguantar de todo" },
    li: { n: "Liderazgo", r: "III", col: "#ffc933", c: [[1300, 610], [1300, 350], [1300, 70]], lema: "Que te sigan" },
    co: { n: "Ciencias Ocultas", r: "IV", col: "#b07bff", c: [[1345, 690], [1700, 400], [2385, 300]], lema: "No preguntes" },
    in: { n: "Ingeniería", r: "V", col: "#3ea2ff", c: [[1350, 835], [1840, 905], [2510, 690]], lema: "Pegar más fuerte" },
    ad: { n: "Administración", r: "VI", col: "#19d3c5", c: [[1338, 1010], [1800, 1200], [2490, 1070]], lema: "El dinero sí compra" },
    am: { n: "Artes Marciales", r: "VII", col: "#ff3b5f", c: [[1262, 1010], [800, 1200], [110, 1070]], lema: "Filo Carmesí" },
  };
  const MATERIAS = {
    ef: [
      ["ef1", .2, 0, "cred", 1, "Calentamiento", "tenis", "Caminas y corres 8 % más rápido.", { vel: .08 }],
      ["ef2", .31, -108, "ef1", 1, "Impulso", "dash", "Tu dash llega 12 % más lejos.", { dashLejos: .12 }],
      ["ef3", .31, 108, "ef1", 1, "Estiramiento", "reloj", "Tu dash se recarga 12 % más rápido.", { dashCd: .12 }],
      ["ef4", .36, 0, "ef1", 2, "Sprint", "correr", "Caminas 5 % más rápido y con Shift corres otro 15 %.", { vel: .05, sprint: .15 }],
      ["ef5", .52, 0, "ef4", 3, "Doble dash", "doble", "Guardas DOS dashes: puedes echarte dos seguidos."],
      ["ef6", .46, -130, "ef4", 3, "Esquive perfecto", "ojo", "Si atraviesas un ataque con el dash, el tiempo se pone lento y pegas 30 % más por 3 segundos."],
      ["ef7", .6, -118, "ef6", 1, "Reflejos", "paciencia", "El tiempo lento del esquive perfecto dura 50 % más."],
      ["ef8", .5, -240, "ef6", 2, "Contragolpe", "puno", "Después de un esquive perfecto, tu siguiente golpe pega 150 % más."],
      ["ef9", .46, 130, "ef4", 2, "Tacleada", "choque", "Tu dash le pega 40 de daño a quien atravieses."],
      ["ef10", .6, 126, "ef9", 3, "Estela de fuego", "fuego", "Tu dash deja lumbre en el piso: quema a los enemigos que la pisen."],
      ["ef11", .67, 0, "ef5", 2, "Inercia", "viento", "Después de un dash vas 25 % más rápido por 1.5 segundos."],
      ["ef12", .75, 118, "ef11", 1, "Piernas de acero", "pierna", "8 % más rápido y recibes 3 % menos daño.", { vel: .08, def: .03 }],
      ["ef13", .79, -112, "ef11", 2, "Maratón", "ruta", "Mientras te mueves te curas 40 % más rápido."],
      ["ef14", .96, 0, "ef11", 4, "SIN FRENOS", "infinito", "Un dash más guardado (tres en total). Cada dash le quita 1.5 segundos al teletransporte y a la raqueta."],
    ],
    nu: [
      ["nu1", .2, 0, "cred", 1, "Desayuno", "huevo", "+10 de vida máxima.", { vida: 10 }],
      ["nu2", .31, -108, "nu1", 1, "Proteína", "pulso", "+15 de vida máxima.", { vida: 15 }],
      ["nu3", .31, 108, "nu1", 1, "Suero", "gota", "Te curas solo 15 % más rápido.", { regen: .15 }],
      ["nu4", .36, 0, "nu1", 2, "Hueso duro", "hueso", "Recibes 4 % menos daño y +5 de vida.", { def: .04, vida: 5 }],
      ["nu5", .52, 0, "nu4", 3, "Recalentado", "torta", "La Torta de La Aglomeración se recarga 15 % más rápido.", { tortaCd: .15 }],
      ["nu6", .46, -130, "nu4", 2, "Provecho", "mas", "Pegar recarga tu torta: 1 segundo menos por cada 200 de daño, hasta 10 segundos por torta."],
      ["nu7", .6, -120, "nu6", 2, "Salsa de la que pica", "chile", "Después de comerte la torta pegas 40 % más por 8 segundos."],
      ["nu8", .46, 130, "nu4", 2, "Segundo aire", "alas", "Con menos de un cuarto de vida te curas el TRIPLE de rápido."],
      ["nu9", .6, 126, "nu8", 3, "Panza llena", "escudoMas", "Con la vida al máximo se te hace un escudo que aguanta hasta 30 de daño."],
      ["nu10", .67, 0, "nu5", 1, "Caldo de pollo", "caldo", "Recibes 5 % menos daño.", { def: .05 }],
      ["nu11", .75, 118, "nu10", 1, "Buena digestión", "manzana", "Lo que comes te dura 50 % más.", { comida: .5 }],
      ["nu12", .79, -112, "nu10", 2, "Estómago de hierro", "veneno", "La comida del Loxo ya no te envenena. Nunca."],
      ["nu13", .83, 0, "nu10", 1, "Bulto", "corazon", "+20 de vida máxima.", { vida: 20 }],
      ["nu14", .99, 0, "nu13", 4, "EXTRAORDINARIO", "corazon", "Segunda vuelta: si te quedas sin vida, te levantas con la mitad. Una vez cada 3 minutos."],
    ],
    li: [
      ["li1", .13, 0, "titulo", 1, "Echarle ganas", "mega", "Tu moral sube 25 % más rápido.", { moral: .25 }],
      ["li2", .23, -135, "li1", 3, "Autoestima", "estrella", "Cuando te pegan, tu moral baja a la MITAD en vez de a cero."],
      ["li3", .23, 135, "li1", 2, "En racha", "racha", "Cada golpe seguido sin que te toquen: +1 % de daño (hasta 20 %)."],
      ["li4", .33, 0, "li1", 2, "Contagio", "grupo", "Con la moral arriba de 80 % pegas 10 % más."],
      ["li5", .27, -280, "li2", 3, "De regresada", "vuelta", "Si pegas en los 3 segundos después de que te dieron, recuperas parte de la vida que perdiste (35 %)."],
      ["li6", .44, -385, "li5", 1, "Con coraje", "puno", "De regresada recupera hasta 55 %."],
      ["li7", .27, 280, "li3", 1, "Imparable", "combo", "La racha llega hasta 35 %."],
      ["li8", .45, -175, "li4", 3, "PORRA", "mega", "Tecla Z: gastas 60 de moral y por 6 segundos pegas 30 % más y corres 20 % más. Recarga: 25 s."],
      ["li9", .45, 175, "li4", 3, "Becario", "becario", "Un becario te sigue y le dispara a los enemigos. No le pagas."],
      ["li10", .44, 385, "li9", 1, "Con contrato", "contrato", "Tu becario dispara el doble de rápido."],
      ["li11", .56, 0, "li4", 1, "Voz de mando", "mega", "Tu moral sube 35 % más rápido.", { moral: .35 }],
      ["li12", .66, 190, "li9", 2, "Jefe de grupo", "grupo", "Llega otro becario. Ya son dos."],
      ["li13", .66, -190, "li8", 1, "Ánimo, banda", "corazon", "La porra también te cura 25 de vida."],
      ["li14", .86, 0, "li11", 4, "LÍDER NATO", "corona", "Tu moral normal llega hasta 150 %: te curas 50 % más rápido todo el tiempo."],
    ],
    co: [
      ["co1", .2, 0, "cred", 1, "Ouija", "ouija", "Verity pega 20 % más.", { verity: .2 }],
      ["co2", .31, -108, "co1", 2, "Veneno", "frasco", "Tus golpes envenenan 1 de cada 5 veces: 8 de daño por segundo durante 4 segundos."],
      ["co3", .31, 108, "co1", 1, "Desaparecer", "fantasma", "El teletransporte se recarga 20 % más rápido.", { tpCd: .2 }],
      ["co4", .36, 0, "co1", 3, "Mal de ojo", "mal", "Pégale 5 veces seguidas al mismo enemigo y queda marcado 6 segundos: TODO le pega 15 % más."],
      ["co5", .46, -132, "co4", 1, "Veneno del bueno", "veneno", "El veneno pega el doble."],
      ["co6", .52, 0, "co4", 2, "Parry con intereses", "raqueta", "Cada parry de raqueta le regresa 120 de daño al más cercano y te cura 10."],
      ["co7", .46, 132, "co4", 2, "Salida explosiva", "boom", "Al teletransportarte, donde estabas explota: 70 de daño."],
      ["co8", .6, 126, "co7", 3, "Otro portal", "portal", "Un teletransporte más guardado."],
      ["co9", .6, -120, "co6", 1, "Muñeca", "raqueta", "La raqueta se recarga 35 % más rápido.", { raqCd: .35 }],
      ["co10", .51, -242, "co5", 1, "Buen ojo", "ojo", "Tienes 60 % más tiempo para atinarle al parry.", { raqVent: .6 }],
      ["co11", .67, 0, "co6", 2, "Verity despierta", "fantasma", "Verity dispara 50 % más seguido.", { verCad: .5 }],
      ["co12", .75, 118, "co11", 1, "Verity enojada", "diablo", "Verity pega 45 % más.", { verity: .45 }],
      ["co13", .79, -112, "co11", 3, "Contrato con El Diablo", "contrato", "Pegas 18 % más… pero tienes 10 de vida menos. Firmaste tú.", { dano: .18, vida: -10 }],
      ["co14", .84, 0, "co11", 1, "Mal de ojo pesado", "mal", "La marca dura el doble."],
      ["co15", .99, 0, "co14", 4, "DOMINIO: EL SALÓN DE CLASES", "dominio", "Tu ataque definitivo (X) deja un dominio 7 segundos: adentro te curas y los enemigos reciben 25 % más. Si no tienes Examen Final, X abre solo el dominio."],
    ],
    in: [
      ["in1", .2, 0, "cred", 1, "Puntería", "mira", "Pegas 4 % más.", { dano: .04 }],
      ["in2", .31, -108, "in1", 1, "Cañón largo", "bala", "Tus balas van 15 % más rápido y llegan 30 % más lejos.", { velBala: .15, lejos: .3 }],
      ["in3", .31, 108, "in1", 1, "Gatillo flojo", "cargador", "Atacas 7 % más rápido.", { cad: .07 }],
      ["in4", .36, 0, "in1", 2, "Crítico", "critico", "Tus golpes tienen 8 % de probabilidad de pegar doble.", { crit: .08 }],
      ["in5", .52, 0, "in4", 3, "Corto circuito", "circuito", "Cada 12 golpes sale un rayo que le pega 45 a los 3 enemigos más cercanos."],
      ["in6", .46, -132, "in4", 3, "Primer tiro", "paciencia", "Si llevas más de 1 segundo sin atacar, tu siguiente disparo o corte pega 150 % más."],
      ["in7", .6, -120, "in6", 2, "Punto débil", "craneo", "Los enemigos con menos del 30 % de vida reciben 15 % más."],
      ["in8", .51, -242, "in6", 2, "Cambio rápido", "cambio", "Tecla Q: cambias de arma al instante y el primer golpe pega 60 % más."],
      ["in9", .46, 132, "in4", 2, "Perforar", "perfora", "Tus balas atraviesan al primer enemigo."],
      ["in10", .6, 126, "in9", 3, "Carambola", "rebote", "Si tu bala choca con una pared, rebota hacia el enemigo más cercano."],
      ["in11", .67, 0, "in5", 1, "Más crítico", "critico", "+7 % de probabilidad de crítico.", { crit: .07 }],
      ["in12", .75, 118, "in11", 1, "Cargador extendido", "cargador", "Atacas 8 % más rápido.", { cad: .08 }],
      ["in13", .79, -112, "in11", 2, "Donde más duele", "martillo", "Tus críticos pegan 50 % más.", { critX: .5 }],
      ["in14", .83, 0, "in11", 1, "Munición pesada", "bala", "Pegas 6 % más.", { dano: .06 }],
      ["in15", .99, 0, "in14", 4, "EXAMEN FINAL", "examen", "Tecla X: pegar llena la barra, pero tarda: mínimo minuto y medio. Cuando se llena, le caen 14 exámenes reprobados encima al enemigo: 560 de daño."],
    ],
    ad: [
      ["ad1", .18, 0, "prope", 1, "Regateo", "bolsa", "Las tiendas te cobran 8 % menos.", { desc: .08 }],
      ["ad2", .28, -108, "ad1", 1, "Buen trato", "billete", "Las misiones nuevas pagan 25 % más.", { pago: .25 }],
      ["ad3", .28, 108, "ad1", 1, "Cliente frecuente", "bolsa", "Otro 10 % de descuento en las tiendas.", { desc: .1 }],
      ["ad4", .34, 0, "ad1", 2, "Beca", "beca", "Cada vez que duermes en tu casa te depositan $60."],
      ["ad5", .43, -130, "ad4", 2, "Anzuelo fino", "anzuelo", "Al pescar sale más seguido lo raro.", { pesca: .6 }],
      ["ad6", .57, -122, "ad5", 1, "Coyote", "pez", "Don Pescadero te paga 40 % más.", { pescaPaga: .4 }],
      ["ad7", .48, -242, "ad5", 1, "Pepenador", "iman", "Desarmar accesorios y buscar en la cochera te da 1 de chatarra extra."],
      ["ad8", .49, 0, "ad4", 3, "El dinero es poder", "moneda", "Pegas 1 % más por cada $150 que traigas (hasta 12 %)."],
      ["ad9", .43, 130, "ad4", 2, "Seguro médico", "seguro", "Si te desmayas, la torta, el teletransporte y la raqueta regresan listos."],
      ["ad10", .57, 126, "ad9", 2, "Cobro revertido", "espinas", "Al que está más cerca cuando te pegan le regresas 30 de daño."],
      ["ad11", .48, 236, "ad9", 1, "Beca de excelencia", "estrella", "Tu beca sube $60 más."],
      ["ad12", .64, 0, "ad8", 2, "Propina", "corazon", "Cada 350 de daño cae un corazón que te cura 8."],
      ["ad13", .72, 118, "ad12", 1, "Aumento", "billete", "Las misiones nuevas pagan otro 25 %.", { pago: .25 }],
      ["ad14", .73, -116, "ad12", 2, "Horas extra", "reloj", "Si la pelea se alarga, pegas 2 % más cada 15 segundos (hasta 16 %)."],
      ["ad15", .8, 0, "ad12", 3, "Auditoría", "lupa", "Al enemigo que se quede con menos de 5 % de vida lo auditas: se acabó."],
      ["ad16", .86, 124, "ad15", 1, "Inversionista", "moneda", "El dinero es poder llega hasta 22 %."],
      ["ad17", .99, 0, "ad15", 4, "SOBORNO", "soborno", "Si te quedas sin vida y traes $3000, los pagas y sigues con 30 % de vida. Solo una vez por pelea."],
    ],
    am: [
      ["am1", .18, 0, "prope", 1, "Filo", "filo", "Tu katana pega 8 % más.", { kata: .08 }],
      ["am2", .28, -108, "am1", 1, "Más filo", "filo", "Tu katana pega 10 % más.", { kata: .1 }],
      ["am3", .28, 108, "am1", 1, "Brazo largo", "alcance", "Tu katana alcanza 10 % más lejos.", { alcance: .1 }],
      ["am4", .34, 0, "am1", 2, "Piedra de afilar", "piedra", "El tercer corte del combo pega 40 % más."],
      ["am5", .49, 0, "am4", 3, "Media luna", "media", "TODOS tus cortes avientan una media luna, no nomás el tercero."],
      ["am6", .43, -130, "am4", 2, "Sangrado", "gota", "Tus cortes dejan sangrando: 10 de daño por segundo durante 3 segundos."],
      ["am7", .57, -122, "am6", 3, "Sed", "sed", "Te curas 0.5 % del daño que haces con la katana."],
      ["am8", .48, -240, "am6", 1, "Sangrado feo", "gota", "El sangrado dura el doble."],
      ["am9", .43, 130, "am4", 1, "Brazo más largo", "alcance", "Otro 12 % de alcance con la katana.", { alcance: .12 }],
      ["am10", .57, 126, "am9", 2, "Manos rápidas", "vaina", "Cortas 15 % más rápido.", { cadK: .15 }],
      ["am11", .64, 0, "am5", 2, "Combo", "combo", "Cada corte seguido que atine pega 2 % más (hasta 24 %)."],
      ["am12", .72, 118, "am11", 1, "Postura", "postura", "Con la katana en la mano recibes 7 % menos daño."],
      ["am13", .73, -116, "am11", 3, "Tres lunas", "medias", "El tercer corte avienta TRES medias lunas en abanico."],
      ["am14", .81, 0, "am11", 2, "Paso de sombra", "sombra", "Si haces dash con la katana en la mano, cortas a todos los que atravieses."],
      ["am15", .99, 0, "am14", 4, "MIL CORTES", "milcortes", "Cada 10 cortes que atines, el enemigo recibe una tormenta de cortes: 140 de daño."],
    ],
  };
  const TRONCO = [
    ["raiz", 1300, 1216, null, 2, "Inscripción", "credencial", "Ya estás inscrito en TETAS DEL MILENIO. De aquí sale todo.", {}],
    ["prope", 1300, 1082, "raiz", 1, "Propedéutico", "lapiz", "+5 de vida máxima y pegas 2 % más.", { vida: 5, dano: .02 }],
    ["cred", 1300, 915, "prope", 2, "Credencial", "credencial", "+5 de vida máxima y pegas 3 % más. Abre cuatro carreras.", { vida: 5, dano: .03 }],
    ["serv", 1146, 775, "cred", 1, "Servicio social", "manos", "Te curas solo 10 % más rápido.", { regen: .1 }],
    ["prac", 1454, 775, "cred", 1, "Prácticas", "maletin", "Las misiones nuevas pagan 15 % más.", { pago: .15 }],
    ["titulo", 1300, 705, "cred", 5, "TITULACIÓN", "birrete", "Todo lo que aprendiste rinde 20 % más: los porcentajes de las materias y el daño de tus poderes. Pide tres títulos de carrera.", {}],
  ];

  /* ---------- se arma el árbol ---------- */
  const N = {}, orden = [];
  const pon = n => { N[n.id] = n; orden.push(n.id); };
  TRONCO.forEach(([id, x, y, padre, tam, n, ico, txt, fx], i) => pon({ id, x, y, padre, tam, n, ico, txt, fx: fx || {}, car: null, col: tam === 5 ? "#ffd66e" : "#fff2d8", sem: 900 + i * 13, tronco: true }));
  Object.entries(MATERIAS).forEach(([car, l], ci) => {
    const C = CARRERAS[car], [a, b, d] = C.c, R = global.ArbolArte.azar(50 + ci * 9);
    const punto = t => [0, 1].map(k => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * b[k] + t * t * d[k]), tang = t => { const v = [0, 1].map(k => 2 * (1 - t) * (b[k] - a[k]) + 2 * t * (d[k] - b[k])), m = Math.hypot(...v) || 1; return [v[0] / m, v[1] / m]; };
    C.ids = []; l.forEach(([id, t, off, padre, tam, n, ico, txt, fx], i) => {
      const p = punto(t), g = tang(t), s = car === "li" ? 1 : g[0] < 0 ? -1 : 1, nx = -g[1] * s, ny = g[0] * s, j = off ? 13 : 5;
      pon({ id, x: Math.round(p[0] + nx * off * (car === "li" ? 1 : 1) + (R() - 0.5) * j * 2), y: Math.round(p[1] + ny * off + (R() - 0.5) * j * 2), padre, tam, n, ico, txt, fx: fx || {}, car, col: C.col, sem: 100 + ci * 400 + i * 17, ancla: i ? null : car === "li" ? [1300, 640] : a }); C.ids.push(id);
    });
  });
  { const R = { li1: "li" }; void R; N.li1.padre = "cred"; }                    // (Liderazgo sale de arriba del tronco, pero no te pide la Titulación)
  { // que ninguna materia quede encimada: se empujan tantito hasta que caben (los títulos y el tronco no se mueven)
    const fijo = n => n.tronco || n.tam >= 4, l = orden.map(id => N[id]);
    for (let v = 0; v < 260; v++) { let algo = false;
      for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], m = (RADIO[a.tam] + RADIO[b.tam]) * 1.1 + 20; let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d >= m) continue; const fa = fijo(a), fb = fijo(b); if (fa && fb) continue; const q = (m - d + 0.5) / d / (fa || fb ? 1 : 2); algo = true; if (!fa) { a.x -= dx * q; a.y -= dy * q; } if (!fb) { b.x += dx * q; b.y += dy * q; } }
      if (!algo) break; }
    l.forEach(n => { n.x = Math.round(n.x); n.y = Math.round(n.y); }); }
  const hijos = {}; orden.forEach(id => { const p = N[id].padre; if (p) (hijos[p] = hijos[p] || []).push(id); });
  const cuelgan = id => 1 + (hijos[id] || []).reduce((a, h) => a + cuelgan(h), 0); orden.forEach(id => { N[id].desc = cuelgan(id); });
  const FINALES = Object.values(CARRERAS).map(c => c.ids[c.ids.length - 1]);
  Object.assign(global.ArbolDatos = {}, { N, orden, CARRERAS, COSTO, CREDITOS, RADIO, W, H, hijos, FINALES });

  const CSS = `
  .kx { position:fixed; inset:0; width:100vw; height:100vh; height:100dvh; max-width:none; max-height:none; margin:0; padding:0; border:0; overflow:hidden; background:#12071b; color:#fff; font-family:var(--p3-flaca); --u:min(1vh,.62vw); --c:#E2FF3B; user-select:none; -webkit-user-select:none; }
  .kx::backdrop { background:#12071b; }
  .kx button { font-family:inherit; }
  .kx-ver { position:absolute; inset:0; overflow:clip; cursor:grab; touch-action:none; } .kx-ver--jala { cursor:grabbing; }
  .kx-mundo { position:absolute; left:0; top:0; width:${W}px; height:${H}px; transform-origin:0 0; will-change:transform; } .kx-mundo > canvas { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
  .kx-mundo > .kx-pais { inset:auto; left:${FX.x0}px; top:${FX.y0}px; width:${FX.x1 - FX.x0}px; height:${FX.y1 - FX.y0}px; }
  .kx-aire { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
  .kx-tono { position:absolute; inset:0; pointer-events:none; background:radial-gradient(130% 100% at 50% 46%,transparent 52%,rgba(9,2,16,.72) 100%),linear-gradient(101deg,rgba(0,18,11,.86) 0,rgba(0,18,11,.5) 17%,transparent 30%); }
  .kx .kx-n { position:absolute; width:calc(var(--r)*2px); height:calc(var(--r)*2px); margin:calc(var(--r)*-1px) 0 0 calc(var(--r)*-1px); padding:0; border-radius:50%; border:calc(var(--r)*.085px) solid color-mix(in srgb,var(--n) 58%,#2a2034); background:radial-gradient(circle at 36% 28%,color-mix(in srgb,var(--n) 30%,#3a3046),color-mix(in srgb,var(--n) 13%,#1a1324) 72%); color:color-mix(in srgb,var(--n) 62%,#d9d0e2); cursor:pointer; box-shadow:0 6px 16px rgba(0,0,0,.55),inset 0 0 0 calc(var(--r)*.07px) rgba(0,0,0,.5); transition:transform .16s cubic-bezier(.2,1.6,.4,1),filter .2s; }
  .kx-n svg { display:block; width:58%; height:58%; margin:21%; fill:none; stroke:currentColor; stroke-width:1.9; stroke-linecap:round; stroke-linejoin:round; pointer-events:none; }
  .kx-n--ve { border-color:#fff; background:radial-gradient(circle at 36% 28%,color-mix(in srgb,var(--n) 62%,#1a1022),color-mix(in srgb,var(--n) 26%,#150c1e) 74%); color:#fff; }
  .kx-n--ve::before { content:""; position:absolute; inset:-17%; border-radius:50%; border:2px dashed color-mix(in srgb,var(--n) 70%,#fff); animation:kx-gira 9s linear infinite; pointer-events:none; }
  .kx .kx-n--si { border-color:#fff; color:#fff; background:radial-gradient(circle at 34% 24%,color-mix(in srgb,var(--n) 62%,#fff),var(--n) 46%,color-mix(in srgb,var(--n) 66%,#12051c) 100%); box-shadow:0 0 calc(var(--r)*.5px) var(--n),0 0 calc(var(--r)*1.5px) color-mix(in srgb,var(--n) 60%,transparent),inset 0 0 0 calc(var(--r)*.06px) rgba(20,4,30,.4); }
  .kx-n--t5 { border-color:#ffe9b0; } .kx-n--t5::after { content:""; position:absolute; inset:-34%; z-index:-1; border-radius:50%; background:radial-gradient(circle,rgba(255,226,160,.7),rgba(255,160,90,.2) 48%,transparent 68%); animation:kx-late 3.4s ease-in-out infinite; pointer-events:none; }
  .kx-n--t4::after { content:""; position:absolute; inset:-20%; z-index:-1; background:var(--n); opacity:.55; clip-path:polygon(50% 0,61% 33%,96% 16%,72% 45%,100% 62%,66% 64%,70% 100%,48% 72%,24% 98%,31% 64%,0 66%,28% 44%,6% 14%,40% 32%); animation:kx-gira 26s linear infinite reverse; pointer-events:none; }
  .ee .kx-n:focus-visible { outline:none; } .kx-n:hover { transform:scale(1.1); } .kx .kx-n--sel { transform:scale(1.2); z-index:3; box-shadow:0 0 0 calc(var(--r)*.12px + 2px) #00120B,0 0 0 calc(var(--r)*.24px + 4px) #E2FF3B,0 10px 26px rgba(0,0,0,.6); }
  @keyframes kx-gira { to { transform:rotate(360deg); } } @keyframes kx-late { 50% { transform:scale(1.13); opacity:.7; } }
  .kx-carn { position:absolute; transform:translate(-50%,-50%) rotate(var(--g)) skewX(-14deg); font:400 34px/.8 var(--p3-gorda); letter-spacing:-.05em; white-space:nowrap; color:#fff; text-shadow:3px 3px 0 #12051c,0 0 22px var(--n); pointer-events:none; } .kx-carn i { display:inline-block; margin-right:.3em; padding:.1em .32em .14em; background:var(--n); color:#12051c; font-style:normal; text-shadow:none; }
  .kx-tit { position:absolute; left:calc(var(--u)*3.4); top:calc(var(--u)*2.4); pointer-events:none; transform:rotate(-7deg) skewX(-12deg); transform-origin:0 0; margin-top:calc(var(--u)*7); }
  .kx-tit b { display:flex; align-items:flex-end; font:400 calc(var(--u)*12.4)/.78 var(--p3-gorda); letter-spacing:-.075em; } .kx-tit b span { display:block; animation:kx-cae .42s calc(var(--i)*.045s) cubic-bezier(.12,1.3,.3,1) both; } .kx-tit b span:nth-child(3) { color:var(--p3-tinta); background:#E2FF3B; padding:.06em .1em .1em .04em; margin:0 .06em; transform:rotate(4deg); } .kx-tit b span:nth-child(5) { font-size:1.16em; }
  .kx-tit em { display:inline-block; margin:calc(var(--u)*1) 0 0 calc(var(--u)*1); padding:.24em .9em .3em .7em; background:#fff; color:var(--p3-tinta); font:italic 600 max(12px,calc(var(--u)*2.1))/1.1 var(--p3-flaca); }
  @keyframes kx-cae { from { transform:translateY(-120%) rotate(-30deg); opacity:0; } }
  .kx-cr { position:absolute; left:calc(var(--u)*4); top:calc(var(--u)*31.5); width:calc(var(--u)*34); min-width:200px; transform:rotate(-3deg); }
  .kx-cr > div { position:relative; display:flex; align-items:flex-end; gap:.5em; padding:calc(var(--u)*1.3) calc(var(--u)*3) calc(var(--u)*1.2) calc(var(--u)*2); background:var(--p3-tinta); clip-path:polygon(0 8%,100% 0,95% 100%,2% 94%); } .kx-cr b { font:400 calc(var(--u)*9)/.78 var(--p3-gorda); letter-spacing:-.06em; color:#E2FF3B; } .kx-cr > div span { font:800 max(12px,calc(var(--u)*2.3))/1 var(--p3-flaca); padding-bottom:.18em; }
  .kx-cr ul { display:flex; flex-wrap:wrap; gap:.3em; margin:calc(var(--u)*-.2) 0 0 calc(var(--u)*1.6); padding:0; list-style:none; } .kx-cr li { padding:.26em .6em .3em; background:#fff; color:var(--p3-tinta); font:800 max(12px,calc(var(--u)*1.9))/1 var(--p3-flaca); transform:skewX(-10deg); } .kx-cr p { margin:calc(var(--u)*1) 0 0 calc(var(--u)*1.6); max-width:calc(var(--u)*31); font:600 max(11.5px,calc(var(--u)*1.65))/1.3 var(--p3-flaca); color:rgba(255,255,255,.9); text-shadow:0 1px 3px #000; }
  .kx-ficha { position:absolute; right:calc(var(--u)*4.2); top:calc(var(--u)*13); width:min(calc(var(--u)*47),44vw); min-width:270px; transform:rotate(2.2deg); filter:drop-shadow(calc(var(--u)*1.2) calc(var(--u)*1.2) 0 color-mix(in srgb,var(--c) 88%,#000)); animation:kx-ficha .28s cubic-bezier(.1,1.1,.3,1) both; }
  .kx-ficha[hidden] { display:none; } @keyframes kx-ficha { from { transform:translateX(46%) rotate(13deg); opacity:0; } }
  .kx-hoja { position:relative; padding:calc(var(--u)*3) calc(var(--u)*3.4) calc(var(--u)*3.2) calc(var(--u)*3.6); background:#fff; color:var(--p3-tinta); clip-path:polygon(2.5% 1.4%,98% 0,100% 97%,1% 100%); }
  .kx-hoja::before { content:attr(data-r); position:absolute; right:calc(var(--u)*-1); top:calc(var(--u)*-4.6); font:400 calc(var(--u)*26)/1 var(--p3-gorda); letter-spacing:-.09em; color:var(--c); opacity:.3; pointer-events:none; }
  .kx-hoja > * { position:relative; } .kx-sub { display:flex; align-items:center; gap:.6em; font:800 max(11px,calc(var(--u)*1.75))/1 var(--p3-flaca); letter-spacing:.03em; } .kx-sub i { padding:.28em .6em .32em; background:var(--p3-tinta); color:#fff; font-style:normal; transform:skewX(-12deg); }
  .kx-cab { display:flex; align-items:center; gap:calc(var(--u)*1.8); margin:calc(var(--u)*1.7) 0 calc(var(--u)*1.5); } .kx-cab > i { flex:none; width:calc(var(--u)*10); height:calc(var(--u)*10); min-width:50px; min-height:50px; border-radius:50%; display:grid; place-items:center; background:var(--c); color:var(--p3-tinta); box-shadow:0 0 0 3px #fff,0 0 0 7px var(--p3-tinta); } .kx-cab svg { width:60%; height:60%; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; }
  .kx-cab h3 { margin:0; font:400 calc(var(--u)*5)/.88 var(--p3-gorda); letter-spacing:-.055em; text-wrap:balance; overflow-wrap:anywhere; transform:skewX(-8deg); }
  .kx-hoja p { margin:0; font:600 max(14px,calc(var(--u)*2.45))/1.28 var(--p3-flaca); }
  .kx-pide { display:flex; flex-wrap:wrap; gap:.4em; margin:calc(var(--u)*2) 0 0; padding:0; list-style:none; } .kx-pide li { padding:.32em .65em .36em; background:var(--p3-tinta); color:#fff; font:800 max(13px,calc(var(--u)*2.1))/1 var(--p3-flaca); transform:skewX(-10deg); } .kx-pide li.no { background:#fff; color:#c1122f; box-shadow:inset 0 0 0 2px #c1122f; text-decoration:line-through; text-decoration-thickness:2px; }
  .kx .kx-va { display:block; width:100%; margin-top:calc(var(--u)*2); padding:.34em .6em .4em; border:0; background:var(--p3-tinta); color:#E2FF3B; font:400 calc(var(--u)*4.8)/1 var(--p3-gorda); letter-spacing:-.05em; text-align:left; cursor:pointer; clip-path:polygon(0 0,100% 9%,97% 100%,2% 92%); transform:skewX(-6deg); transition:transform .12s; } .kx .kx-va:hover, .kx .kx-va:focus-visible { background:#E2FF3B; color:var(--p3-tinta); transform:skewX(-6deg) scale(1.03); outline:none; }
  .kx .kx-va:disabled { background:#e4e1e8; color:#6f6879; cursor:default; transform:skewX(-6deg); font-size:calc(var(--u)*3); } .kx .kx-baja { margin-top:calc(var(--u)*1.2); padding:.3em .2em; border:0; background:none; color:#8a1530; font:800 max(12.5px,calc(var(--u)*1.9))/1 var(--p3-flaca); text-decoration:underline; text-underline-offset:3px; cursor:pointer; }
  .kx-carr { position:absolute; left:calc(var(--u)*2); right:calc(var(--u)*2); bottom:calc(var(--u)*5.6); display:flex; justify-content:center; gap:calc(var(--u)*.7); transform:rotate(-1.3deg); }
  .kx .kx-t { position:relative; flex:1 1 0; min-width:0; max-width:calc(var(--u)*23); padding:calc(var(--u)*1.1) calc(var(--u)*1.4) calc(var(--u)*1.2); border:0; text-align:left; background:rgba(0,18,11,.9); color:#fff; cursor:pointer; transform:skewX(-12deg); border-bottom:calc(var(--u)*.6) solid var(--n); transition:transform .14s,background .14s; } .kx-t > * { display:block; transform:skewX(12deg); } .kx-t b { font:400 max(11px,calc(var(--u)*2.15))/.95 var(--p3-gorda); letter-spacing:-.045em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .kx-t span { margin-top:.35em; font:800 max(11px,calc(var(--u)*1.7))/1 var(--p3-flaca); color:color-mix(in srgb,var(--n) 70%,#fff); font-variant-numeric:tabular-nums; } .kx .kx-t:hover, .kx .kx-t:focus-visible, .kx .kx-t--si { background:#fff; color:var(--p3-tinta); transform:skewX(-12deg) translateY(calc(var(--u)*-1)); outline:none; } .kx-t:hover span, .kx-t:focus-visible span, .kx-t--si span { color:var(--p3-tinta); }
  .kx-pie { position:absolute; left:calc(var(--u)*3); right:calc(var(--u)*3); bottom:calc(var(--u)*1.4); display:flex; align-items:center; gap:1.4em; font:600 max(12px,calc(var(--u)*1.8))/1 var(--p3-flaca); text-shadow:0 1px 3px #000; } .kx-pie kbd { padding:.14em .42em .18em; margin-right:.3em; background:#fff; color:var(--p3-tinta); border:0; border-radius:.3em; font:800 .9em/1 var(--p3-flaca); text-shadow:none; } .kx .kx-re { margin-left:auto; border:0; background:none; color:#fff; font:inherit; text-decoration:underline; text-underline-offset:3px; cursor:pointer; text-shadow:inherit; padding:.3em; } .kx .kx-re--seguro { background:#c1122f; text-decoration:none; padding:.4em .8em; }
  .kx .kx-x { position:absolute; right:calc(var(--u)*2); top:calc(var(--u)*2); z-index:4; width:48px; height:48px; border:0; background:var(--p3-tinta); color:#fff; font:400 28px/1 var(--p3-gorda); cursor:pointer; clip-path:polygon(14% 0,100% 8%,88% 100%,0 90%); } .kx .kx-x:hover, .kx .kx-x:focus-visible { background:#E2FF3B; color:var(--p3-tinta); outline:none; }
  .kx-solo { position:absolute; left:50%; top:calc(var(--u)*2.4); transform:translateX(-50%) skewX(-12deg); padding:.4em 1em .46em; background:#E2FF3B; color:var(--p3-tinta); font:800 max(12.5px,calc(var(--u)*2))/1.1 var(--p3-flaca); white-space:nowrap; } .kx-solo[hidden] { display:none; }
  .kx-corte { position:absolute; inset:0; z-index:9; pointer-events:none; overflow:hidden; } .kx-corte i { position:absolute; top:-20%; bottom:-20%; left:0; width:64%; background:#fff; transform:translateX(-220%) skewX(-22deg); } .kx-corte i:nth-child(1) { background:#E2FF3B; } .kx-corte i:nth-child(3) { background:#00120B; } .kx-corte--va i { animation:p3-corte .5s cubic-bezier(.4,.1,.3,1) both; } .kx-corte--va i:nth-child(2) { animation-delay:.05s; } .kx-corte--va i:nth-child(3) { animation-delay:.1s; }
  .kx-rank { position:absolute; inset:0; z-index:7; pointer-events:none; overflow:hidden; } .kx-rank[hidden] { display:none; }
  .kx-rank::before { content:""; position:absolute; left:-10%; right:-10%; top:32%; height:37%; background:var(--c); transform:rotate(-6deg); animation:kx-banda 1.7s cubic-bezier(.1,.9,.2,1) both; } .kx-rank::after { content:""; position:absolute; left:-10%; right:-10%; top:35%; height:31%; background:#00120B; transform:rotate(-6deg); animation:kx-banda 1.7s .04s cubic-bezier(.1,.9,.2,1) both; }
  @keyframes kx-banda { 0% { clip-path:polygon(0 50%,0 50%,0 50%,0 50%); } 16%,78% { clip-path:polygon(0 0,100% 0,100% 100%,0 100%); } 100% { clip-path:polygon(100% 44%,100% 44%,100% 56%,100% 56%); } }
  .kx-rank div { position:absolute; z-index:2; left:9%; right:4%; top:50%; transform:translateY(-50%) rotate(-6deg); animation:kx-rank 1.7s cubic-bezier(.1,.9,.2,1) both; } .kx-rank b { display:block; font:400 calc(var(--u)*17)/.8 var(--p3-gorda); letter-spacing:-.075em; transform:skewX(-14deg); } .kx-rank b i { font-style:normal; color:#E2FF3B; } .kx-rank span { display:inline-block; margin:calc(var(--u)*1.6) 0 0 calc(var(--u)*1.4); padding:.18em .7em .24em; background:#fff; color:#00120B; font:800 max(14px,calc(var(--u)*3.2))/1.1 var(--p3-flaca); transform:skewX(-14deg); }
  @keyframes kx-rank { 0% { transform:translate(60%,-50%) rotate(-6deg); opacity:0; } 18% { transform:translate(0,-50%) rotate(-6deg); opacity:1; } 76% { transform:translate(-2.5%,-50%) rotate(-6deg); opacity:1; } 100% { transform:translate(-70%,-50%) rotate(-6deg); opacity:0; } }
  .kx-rank canvas { position:absolute; z-index:1; right:2%; top:50%; height:74%; transform:translateY(-50%) rotate(-6deg); animation:kx-yo 1.7s cubic-bezier(.1,.9,.2,1) both; } @keyframes kx-yo { 0% { right:-50%; } 20%,78% { right:2%; opacity:1; } 100% { right:60%; opacity:0; } }
  .kx-hud { order:3; margin:0 0 0 14px; } .kx-hud[hidden] { display:none; } .kx-hud svg { position:relative; width:46%; height:46%; fill:none; stroke:#fff; stroke-width:2.2; stroke-linecap:round; stroke-linejoin:round; } .kx-hud--listo svg { stroke:#E2FF3B; } .kx-hud--listo { animation:kx-late 1.1s ease-in-out infinite; }
  @media (max-width:760px) { .kx { --u:min(1vh,1.25vw); } .kx-ficha { right:3vw; left:3vw; top:auto; bottom:calc(var(--u)*17); width:auto; } .kx-cr { top:calc(var(--u)*26); } .kx-cr p { display:none; } .kx-carr { overflow-x:auto; justify-content:flex-start; padding-top:12px; } .kx .kx-t { flex:none; width:112px; } .kx-pie span { display:none; } .kx-solo { white-space:normal; width:80%; text-align:center; top:62px; } }
  @media (max-height:520px) { .kx { --u:max(1.15vh,4.6px); } .kx-cr p, .kx-pie span { display:none; } .kx-ficha { top:56px; } }
  @media (prefers-reduced-motion:reduce) { .kx *, .kx *::before, .kx *::after { animation-duration:.01s !important; } .kx-rank *, .kx-rank, .kx-rank::before, .kx-rank::after { animation:none !important; } }`;

  function crear(api) {
    const A = global.ArbolArte, { raiz } = api, real = () => global.performance.now();
    const est = Object.assign({ n: [], noches: 0, ult: null, fierros: null }, api.leer(CLAVE, null) || {}); est.n = (Array.isArray(est.n) ? est.n : []).filter(id => N[id]); if (!est.n.includes("raiz")) est.n.unshift("raiz");
    let tengo = new Set(est.n), sumas = {};
    const guardar = () => { est.n = [...tengo]; api.escribir(CLAVE, est); };
    const tiene = id => tengo.has(id), x = () => (tengo.has("titulo") ? 1.2 : 1), suma = k => (sumas[k] || 0) + (api.extra ? api.extra(k) : 0);   // (extra: lo que te enseñan tus amigos, ver amigos.js)

    /* ---------- créditos y costos ---------- */
    const ganados = () => { const h = api.hechos(); return CREDITOS.inicio + h.misiones * CREDITOS.misiones + h.jefes * CREDITOS.jefes + h.logros * CREDITOS.logros + est.noches * CREDITOS.noches; };
    const costo = id => (id === "raiz" ? { cr: 0, dinero: 0 } : COSTO[N[id].tam]);
    const gastados = () => [...tengo].reduce((a, id) => a + costo(id).cr, 0), libres = () => Math.max(0, ganados() - gastados());
    const titulos = () => FINALES.filter(tiene).length;
    const conecta = id => { const n = N[id]; if (id === "titulo" && titulos() < 3) return false; return (n.padre && tengo.has(n.padre)) || (hijos[id] || []).some(h => tengo.has(h)); };
    const PIDE = { cr: ["créditos", v => `${v} ${v === 1 ? "crédito" : "créditos"}`], dinero: ["dinero", v => `$${v}`], semen: ["Semen", v => `🥛️ ${v} Semen`], chatarra: ["chatarra", v => `🔩️ ${v} de chatarra`], pez: ["pesca", v => (v === "raro" ? "🎣️ 1 cosa rara del estanque" : "🎣️ 1 cosa legendaria del estanque")] };
    const alcanza = (k, v) => (k === "cr" ? libres() >= v : k === "dinero" ? api.saldo() >= v : k === "pez" ? !!api.pez(v) : api.mat(k) >= v);
    const pide = id => Object.entries(costo(id)).filter(([, v]) => v).map(([k, v]) => ({ k, v, txt: PIDE[k][1](v), ok: alcanza(k, v) }));
    const puede = id => !tengo.has(id) && conecta(id) && pide(id).every(p => p.ok);
    function aplica() {
      sumas = {}; const m = x(); tengo.forEach(id => Object.entries(N[id].fx).forEach(([k, v]) => { sumas[k] = (sumas[k] || 0) + v * (k === "vida" || v < 0 ? 1 : m); }));
      api.aplicar(suma); api.escribir(CLAVE_FX, { vida: suma("vida"), dano: suma("dano"), def: suma("def"), regen: suma("regen"), vel: suma("vel") }); poder.alCambiar();
    }
    function aprende(id) {
      if (!api.enCuarto() || !puede(id)) return false; const c = costo(id);
      if (c.dinero) api.paga(c.dinero); if (c.semen) api.quitaMat("pegamento", c.semen); if (c.chatarra) api.quitaMat("chatarra", c.chatarra); if (c.pez) api.quitaPez(api.pez(c.pez));
      tengo.add(id); guardar(); aplica(); return true;
    }
    const sueltaBien = id => { if (id === "raiz" || !tengo.has(id)) return false; const q = new Set(tengo); q.delete(id); if (id !== "titulo" && q.has("titulo") && FINALES.filter(f => q.has(f)).length < 3) return false; const v = new Set(["raiz"]), cola = ["raiz"]; while (cola.length) { const a = cola.pop(); [N[a].padre, ...(hijos[a] || [])].forEach(b => { if (b && q.has(b) && !v.has(b)) { v.add(b); cola.push(b); } }); } return v.size === q.size; };
    function baja(id) { if (!api.enCuarto() || !sueltaBien(id)) return false; tengo.delete(id); api.paga(-costo(id).dinero); guardar(); aplica(); return true; }
    function reinicia() { if (!api.enCuarto()) return 0; const d = [...tengo].reduce((a, id) => a + costo(id).dinero, 0); tengo = new Set(["raiz"]); if (d) api.paga(-d); guardar(); aplica(); return d; }

    const poder = global.ArbolPoderes.crear(api, { tiene, suma, x });

    /* ---------- la pantalla ---------- */
    const st = document.createElement("style"); st.textContent = CSS; raiz.appendChild(st);
    const dlg = document.createElement("dialog"); dlg.className = "kx"; dlg.setAttribute("aria-label", "Kardex: tu árbol de habilidades");
    dlg.innerHTML = `<div class="kx-ver"><div class="kx-mundo"><canvas class="kx-pais" width="3120" height="1740"></canvas><canvas width="${W}" height="${H}"></canvas><canvas width="${W}" height="${H}"></canvas><div class="kx-nodos"></div></div></div><canvas class="kx-aire"></canvas><div class="kx-tono"></div>
      <header class="kx-tit"><b aria-hidden="true">${[..."KARDEX"].map((l, i) => `<span style="--i:${i}">${l}</span>`).join("")}</b><em>Todo lo que has aprendido</em></header>
      <section class="kx-cr"></section><p class="kx-solo" hidden style="margin:0">Solo lo estás viendo. Para moverle, ve al cuarto del árbol en tu casa</p>
      <aside class="kx-ficha" hidden aria-live="polite"></aside><nav class="kx-carr" aria-label="Carreras"></nav>
      <footer class="kx-pie"><span><kbd>Arrastra</kbd>mover</span><span><kbd>Rueda</kbd>zoom</span><span><kbd>Flechas</kbd>brincar de materia</span><span><kbd>Esc</kbd>salir</span><button type="button" class="kx-re">Reiniciar todo</button></footer>
      <div class="kx-rank" hidden></div><button type="button" class="kx-x ee-cerrar" aria-label="Cerrar">&times;</button><div class="kx-corte"><i></i><i></i><i></i></div>`;
    api.ponDlg(dlg);
    const $ = s => dlg.querySelector(s), ver = $(".kx-ver"), mundo = $(".kx-mundo"), [cvF, cvA, cvS] = mundo.querySelectorAll("canvas"), aire = $(".kx-aire"), gA = aire.getContext("2d"), ficha = $(".kx-ficha"), rank = $(".kx-rank"), bn = {};
    let pintado = false, E = null, sel = null, cam = { x: 1300, y: 1150, z: 0.5 }, meta = { x: 1300, y: 760, z: 0.6 }, vivo = false, luces = [], anima = [], ultT = 0, mia = false, confirma = 0, desdeMenu = false;
    const contenido = $(".kx-nodos");
    orden.forEach(id => { const n = N[id], b = document.createElement("button"); b.type = "button"; b.className = `kx-n kx-n--t${n.tam}`; b.dataset.id = id; b.style.cssText = `left:${n.x}px;top:${n.y}px;--r:${RADIO[n.tam]};--n:${n.col}`; b.innerHTML = A.svg(n.ico); contenido.appendChild(b); bn[id] = b; });
    Object.entries(CARRERAS).forEach(([k, c]) => { const f = N[c.ids[c.ids.length - 1]], q = document.createElement("div"); q.className = "kx-carn"; const izq = f.x < 1200, li = k === "li"; q.style.cssText = `left:${li ? f.x + 250 : f.x + (izq ? 95 : -95)}px;top:${f.y + (li ? 4 : 104)}px;--n:${c.col};--g:${izq ? -5 : 5}deg`; q.innerHTML = `<i>${c.r}</i>${c.n}`; contenido.appendChild(q); });
    function pintaArbol() { if (pintado) return; pintado = true; A.fondo(cvF); E = A.ramasDe(N); A.tronco(cvA, N, E); }
    function pintaSavia() { const g = cvS.getContext("2d"); g.clearRect(0, 0, W, H); tengo.forEach(id => { if (E[id] && !anima.some(a => a.id === id)) camino(id).forEach(p => A.savia(g, p, N[id].col)); }); }
    const camino = id => { const n = N[id]; if (!n.ancla) return [E[id]]; const ini = [1300, n.car === "li" ? 705 : N[n.padre].y]; return [[ini, n.ancla], E[id]]; };
    const carrDe = id => N[id].car && CARRERAS[N[id].car];

    function pintaCr() {
      const l = libres();
      $(".kx-cr").innerHTML = `<div><b>${l}</b><span>${l === 1 ? "CRÉDITO" : "CRÉDITOS"}<br>PARA USAR</span></div><ul><li>$${api.saldo()}</li><li>🥛️ ${api.mat("semen")}</li><li>🔩️ ${api.mat("chatarra")}</li></ul><p>Se ganan así: misión +${CREDITOS.misiones}, jefe +${CREDITOS.jefes}, logro +${CREDITOS.logros}, dormir en tu casa +${CREDITOS.noches}.</p>`;
      $(".kx-carr").innerHTML = Object.entries(CARRERAS).map(([k, c]) => `<button type="button" class="kx-t${sel && N[sel].car === k ? " kx-t--si" : ""}" data-car="${k}" style="--n:${c.col}"><b>${c.n}</b><span>${c.r} · ${c.ids.filter(tiene).length}/${c.ids.length}</span></button>`).join("");
      const re = $(".kx-re"); re.hidden = !api.enCuarto() || tengo.size < 2; re.classList.remove("kx-re--seguro"); re.textContent = "Reiniciar todo"; confirma = 0; $(".kx-solo").hidden = api.enCuarto();
    }
    function pintaNodos() { orden.forEach(id => { const b = bn[id], n = N[id], si = tengo.has(id), ve = !si && conecta(id); b.classList.toggle("kx-n--si", si); b.classList.toggle("kx-n--ve", ve); b.classList.toggle("kx-n--sel", id === sel); b.setAttribute("aria-label", `${n.n}. ${si ? "Ya la tienes" : ve ? "Disponible" : "Bloqueada"}. ${n.txt}`); }); }
    function pintaFicha(entra) {
      if (!sel) { ficha.hidden = true; return; } const n = N[sel], c = carrDe(sel), si = tengo.has(sel), con = conecta(sel), casa = api.enCuarto(), l = pide(sel), ok = puede(sel);
      dlg.style.setProperty("--c", n.col); ficha.hidden = false;
      const falta = !con && !si && sel === "titulo" ? `Te faltan títulos: ${titulos()} de 3` : !con && !si ? `Primero: ${N[n.padre].n}` : !casa ? "Solo en tu casa" : "Todavía no te alcanza";
      ficha.innerHTML = `<div class="kx-hoja" data-r="${c ? c.r : "0"}"><div class="kx-sub"><i>${c ? c.n : "Tronco común"}</i>${RANGO[n.tam]}</div><div class="kx-cab"><i>${A.svg(n.ico)}</i><h3 style="font-size:calc(var(--u)*${Math.min(n.n.length > 18 ? 3.9 : 5, 41 / Math.max(...n.n.split(" ").map(p => p.length))).toFixed(2)})">${n.n}</h3></div><p>${n.txt}</p>
        ${si ? "" : `<ul class="kx-pide">${l.map(p => `<li class="${p.ok ? "" : "no"}">${p.txt}</li>`).join("")}</ul>`}
        <button type="button" class="kx-va"${!si && ok && casa ? "" : " disabled"}>${si ? "Ya la tienes" : ok && casa ? "APRENDER" : falta}</button>${si && casa && sueltaBien(sel) ? `<button type="button" class="kx-baja">Darla de baja (te regresan $${costo(sel).dinero} y los créditos)</button>` : ""}</div>`;
      if (entra) { ficha.style.animation = "none"; void ficha.offsetWidth; ficha.style.animation = ""; }
    }
    function elige(id, mueve = true, foco = false) {
      const cambia = id !== sel; sel = id; if (cambia) { api.suena("mueve"); pintaFicha(true); pintaCr(); } else pintaFicha(false); pintaNodos();
      if (mueve && id) { const n = N[id], v = vista(); meta = { x: n.x + v.dx / Math.max(cam.z, 0.78), y: n.y + v.dy, z: Math.max(meta.z, 0.78) }; } if (foco && id) bn[id].focus({ preventScroll: true });
    }
    const vista = () => (innerWidth > 760 ? { dx: innerWidth * 0.11, dy: 30 } : { dx: 0, dy: 170 });
    const lejos = () => { if (meta.z > zMin() * 1.001) return; meta.x = 1300 + (innerWidth > 760 ? innerWidth * 0.107 / meta.z : 0); meta.y = 725; };   // hasta atrás: el árbol completo, a un lado de la ficha
    const zLlena = () => Math.max(innerWidth / W, innerHeight / H), zMin = () => Math.max(Math.min(innerWidth * 0.72 / W, innerHeight * 0.86 / H), innerWidth / (FX.x1 - FX.x0), innerHeight / (FX.y1 - FX.y0)), acota = (m, z = m.z) => { const z2 = Math.min(1.7, Math.max(zMin(), z)), a = innerWidth / 2 / z2, b = innerHeight / 2 / z2; return { x: Math.min(FX.x1 - a, Math.max(FX.x0 + a, m.x)), y: Math.min(FX.y1 - b, Math.max(FX.y0 + b, m.y)), z: z2 }; };   // zMin: el árbol completo cabe a un lado de la ficha
    function irCarrera(k) { const c = CARRERAS[k], xs = c.ids.map(i => N[i].x), ys = c.ids.map(i => N[i].y); meta = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 + 60, z: Math.min(1.1, innerWidth / (Math.max(...xs) - Math.min(...xs) + 420)) }; const sig = c.ids.find(i => !tengo.has(i) && conecta(i)) || c.ids.find(i => !tengo.has(i)) || c.ids[0]; elige(sig, false, true); }

    function muestraRank(id) {
      const n = N[id], c = carrDe(id), grande = n.tam >= 4, cuenta = c ? `${c.n} · ${c.ids.filter(tiene).length} de ${c.ids.length}` : "Tronco común"; dlg.style.setProperty("--c", n.col);
      rank.innerHTML = `<div><b>${n.tam === 5 ? "¡TE <i>TITULASTE!</i>" : grande ? "¡<i>TÍTULO</i> NUEVO!" : "RANK <i>UP!</i>"}</b><span>${n.n} · ${cuenta}</span></div>`;
      if (grande) { const q = A.lienzo(520, 520), g = q.getContext("2d"); g.translate(260, 590); g.scale(9.6, 9.6); try { api.avatar(g, { x: 0, y: 0, dir: "down", mov: false, paso: 0 }); rank.appendChild(q); } catch (e) { /* sin retrato */ } }
      rank.hidden = false; rank.style.animation = "none"; void rank.offsetWidth; clearTimeout(muestraRank.t); muestraRank.t = setTimeout(() => { rank.hidden = true; }, 1680);
      api.suena(grande ? "golpe" : "ok"); setTimeout(() => api.suena("tiras"), 130);
    }
    function compra(id) {
      if (tengo.has(id)) return; if (!aprende(id)) { api.suena("no"); ficha.style.animation = "none"; void ficha.offsetWidth; ficha.style.animation = "kx-ficha .16s both"; return; }
      anima.push({ id, t0: real() }); const n = N[id]; for (let i = 0; i < 46; i++) { const a = Math.random() * TAU, v = 90 + Math.random() * 420; luces.push({ x: n.x, y: n.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t0: real() + 430, vida: 500 + Math.random() * 700, r: 2 + Math.random() * 4, col: i % 3 ? n.col : "#fff" }); }
      setTimeout(() => { if (dlg.open) muestraRank(id); }, 400); pintaSavia(); pintaNodos(); pintaFicha(); pintaCr(); bn[id].focus({ preventScroll: true });
    }

    /* ---------- cámara, partículas y luz que corre por las ramas ---------- */
    const motas = Array.from({ length: 70 }, (_, i) => ({ x: Math.random(), y: Math.random(), v: 0.012 + Math.random() * 0.04, r: 0.8 + Math.random() * 2.8, f: Math.random() * TAU, n: i }));
    function cuadro() {
      if (!dlg.open) { vivo = false; return; } requestAnimationFrame(cuadro); const t = real(), dt = Math.min(0.05, (t - ultT) / 1000); ultT = t;
      meta = acota(meta); const k = 1 - Math.exp(-dt * 6.5); cam.x += (meta.x - cam.x) * k; cam.y += (meta.y - cam.y) * k; cam.z += (meta.z - cam.z) * k; const q = acota(cam); cam.x = q.x; cam.y = q.y;
      const z = Math.max(cam.z, zMin()), ox = innerWidth / 2 - cam.x * z, oy = innerHeight / 2 - cam.y * z; mundo.style.transform = `translate(${ox.toFixed(2)}px,${oy.toFixed(2)}px) scale(${z.toFixed(4)})`;
      const pw = innerWidth, ph = innerHeight; if (aire.width !== pw || aire.height !== ph) { aire.width = pw; aire.height = ph; } gA.clearRect(0, 0, pw, ph); gA.globalCompositeOperation = "lighter";
      motas.forEach(m => { const y = ((m.y - t / 1000 * m.v) % 1 + 1) % 1, xx = (m.x + Math.sin(t / 2600 + m.f) * 0.02) * pw, wx = (xx - ox) / z / W, a = 0.25 + 0.4 * Math.sin(t / 700 + m.f) ** 2; gA.fillStyle = wx < 0.42 ? `rgba(255,196,110,${a})` : `rgba(150,170,255,${a})`; gA.beginPath(); gA.arc(xx, y * ph, m.r * (0.6 + z * 0.6), 0, TAU); gA.fill(); });
      gA.save(); gA.translate(ox, oy); gA.scale(z, z);
      tengo.forEach(id => { const p = E && E[id]; if (!p || anima.some(a => a.id === id)) return; const f = (t / 2600 + N[id].sem * 0.137) % 1.9; if (f > 1) return; const i = f * (p.length - 1), a = p[Math.floor(i)], b = p[Math.min(p.length - 1, Math.floor(i) + 1)], h = i % 1, px = a[0] + (b[0] - a[0]) * h, py = a[1] + (b[1] - a[1]) * h; gA.fillStyle = N[id].col; gA.globalAlpha = 0.5 * Math.sin(f * Math.PI); gA.beginPath(); gA.arc(px, py, 11, 0, TAU); gA.fill(); gA.globalAlpha = 1; gA.fillStyle = "#fff"; gA.beginPath(); gA.arc(px, py, 3, 0, TAU); gA.fill(); });
      for (let i = anima.length - 1; i >= 0; i--) { const a = anima[i], f = (t - a.t0) / 440, l = E[a.id] ? camino(a.id) : []; if (f >= 1) { anima.splice(i, 1); pintaSavia(); continue; } l.forEach((p, j) => { const k2 = Math.min(1, Math.max(0, f * l.length - j)); if (k2 > 0) A.savia(gA, p, N[a.id].col, k2); }); }
      for (let i = luces.length - 1; i >= 0; i--) { const l = luces[i], f = (t - l.t0) / l.vida; if (f < 0) continue; if (f >= 1) { luces.splice(i, 1); continue; } l.x += l.vx * dt; l.y += l.vy * dt; l.vx *= 0.955; l.vy = l.vy * 0.955 - 14 * dt; gA.globalAlpha = 1 - f; gA.fillStyle = l.col; gA.beginPath(); gA.arc(l.x, l.y, l.r, 0, TAU); gA.fill(); } gA.restore(); gA.globalAlpha = 1; gA.globalCompositeOperation = "source-over";
    }
    function abrir(menu = false) {
      if (dlg.open) return; desdeMenu = menu; pintaArbol(); if (!menu) mia = api.pausa(); pintaSavia(); sel = null; const corte = $(".kx-corte");
      dlg.showModal(); corte.classList.remove("kx-corte--va"); void corte.offsetWidth; corte.classList.add("kx-corte--va"); api.suena("abre"); cam = { x: 1300, y: 1150, z: 1.25 }; meta = { x: 1300, y: 725, z: zLlena() }; luces = []; anima = [];
      pintaCr(); pintaNodos(); ficha.hidden = true; const sig = orden.find(id => puede(id)) || orden.find(id => !tengo.has(id) && conecta(id)) || "titulo"; elige(sig, false, true); if (!vivo) { vivo = true; ultT = real(); requestAnimationFrame(cuadro); }
    }
    const cerrar = () => { if (dlg.open) dlg.close(); };
    dlg.addEventListener("close", () => { api.suena("cierra"); rank.hidden = true; if (mia) api.sigue(); mia = false; if (!desdeMenu) api.alCerrar(); });
    dlg.addEventListener("click", ev => {
      const b = ev.target.closest("button"); if (!b) return; if (b.dataset.id) { if (movio) return; b.dataset.id === sel && (clicSel || !ev.detail) ? compra(sel) : elige(b.dataset.id); clicSel = true; }
      else if (b.dataset.car) irCarrera(b.dataset.car); else if (b.matches(".kx-va")) compra(sel); else if (b.matches(".kx-x")) cerrar();
      else if (b.matches(".kx-baja")) { if (baja(sel)) { api.suena("cierra"); pintaSavia(); pintaNodos(); pintaFicha(); pintaCr(); bn[sel].focus({ preventScroll: true }); } }
      else if (b.matches(".kx-re")) { if (!confirma) { confirma = 1; b.classList.add("kx-re--seguro"); b.textContent = "¿Seguro? Te regresan créditos y dinero, los materiales no"; } else { reinicia(); api.suena("golpe"); pintaSavia(); elige("prope"); pintaCr(); pintaNodos(); } }
    });
    let clicSel = false, movio = false; dlg.addEventListener("focusin", ev => { const id = ev.target.dataset && ev.target.dataset.id; if (id && id !== sel) { clicSel = false; elige(id, !ded.size); } });
    dlg.addEventListener("keydown", ev => {
      const k = ev.key.toLowerCase(), d = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] }[k];
      if (k === "k" && !ev.repeat) { ev.preventDefault(); cerrar(); return; } if (k === "+" || k === "=") meta.z *= 1.2; if (k === "-") { meta.z = Math.max(zMin(), meta.z / 1.2); lejos(); }
      if (!d || !ev.target.dataset || !ev.target.dataset.id) return; const n = N[ev.target.dataset.id]; let m = null, md = 1e9;
      for (const id of orden) { const o = N[id], dx = o.x - n.x, dy = o.y - n.y, av = dx * d[0] + dy * d[1], la = Math.abs(dx * d[1]) + Math.abs(dy * d[0]); if (av < 12 || la > av * 1.7) continue; const v = av + la * 1.9; if (v < md) { md = v; m = id; } }
      if (m) { ev.preventDefault(); clicSel = true; elige(m, true, true); }                          // (si ya no hay para allá, el mando brinca a los botones de abajo)
    });
    // mover con el mouse o el dedo, rueda y pellizco
    const ded = new Map(); let pell = 0, ini = null;
    ver.addEventListener("pointerdown", ev => { ded.set(ev.pointerId, [ev.clientX, ev.clientY]); movio = false; ini = [ev.clientX, ev.clientY]; pell = 0; });
    dlg.addEventListener("pointermove", ev => { const a = ded.get(ev.pointerId); if (!a) return; if (!movio && Math.hypot(ev.clientX - ini[0], ev.clientY - ini[1]) < 7 && ded.size < 2) return; if (!movio) { movio = true; ver.classList.add("kx-ver--jala"); try { ver.setPointerCapture(ev.pointerId); } catch (e) { /* ya no está */ } }
      if (ded.size === 1) { const z = Math.max(cam.z, zMin()); meta.x = cam.x -= (ev.clientX - a[0]) / z; meta.y = cam.y -= (ev.clientY - a[1]) / z; meta.z = cam.z; }
      ded.set(ev.pointerId, [ev.clientX, ev.clientY]); if (ded.size === 2) { const [p, q] = [...ded.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pell) { meta.z *= d / pell; cam.z = meta.z; } pell = d; } });
    const suelta = ev => { ded.delete(ev.pointerId); pell = 0; ver.classList.remove("kx-ver--jala"); if (movio) setTimeout(() => { movio = false; }, 30); }; ["pointerup", "pointercancel"].forEach(t => dlg.addEventListener(t, suelta));
    ver.addEventListener("wheel", ev => { ev.preventDefault(); const z0 = Math.max(meta.z, zMin()), z1 = Math.min(1.7, Math.max(zMin(), z0 * (ev.deltaY < 0 ? 1.16 : 1 / 1.16))), dx = ev.clientX - innerWidth / 2, dy = ev.clientY - innerHeight / 2; meta.x += dx / z0 - dx / z1; meta.y += dy / z0 - dy / z1; meta.z = z1; if (ev.deltaY > 0) lejos(); }, { passive: false });

    /* ---------- lo demás de tu casa ---------- */
    function dormir(dia) { if (est.ult === dia) return null; est.ult = dia; est.noches++; guardar(); const beca = tiene("ad4") ? Math.round((tiene("ad11") ? 120 : 60) * x()) : 0; if (beca) api.paga(-beca); return { beca, libres: libres() }; }
    function fierros(dia) { if (est.fierros === dia) return 0; est.fierros = dia; guardar(); const n = tiene("ad7") ? 2 : 1; api.quitaMat("chatarra", -n); return n; }
    const progreso = () => (tengo.size - 1) / (orden.length - 1);
    let cuartoCv = null, cuartoN = -1; const dibujoCuarto = () => { if (cuartoN !== tengo.size) { cuartoN = tengo.size; const l = [...new Set([...tengo].map(id => N[id].car).filter(Boolean))].map(k => CARRERAS[k].col); cuartoCv = A.cuarto(0.04 + progreso() * 0.96, l.length ? l : ["#ffd66e"]); } return cuartoCv; };
    const K = Object.assign(poder, { tiene, suma, x, abrir, cerrar, dlg, aplica, aprende, baja, reinicia, puede, conecta, libres, ganados, gastados, dormir, fierros, progreso, dibujoCuarto, cuantas: () => tengo.size - 1, total: orden.length - 1, est, compra, elige, __pon: l => { tengo = new Set(["raiz", ...l]); guardar(); aplica(); } });
    aplica(); return K;
  }
  global.Arbol = { crear };
})(typeof window !== "undefined" ? window : globalThis);
