/* =====================================================================================================
   🎬 EL PASADO DE DAVID PRO — cutscene de 4:30 (la abre mapa.js con la misión «El pasado de David Pro»)
   Rola: «…con lentitud poderosa» (Chris Christodoulou · Risk of Rain 2). Tranquila 0:00–2:08, intensa 2:08–4:04,
   chill 4:04–4:30 con fade out. Todo va con el segundo de la rola (T).
   Se dibuja en coordenadas de 360 px de alto y se escala a la pantalla (ES). Los fondos son un shader (cielo) y encima va un brillo (bloom).
     · LINEAS: lo que dice David [segundo, texto].      · ESCENAS: [desde, hasta, función(t local, p 0..1, T)].
   Uso: CineDavid.iniciar({ audio, volumen, alVolumen(v), avatar, david, jugador, jp, luigi, lideres, rexi: { img, cuadros }, hocico: cuadros, alTerminar(saltada) }).
   ===================================================================================================== */
(() => {
  "use strict";
  const FIN = 270, GOLPE = 128, CHILL = 244, TAU = Math.PI * 2, H = 360;
  // ►► los diálogos. Si empieza con "!" sale en letras gigantes
  const LINEAS = [
    [2, "Siéntate. Pausé la carrera… y yo nunca pauso."], [8, "Te voy a contar todo. Pero esto se queda entre tú y yo."],
    [14.6, "Antes del tiempo, antes de la luz, ya había alguien. El Primogénito."], [21, "No tenía cuerpo. Solo un lugar, su casa, y nadie con quién hablar. Durante eones."],
    [28.2, "Luego nació el mundo. Llegamos nosotros… y para él éramos hormigas."],
    [36.6, "Cuando empezó a debilitarse, le prestó un poco de su luz a un reloj viejísimo para que cuidara su casa."], [44, "Áureo. Él lo olvidó. Áureo nunca olvidó su deber."],
    [50.6, "Siglos después, un señor construyó una escuela justo encima. Piedra por piedra, con sus manos."], [57.6, "Teocles. Cuando murió, se quedó aquí… y se le fue pegando un poder que no era suyo."], [64.6, "Creyó que era una bendición. Era una invitación."],
    [70.6, "Y la escuela se puso rara. Un hombre lobo. Un jefe gigante en el coliseo. Una disco escondida."], [77.2, "A todos les pareció normal. Pero cada cosa rara era un pedacito de él que se le escapaba."], [83.4, "Se estaba vaciando. Se estaba muriendo. Y su orgullo no lo dejaba decirlo."],
    [89, "Yo era el de hasta atrás. Al que nadie pela. Pero un gamer reconoce un glitch cuando lo ve."], [96, "Seguí un aro dorado por las paredes… y lo encontré. Casi apagado."], [102, "Le dije: «Quédate aquí. Conmigo». Y le di mi alma de refugio."],
    [108.6, "Aceptó por pura conveniencia. Borró mi fecha, mi foto… y se convenció de que él me había creado."], [115.6, "«Es mi disfraz», decía. Y yo, callado."], [120.4, "Porque con él adentro… empecé a entenderlo"], [126, "!TODO."],
    [129.2, "Vi cómo funciona. Vi por qué se moría."], [134.4, "Y decidí salvarlo sin que se enterara."],
    [140.3, "La laptop fue idea mía. Guardé un pedazo de él ahí: david_pro_alma.exe. Un respaldo."], [146.6, "Él cree que es su nido. Que él la escogió."],
    [151.3, "El sello también fui yo. Una tapa en mi alma, para que dejara de gotearse."], [157.4, "Él cree que lo encerraron."], [161, "Lo estábamos cuidando."],
    [165.3, "Conmigo conoció la comida. La risa. Ganar en la última vuelta."], [171.6, "Me agarró cariño. Pero primero muerto que admitirlo."],
    [178.3, "Yo necesitaba saber una cosa: ¿me quiere… o nomás me usa?"], [184.4, "Y para saberlo tenía que ponerme en peligro. De verdad."],
    [190.3, "Entonces llegaste tú."], [194, "JP. Rexi. Luigi. Hora Simen. La Aglomeración. Te vi tirarlos a todos."], [201.2, "Te dejé hacerte más fuerte que él. A propósito."],
    [207.2, "El cráneo, la ropa podrida, el grito, el baño… puro teatro. Te dejé la compu prendida."], [213.4, "Rompiste su respaldo. Ahora, si yo muero, él muere. Y él no lo sabe."],
    [219.3, "Áureo estorbaba por deber. Teocles, por amor a su escuela."], [225.4, "Cayeron los dos. Y se partió el sello."],
    [231.2, "Ya salió. Y se hizo un cuerpo de verdad: un constructo de lo que él quiera ser."], [237.4, "Está desatado. Se cree libre… pero su alma sigue amarrada a la mía."],
    [246.4, "Todos creen que desperté. Nunca estuve dormido."], [251.6, "Falta una prueba: ver si escoge su orgullo… o me escoge a mí."], [257.6, "Así que te reto. Voy a perder, ya lo sé. De eso se trata."], [263.4, "No le digas nada, ¿va?   …iiieeeuuu."]];
  // la fuerza de los bajos de la rola, 10 veces por segundo (0-9): los golpes de cámara y los brillos siguen esto
  const BAJOS = "00000000000000000000000000111111100000110000000000011100000000011111000000000111110000000010000000000011100000000001111100000001222111111100111100000000011111100000001111111000000222211111100111111100000011111111111001111111110000221111111100111111000000011111110000001111110000000111111111000111110000000011111100000001111110000000111111111100111111100000011111110000001211111111100111111111111111111000000012211111111001111111000000111111111111011111111110111111111100001111111111111111111111111111111010010001110110000000111110000000222211111111011111111100001111100001000111111111100122211111111111111111111111111111111110111111111100122221111111111111111100111111111100000111111100111122111111111111111111110101111111110001211111111110122111111111111111111111111111111110000221111111111121111111111111111111111102222111111111211111111111122111111111111111111111111111111111111211111111222132222222111111111111112111211111111111111111010111122222211111112111111111111111111111111122211111222123322222122112222111111111221111111111111111111111122222222221112221111111111111111111111132222121122222222111111112211111111111111111111111122222221121122222222112122211111111111221111111111232222112222123332222111112111111222112464222224324454648778787765446665333322211111100000013922333434344433333332322223333222222222221111110037233333434433443343343333222222111000000000000003944443454443433443333322332222322222222232332110923222333455544333444454533333334444344443444542093344544333344444222222233322233332222211121222282333333333323333334444444434333333333343433343339343444543444444545444344434433333333233332333369333343209338222239233444202234375223231533445848121223327411000009328111121109322224333333333239222233329310000016627522000005533332005822000007633334339431000009228223334009423333344444433219133344439333000009229320003229222104243565454329343234429322000009339243100009234434348543333307322233328421000009325723333304822395114446643219244334329533000009129422222209222233434544376358333344239325338327343312212219219124151523233538434332327321000009217322232227129121118211117209122222228111000007426522333336400002006702222326722233319322000009228223320019108002002202127118011122239332000008118122333239223334333360654538233334329334110008318333332009192743291921172905422223229323000009325522233225522234124426635538243233333194111218219113224218339333225723227119319329229439217218216107103229109003223543235465679855544332222222211111111111111111111111111111111101111101111011101100101000100000001111111111122232222222332222222233333332222221111111111111111111111111111111111101000000000000000000000111111111111111111001111111101100011100111111110001110111111111111111111110000111111";
  const bajo = T => { const i = Math.max(0, T * 10), a = +BAJOS[Math.floor(i)] || 0, b = +BAJOS[Math.floor(i) + 1] || 0; return (a + (b - a) * (i % 1)) / 9; };

  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mez = (a, b, q) => a + (b - a) * q, sua = q => { q = cl(q); return q * q * (3 - 2 * q); };
  const sale = q => 1 - Math.pow(1 - cl(q), 3), az = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const entra = (t, a, d = 0.8) => sua((t - a) / d), ventana = (t, a, b, d = 0.5) => Math.min(entra(t, a, d), 1 - entra(t, b - d, d));
  let g, W = 640, cx = 320, O = null, raf = 0, ui = null, REDUCE = false, ES = 2;
  const IMG = {}, carga = (k, u) => { const i = new Image(); i.src = new URL(u, document.baseURI).href; IMG[k] = i; };
  const hay = k => IMG[k] && IMG[k].complete && IMG[k].naturalWidth > 0;

  /* ---------- piezas ---------- */
  const fondo = (...cs) => {
    let f = cs[0];
    if (cs.length > 1) { f = g.createLinearGradient(0, 0, 0, H); cs.forEach((c, i) => f.addColorStop(i / (cs.length - 1), c)); }
    g.fillStyle = f; g.fillRect(-60, -60, W + 120, H + 120);
  };
  const MANCHA = {};
  const mancha = col => {
    if (MANCHA[col]) return MANCHA[col];
    const cv = document.createElement("canvas"), k = cv.getContext("2d"), q = k.createRadialGradient(64, 64, 0, 64, 64, 64); cv.width = cv.height = 128;
    for (let i = 0; i <= 10; i++) q.addColorStop(i / 10, `rgba(${col},${Math.pow(1 - i / 10, 2.1)})`);
    k.fillStyle = q; k.fillRect(0, 0, 128, 128); return (MANCHA[col] = cv);
  };
  const luz = (x, y, r, col, a = 1) => { if (a <= 0.003 || r <= 0) return; g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha *= cl(a); g.drawImage(mancha(col), x - r, y - r, r * 2, r * 2); g.restore(); };
  const con = (a, f, modo) => { if (!(a > 0.004)) return; g.save(); g.globalAlpha *= cl(a); if (modo) g.globalCompositeOperation = modo; f(); g.restore(); };
  const en = (x, y, f, rot = 0, sx = 1, sy = sx) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(sx, sy); f(); g.restore(); };
  const rect = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const poli = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.closePath(); g.fill(); };
  const bola = (c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const abanico = (c, x, y, n, ancho, giro) => { for (let i = 0; i < n; i++) { const a = i * TAU / n + giro; poli(c, [x, y], [x + Math.cos(a) * 720, y + Math.sin(a) * 720], [x + Math.cos(a + ancho) * 720, y + Math.sin(a + ancho) * 720]); } };
  /* ---------- 🌌 fondos con shader: 0 nebulosa · 1 remolino de energía · 2 cielo con nubes · 3 túnel · 4 planeta ---------- */
  const FS = `precision highp float; uniform vec2 L,R; uniform float t,m,k; uniform vec3 a,b,c;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float v=0.,w=.5;for(int i=0;i<5;i++){v+=w*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;w*=.5;}return v;}
  void main(){vec2 q=vec2(gl_FragCoord.x/R.x*L.x,(1.-gl_FragCoord.y/R.y)*L.y),p=(q-c.xy)/180.;float r=length(p)+1e-4,al=1.;vec3 o=vec3(0.);
   if(m<.5){vec2 u=p*1.25+vec2(t*.02,0.);float f=fbm(u+fbm(u*1.7+t*.03)*1.5),e=fbm(u*2.3-t*.02+4.);o=a*(.08+pow(f,2.4)*1.5)+b*pow(f*e,2.)*3.4;}
   else if(m<1.5){float w=.75/(r+.28)-t*.3;vec2 u=mat2(cos(w),sin(w),-sin(w),cos(w))*p;float f=fbm(u*2.1+fbm(u*3.+t*.2)*.9);o=a*(.05+pow(f,2.3)*exp(-r*.6)*1.7)+b*(pow(f,5.)*exp(-r*.8)*3.2+.012/(r*r+.08));}
   else if(m<2.5){float y=q.y/L.y;vec2 u=vec2(p.x*.8+t*.03,p.y*2.4);float f=fbm(u+fbm(u*1.4+t*.02)*1.1);o=mix(a,b,pow(y,1.4));o=mix(o,o*.42+a*.12,smoothstep(.42,.72,f)*(1.-y*.65));o+=b*pow(f,4.)*(1.2+k*2.);}
   else if(m<3.5){vec2 d=p/r;float z=.7/r+t*1.7;float f=fbm(d*1.9+vec2(z*.55,z)),e=fbm(d*3.3+z*1.3);o=(a*pow(f,2.2)*1.35+b*pow(e,4.)*2.2)*smoothstep(.02,1.1,r);}
   else{vec2 u=(q-c.xy)/c.z;float d=dot(u,u);if(d<1.){vec3 w=vec3(u,sqrt(1.-d));vec2 v=vec2(w.x,w.z*1.3)*2.3+vec2(t*.02,3.);float f=fbm(v*1.5),l=smoothstep(.5,.53,f),lz=.35+.65*smoothstep(.75,0.,w.z);
     o=mix(mix(a*.55,a*1.25,fbm(v*5.)),mix(b,b*vec3(1.5,1.25,.6),fbm(v*4.)),l)*lz;o=mix(o,vec3(.9,.95,1.)*lz,smoothstep(.52,.8,fbm(v*1.3+vec2(t*.05,9.)))*.75);o+=vec3(1.,.75,.35)*l*pow(n(v*26.),12.)*2.*(1.-lz*.6);o+=vec3(.35,.65,1.)*pow(1.-w.z,3.)*.9;}
     else{al=exp(-(sqrt(d)-1.)*16.);o=vec3(.35,.65,1.)*al*.85;}}
   gl_FragColor=vec4(o*(m<3.5?1.+k*.45:1.),al);}`;
  let GL = null;
  function iniciarGL() {
    if (GL !== null) return; GL = false;
    try {
      const cv = document.createElement("canvas"); cv.width = 576; cv.height = 324; const x = cv.getContext("webgl", { premultipliedAlpha: true, antialias: false }); if (!x) return;
      const pr = x.createProgram(); [[x.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"], [x.FRAGMENT_SHADER, FS]].forEach(([tipo, src]) => { const o = x.createShader(tipo); x.shaderSource(o, src); x.compileShader(o); if (!x.getShaderParameter(o, x.COMPILE_STATUS)) throw new Error(x.getShaderInfoLog(o)); x.attachShader(pr, o); });
      x.linkProgram(pr); if (!x.getProgramParameter(pr, x.LINK_STATUS)) throw new Error("link"); x.useProgram(pr);
      x.bindBuffer(x.ARRAY_BUFFER, x.createBuffer()); x.bufferData(x.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), x.STATIC_DRAW); const l = x.getAttribLocation(pr, "p"); x.enableVertexAttribArray(l); x.vertexAttribPointer(l, 2, x.FLOAT, false, 0, 0);
      const u = {}; "L R t m k a b c".split(" ").forEach(q => u[q] = x.getUniformLocation(pr, q)); GL = { cv, x, u };
    } catch (e) { console.warn("Cutscene: sin shader, uso fondos 2D", e); }
  }
  // pinta el fondo m con los colores ca y cb ("r,g,b"). Si no hay WebGL se queda el degradado que ya estaba
  function cielo(m, T, ca, cb, o = {}) {
    if (!GL || GL.x.isContextLost()) return;
    const { cv, x, u } = GL, v = q => q.split(",").map(n => n / 255); x.viewport(0, 0, cv.width, cv.height); x.uniform2f(u.L, W, H); x.uniform2f(u.R, cv.width, cv.height); x.uniform1f(u.t, T); x.uniform1f(u.m, m); x.uniform1f(u.k, o.k || 0); x.uniform3fv(u.a, v(ca)); x.uniform3fv(u.b, v(cb)); x.uniform3f(u.c, o.x ?? cx, o.y ?? 165, o.r || 1);
    x.clearColor(0, 0, 0, 0); x.clear(x.COLOR_BUFFER_BIT); x.drawArrays(x.TRIANGLES, 0, 3); con(o.a ?? 1, () => g.drawImage(cv, m === 4 ? 0 : -8, m === 4 ? 0 : -5, m === 4 ? W : W + 16, m === 4 ? H : H + 10));
  }
  const ORO = "255,205,96", MOR = "168,108,255", AZU = "110,190,255";
  function estrellas(T, n = 130, vx = 0, vy = 0, a = 1) {
    for (let i = 0; i < n; i++) {
      const z = 0.3 + az(i, 3), x = (((az(i) * W + T * vx * z) % W) + W) % W, y = (((az(i, 2) * H + T * vy * z) % H) + H) % H, b = a * (0.35 + 0.65 * Math.abs(Math.sin(T * (0.5 + az(i, 4)) + i))), m = z > 1.15 ? 2 : 1;
      rect(i % 9 ? `rgba(225,225,255,${b})` : `rgba(${ORO},${b})`, x | 0, y | 0, m, m);
    }
  }
  function polvo(T, n, col, a = 0.6, sube = 8) {
    for (let i = 0; i < n; i++) { const y = H - ((T * sube * (0.5 + az(i, 5)) + az(i, 6) * H) % H), x = az(i, 7) * W + Math.sin(T * 0.6 + i) * 8, m = i % 5 ? 1 : 2; rect(`rgba(${col},${a * (0.4 + 0.6 * Math.abs(Math.sin(T + i)))})`, x | 0, y | 0, m, m); }
  }
  // el aro dorado: su cara. Halo doble con picos, como el que trae en la pelea
  function aro(x, y, r, T, a = 1, gros = 0.12) {
    if (r < 1 || a <= 0) return;
    luz(x, y, r * 2.6, ORO, 0.42 * a); g.save(); g.globalAlpha *= cl(a); g.translate(x, y); g.rotate(T * 0.25);
    g.beginPath(); g.arc(0, 0, r, 0, TAU);
    [[1.9, "#5a2d0c", 1.6], [1.2, "#f2a93b", 1], [0.45, "#fff2c4", 0.5]].forEach(([k, c, m]) => { g.lineWidth = Math.max(m, r * gros * k); g.strokeStyle = c; g.stroke(); });
    if (r > 9) { g.strokeStyle = "rgba(255,214,120,.75)"; g.lineWidth = Math.max(0.6, r * 0.028); g.beginPath(); g.arc(0, 0, r * 0.76, 0, TAU); g.moveTo(r * 1.2, 0); g.arc(0, 0, r * 1.2, 0, TAU); g.stroke(); }
    for (let i = 0; i < 8; i++) { const k = r * (i % 2 ? 0.2 : 0.46), w = r * (i % 2 ? 0.045 : 0.085); poli("#ffdf8c", [r + k, 0], [r, w], [r - k * 0.8, 0], [r, -w]); poli("#fffbe8", [r + k * 0.6, 0], [r, w * 0.45], [r - k * 0.45, 0], [r, -w * 0.45]); g.rotate(TAU / 8); }
    g.restore();
  }
  const imagen = (k, x, y, r, rot, a, modo = "lighter") => { if (hay(k)) con(a, () => en(x, y, () => { const im = IMG[k], h = r * im.naturalHeight / im.naturalWidth; g.drawImage(im, -r, -h, r * 2, h * 2); }, rot), modo); };
  // el Primogénito sin cuerpo: plasma, listones de esencia, su mandala y el aro. vida = qué tan lleno está (0..1)
  function dios(x, y, s, T, vida = 1) {
    if (s < 1) return; const v = cl(vida), lat = 1 + 0.05 * Math.sin(T * 1.7);
    luz(x, y, s * 4.2 * (0.4 + 0.6 * v), "110,50,210", 0.42 * v + 0.08); luz(x - s * 0.8, y + s * 0.6, s * 2.2 * v, AZU, 0.18 * v); luz(x + s * 0.8, y - s * 0.7, s * 2 * v, "255,90,200", 0.16 * v);
    if (s > 20) imagen("circulo", x, y, s * 2.5 * lat, -T * 0.12, 0.22 * v);
    imagen("mandala", x, y, s * 1.65 * lat, T * 0.22, 0.14 + 0.34 * v);
    g.save(); g.globalCompositeOperation = "lighter"; const n = Math.round(5 + 11 * v), P = 12;
    for (let i = 0; i < n; i++) {                                                       // listones que se adelgazan hacia la punta
      const a0 = i * TAU / n + T * 0.13 * (i % 2 ? 1 : -1), l = s * (1 + 1.5 * v * (0.6 + 0.4 * Math.sin(T * 0.9 + i * 2.1))), A = [], B = [];
      for (let k = 0; k <= P; k++) { const q = k / P, a = a0 + Math.sin(T * 0.8 + i * 1.3 + q * 4) * 0.6 * q, d = s * 0.3 + l * q, w = s * 0.12 * (1 - q) * (0.7 + 0.5 * Math.sin(q * 6 + T * 2 + i)), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * 0.94 - s * 0.35 * q * q, c = Math.cos(a + 1.57) * w, e = Math.sin(a + 1.57) * w; A.push([X + c, Y + e]); B.unshift([X - c, Y - e]); }
      poli(`rgba(${[MOR, "255,130,220", AZU, MOR][i % 4]},${0.2 + 0.2 * v})`, ...A, ...B);
    }
    for (let i = 0; i < Math.round(26 * v); i++) { const a = T * (0.4 + az(i, 131)) * (i % 2 ? 1 : -1) + i * 2.4, d = s * (0.8 + az(i, 132) * 1.6), b = 0.5 + 0.5 * Math.sin(T * 5 + i), m = Math.max(0.7, s * 0.035); g.fillStyle = `rgba(${i % 3 ? "255,236,190" : "225,190,255"},${b})`; g.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.75, m, m); }
    g.restore();
    con(0.5 + 0.4 * v, () => { const q = g.createRadialGradient(x, y, 0, x, y, s * 0.6); q.addColorStop(0, "#fff"); q.addColorStop(0.16, "#f6e4ff"); q.addColorStop(0.42, "#a35cf0"); q.addColorStop(0.8, "#35106e"); q.addColorStop(1, "#160530"); g.fillStyle = q; g.beginPath(); g.arc(x, y, s * 0.6, 0, TAU); g.fill();
      g.globalCompositeOperation = "lighter"; for (let i = 0; i < 9; i++) { const a = i * TAU / 9 - T * 0.7, e = s * (0.36 + 0.14 * Math.sin(T * 2 + i * 1.9)); g.strokeStyle = i % 2 ? "rgba(255,170,235,.55)" : "rgba(160,200,255,.55)"; g.lineWidth = Math.max(0.6, s * 0.035); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.9) * e * 0.7, y + Math.sin(a + 0.9) * e * 0.7, x + Math.cos(a) * e, y + Math.sin(a) * e); g.stroke(); } });
    luz(x, y, s * 0.5 * lat, "255,235,255", 0.4 + 0.5 * v);
    aro(x, y, s * 0.62, T, 0.4 + 0.6 * v);
  }
  // el Primogénito con cuerpo (su sprite de la pelea). o.forma 1 = dentro de la laptop · 2 = el constructo, desatado
  function ser(x, y, alto, T, o = {}) {
    const dos = (o.forma || 2) === 2, k = dos ? "dios2" : "dios1", cw = dos ? 218 : 209, ch = dos ? 240 : 213, n = dos ? 6 : 7, ab = o.abre ?? 1, yc = y - alto * 0.12;
    luz(x, yc, alto * 1.05, dos ? "150,60,200" : MOR, 0.32 * ab); if (dos) imagen("circulo", x, yc, alto * 0.82 * ab, -T * 0.35, 0.5 * ab); imagen("mandala", x, yc, alto * 0.6 * ab, T * 0.35, dos ? 0.5 * ab : 0.9 * ab, "source-over");
    if (dos && hay("ala")) [[0.6, 1.25, [0.2, 0.02], 1.7], [0.74, 0.62, [0.22, -0.06], 0.9], [0.8, 0.08, [0.2, -0.14], 0]].forEach(([t, an, hom, fa]) => { const L = alto * t * (0.3 + 0.7 * ab), r = an - Math.sin(T * 3.2 + fa) * 0.22 - (1 - ab) * 1.2; [1, -1].forEach(l => { g.save(); g.translate(x + l * alto * hom[0], y + alto * hom[1]); g.scale(l, 1); g.rotate(r); g.globalAlpha *= 0.92; g.drawImage(IMG.ala, -0.11 * L, -0.77 * L, L, L); g.restore(); }); });
    if (dos) con(0.62 * ab, () => { const q = g.createRadialGradient(x, y, alto * 0.1, x, y, alto * 0.62); q.addColorStop(0, "rgba(16,4,34,1)"); q.addColorStop(0.55, "rgba(22,6,44,.75)"); q.addColorStop(1, "rgba(22,6,44,0)"); g.fillStyle = q; g.fillRect(x - alto, y - alto, alto * 2, alto * 2); });   // sombra entre las alas y él, para que resalte
    if (hay(k)) { const c = Math.floor(T * 8) % n, w = alto * cw / ch; g.drawImage(IMG[k], c * cw, 0, cw, ch, x - w / 2, y - alto / 2, w, alto); } else dios(x, y, alto * 0.25, T);
  }
  function rayo(x0, y0, x1, y1, sem, a, col = "255,225,150") {
    con(a, () => { const n = 12, pts = []; for (let i = 0; i <= n; i++) { const q = i / n, d = Math.sin(q * Math.PI) * 46; pts.push([mez(x0, x1, q) + (az(sem + i, 141) - 0.5) * d, mez(y0, y1, q) + (az(sem + i, 142) - 0.5) * d * 0.4]); } const tr = (w, c) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.stroke(); }; tr(7, `rgba(${col},.25)`); tr(2.6, `rgba(${col},.9)`); tr(1, "#fff"); }, "lighter");
  }
  function espada(x, y, rot, L, a = 1) { con(a, () => en(x, y, () => { luz(0, 0, L * 0.8, ORO, 0.35); poli("#f2a93b", [L * 0.55, 0], [L * 0.4, L * 0.07], [-L * 0.2, L * 0.07], [-L * 0.2, -L * 0.07], [L * 0.4, -L * 0.07]); poli("#fff7dc", [L * 0.55, 0], [-L * 0.2, L * 0.025], [-L * 0.2, -L * 0.025]); rect("#ffdf8c", -L * 0.25, -L * 0.17, L * 0.055, L * 0.34); rect("#b4632a", -L * 0.45, -L * 0.03, L * 0.2, L * 0.06); bola("#fff2c4", -L * 0.47, 0, L * 0.045); }, rot)); }
  // formas hechas de puntos de luz: el dios prueba qué quiere ser antes de quedarse con su cuerpo
  const NC = 620, NP = 1700, CUERPO = "1RjfZYeucHbliNiWoXoMHv3jlveoPZzP1aOgiXVlrVFKQs6RfbhxfJmp5PbgYJluUaQmnIiHxrqWkTMrle2TRSXiksZlhULpStutKO4bjWLPi0xMFSbTRxiuiVJOhHRQYoXqWdWmmrHNgTWQzbhGiSxKUVgShtcsWXtoLxqwiwteGIkxjPf3GvgwOVh4RURbZ0eqgzwndFixgUNfJrTLXqdkTsRVkM1TgFpSHKtGeWbkxNjZmqhlKbVd1vkspfycdyYoXTXaKYLqgXxhjF2ZFSvTWepciKSXKKVKgxighEwRomYTsSYntZfzcu3te3LW2RWdbskIizbUhqWManaSXNfXvUpKJSWigaRPnY3hVpgJTgpZsvGakc0SiJWTdVqlTh5Rrd1MrUgdIb1PgoHofefdHqXmNWutfqahetpxZlKfmPOyexLQqOqLHHqYYwXKmMTXetXogm1b2OWagOmJ0OYRg1TNYaTetmdumIeq0pbSHwjJncniNRxMRoqevGdtfmSqlWyKos4aYkvdPPjVmLkShYhjOMbLOUxhYkKZpKxMi0RORZrUMVsQ1rOOdnruhposSLaZ7bRfiJJKfDi2ITnVTLRQmfKUkditZujXUmkbRcyM4OammwtfQaXej2tIco0VPhuSQULPnasaMTfkhHvMTtgqVXpMcuuupNgueITKpedOhoYrpbzKmdrurZYuokgVYWFUgMHcum3cXZfTHvbVQlyxcoeEnhHDzcmWKRdSsusOyYeMe2iiZVfXcazYLitFXOgidUokwNWOowsusrkLRMfFzKpOafomhzHwxKnOaXGL0RWdypSOYZbpRObHjWhfcsZFaNbpgGjWoZXlsaKayUSe3tgWilRPIvhSLVSSsaYHTS0eofLQxiyRfVXeYQYqUNj2gXJQWNygajdNiJUmcoiZMZnZgkjRnnXxcjUvTMMRgDLRZSTV0rkZbGTsb0RvnWcZVJXIZOYYifgFpdbGSUZJJsvsKVHOnJ0dmq1aaePM0ugVdeg4JZMUiSZRnaTecEm0lbel0PnkqtfYplJwbVskbmknGJaKqvKUZdqcxX3copmlgQZhiTTQqmMQRXhpSisTQrtOeLQZmkMRuejzOnnKZbkz6QRndblsSMtpeepgrckgdCtKVa0bnipnOeWkuqikTWtOehLSZubhdFdPJWrdkocHgaYcngbdETkUfnzpiRyMZRdOdZzXZvXQvRWYYtxTpJl0plzJtMPVYILU", B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-", PUNTOS = {};
  function puntos(q) {
    if (PUNTOS[q]) return PUNTOS[q]; let P = [];
    if (q === "cuerpo") for (let i = 0; i < NP; i++) { const j = i % NC; P.push([(B64.indexOf(CUERPO[j * 2]) + az(i, 152)) / 64 - 0.5, (B64.indexOf(CUERPO[j * 2 + 1]) + az(i, 153)) / 64 - 0.5]); }
    else {
      const cv = document.createElement("canvas"); cv.width = cv.height = 96; const k = cv.getContext("2d", { willReadFrequently: true }); k.font = "78px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(q, 48, 52);
      const d = k.getImageData(0, 0, 96, 96).data, L = []; for (let i = 0; i < 9216; i++) if (d[i * 4 + 3] > 120) { const l = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3, v = i % 96 < 95 ? (d[i * 4 + 4] + d[i * 4 + 5] + d[i * 4 + 6]) / 3 : l; L.push([i % 96 / 96 - 0.5, Math.floor(i / 96) / 96 - 0.5]); if (Math.abs(l - v) > 25 || d[i * 4 + 7] < 120 || d[i * 4 - 1] < 120) for (let z = 0; z < 5; z++) L.push(L[L.length - 1]); }   // más puntos en las orillas: se entiende mejor
      for (let i = 0; i < NP; i++) P.push(L.length ? L[Math.floor(az(i, 151) * L.length)] : [(az(i, 1) - 0.5), (az(i, 2) - 0.5)]);
    }
    return (PUNTOS[q] = P);
  }
  function morfo(x, y, tam, t, T, pasos, a) {                                            // pasos: [segundo, forma]
    let i = 0; while (i + 1 < pasos.length && t >= pasos[i + 1][0]) i++;
    const u = t - pasos[i][0], A = i ? puntos(pasos[i - 1][1]) : null, B = puntos(pasos[i][1]), ta = tam * (pasos[i][1] === "cuerpo" ? 1.24 : 1);
    con(a, () => { for (let k = 0; k < NP; k++) { const q = sale((u - az(k, 161) * 0.14) / 0.3), an = az(k, 162) * TAU, r0 = 200 + az(k, 163) * 260, ax = A ? A[k][0] * tam : Math.cos(an) * r0, ay = A ? A[k][1] * tam : Math.sin(an) * r0 * 0.7, gi = Math.sin(q * Math.PI) * 60, X = x + mez(ax, B[k][0] * ta, q) + Math.cos(an) * gi + Math.sin(T * 6 + k) * 0.8, Y = y + mez(ay, B[k][1] * ta, q) + Math.sin(an) * gi, m = 1 + az(k, 164) * 1.1; g.fillStyle = k % 5 === 0 ? "#fff" : k % 3 ? "rgba(255,205,96,.9)" : "rgba(210,150,255,.9)"; g.fillRect(X, Y, m, m); } }, "lighter");
  }
  const av = (ap, x, y, esc, o = {}) => { if (O.avatar) O.avatar(g, ap, Object.assign({ x, y, dir: "down", esc, paso: 0, mov: false }, o)); };
  function silueta(ap, x, y, esc, col, o) {
    const cv = silueta.cv || (silueta.cv = document.createElement("canvas")), l = 100 * esc, g0 = g; cv.width = cv.height = Math.ceil(l * ES); g = cv.getContext("2d"); g.scale(ES, ES);
    try { av(ap, 50 * esc, 92 * esc, esc, o); g.globalCompositeOperation = "source-in"; g.globalAlpha = 1; g.fillStyle = col; g.fillRect(0, 0, l, l); } finally { g = g0; }
    g.drawImage(cv, x - 50 * esc, y - 92 * esc, l, l);
  }
  // los sprites de verdad de Rexi y de La Aglomeración (pies en x, y)
  const trozo = (im, q, x, y, esc, flip) => { if (!im || !im.complete || !im.naturalWidth) return false; en(x, y, () => g.drawImage(im, q[0], q[1], q[2], q[3], -q[2] * esc / 2, -q[3] * esc, q[2] * esc, q[3] * esc), 0, flip ? -1 : 1, 1); return true; };
  const rexi = (anim, i, x, y, esc, flip) => { const l = O.rexi && O.rexi.cuadros[anim]; if (!l || !trozo(O.rexi.img, l[((Math.floor(i) % l.length) + l.length) % l.length], x, y, esc, flip)) av(AP.mayte, x, y, esc * 1.7); };
  const hocico = (anim, i, x, y, esc) => { const l = (O.hocico && O.hocico[anim]) || [[41, 16, 252, 179]]; trozo(IMG.hocico, l[Math.min(l.length - 1, Math.floor(i))], x, y, esc); };
  const hoja = (k, col, w, h, i, x, y, alto, rot = 0, a = 1) => { if (!hay(k)) return; const e = alto / h; con(a, () => en(x, y, () => g.drawImage(IMG[k], (i % col) * w, Math.floor(i / col) * h, w, h, -w * e / 2, -alto / 2, w * e, alto), rot)); };
  const aureo = (x, y, alto, T, rot, a) => hoja("aureo", 4, 360, 256, Math.floor(T * 9) % 16, x, y, alto, rot, a);
  const teocles = (x, y, alto, T, rot, a) => hoja("teo", 4, 351, 478, Math.floor(T * 5.5) % 8, x, y, alto, rot, a);
  const sello = (x, y, alto, T, rot, a) => hoja("sello", 4, 384, 256, Math.floor(T * 11) % 16, x, y, alto, rot, a);
  function engrane(x, y, r, n, rot, col, a = 1) {
    con(a, () => en(x, y, () => {
      g.fillStyle = col; g.beginPath();
      for (let i = 0; i < n * 4; i++) { const b = i / (n * 4) * TAU, q = i % 4 < 2 ? r : r * 0.82; g.lineTo(Math.cos(b) * q, Math.sin(b) * q); }
      g.closePath(); g.moveTo(r * 0.42, 0); g.arc(0, 0, r * 0.42, 0, TAU, true); g.fill();
      for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.fillRect(r * 0.1, -r * 0.07, r * 0.5, r * 0.14); }
    }, rot));
  }
  // la escuela: tres pisos y su reloj. arma = 0..1 se construye piedra por piedra; raro = ventanas moradas
  function escuela(x, y, s, T, o = {}) {
    const arma = o.arma ?? 1, raro = o.raro || 0, C = o.col || ["#2b2748", "#3a3560", "#191632"];
    en(x, y, () => {
      const fil = 9, n = Math.floor(arma * fil * 22);
      g.save();
      if (arma < 1) { g.beginPath(); for (let i = 0; i < n; i++) g.rect(-110 + (i % 22) * 10, -((Math.floor(i / 22) + 1) * 12), 10.5, 12.5); g.clip(); }
      rect(C[0], -110, -108, 220, 108); rect(C[1], -110, -108, 220, 5);
      for (let p = 0; p < 3; p++) {
        rect(C[2], -110, -38 - p * 34, 220, 3);
        for (let i = 0; i < 9; i++) {
          if (p === 0 && i === 4) continue;
          const on = az(i + p * 9, 9) < 0.45 + raro * 0.5, m = az(i + p * 9, 10) < raro, b = 0.75 + 0.25 * Math.sin(T * (m ? 5 : 1) + i * 3);
          rect(on ? (m ? `rgba(${i % 2 ? MOR : ORO},${b})` : `rgba(255,214,130,${b * 0.85})`) : "#100e22", -101 + i * 23, -30 - p * 34, 14, 19); rect(C[0], -95 + i * 23, -30 - p * 34, 1.5, 19);
        }
      }
      rect("#0d0b1c", -11, -30, 22, 30); rect("rgba(255,214,130,.55)", -9, -28, 8, 28); rect("rgba(255,214,130,.55)", 1, -28, 8, 28); g.restore();
      if (arma > 0.97) {
        rect(C[1], -26, -136, 52, 30); poli(C[2], [-32, -136], [0, -156], [32, -136]); bola("#f7ecd0", 0, -121, 10);
        g.strokeStyle = "#241f3f"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -121); g.lineTo(Math.cos(T * 0.6) * 7, -121 + Math.sin(T * 0.6) * 7); g.moveTo(0, -121); g.lineTo(0, -126); g.stroke();
      }
    }, 0, s);
  }
  function arboles(y, col, T) { for (let i = 0; i < 12; i++) { const l = i % 2 ? 1 : -1, x = cx + l * (185 + Math.floor(i / 2) * 34 + az(i, 171) * 14), h = 34 + az(i, 172) * 26, v = Math.sin(T * 0.9 + i) * 1.5; rect(col, x - 2, y - h * 0.5, 4, h * 0.5); [[0, -h, 13], [-9, -h * 0.75, 11], [9, -h * 0.72, 12], [0, -h * 0.6, 14]].forEach(([a, b, r]) => bola(col, x + a + v, y + b, r)); } }
  const ap = (ropa, pelo, pein, acc = "ninguno", mas = {}) => Object.assign({ nombre: "", piel: "#d9a066", pelo, peinado: pein, ropa, pantalon: "#1f2937", accesorio: acc, mochila: false }, mas);
  const AP = { luigi: ap("#15803d", "#3b2314", "corto", "gorra"), hora: ap("#0f172a", "#111111", "corto", "lentes"), mayte: ap("#db2777", "#2b1a10", "largo"), viejo: ap("#4c1d95", "#e5e7eb", "largo") };
  const ALUMNOS = [[-236, "#334155"], [-150, "#7c2d12"], [150, "#14532d"], [236, "#581c87"]].map(([x, c], i) => [x, ap(c, ["#2b1a10", "#111111", "#6b3f1d", "#111111"][i], i % 2 ? "largo" : "corto")]);
  function laptop(x, y, s, col, a) {
    luz(x, y - 26 * s, 90 * s, col, 0.5 * a);
    en(x, y, () => { poli("#1b2030", [-30, 0], [30, 0], [26, -38], [-26, -38]); poli("#2b3247", [-27, -2], [27, -2], [23.5, -35.5], [-23.5, -35.5]); g.strokeStyle = `rgba(${col},${0.55 + 0.45 * a})`; g.lineWidth = 2; g.beginPath(); g.arc(0, -19, 6.5, 0, TAU); g.stroke(); rect("#11151f", -34, -1, 68, 5); }, 0, s);
  }
  // ojos dorados. La cara queda a esta altura del avatar (parado / sentado)
  const CARA = s => s ? 29.5 : 37.5;
  function ojos(x, y, e, a, sentado = false) { const yy = y - CARA(sentado) * e; [-1, 1].forEach(s => { luz(x + s * 3.4 * e, yy, 5.5 * e, ORO, a); rect(`rgba(255,244,200,${cl(a)})`, x + s * 3.4 * e - e * 0.9, yy - e * 0.9, e * 1.8, e * 1.8); }); }
  // el salón 102: David detrás de su mesa, la laptop nos da la espalda y le alumbra la cara
  function salon(T, o = {}) {
    const col = o.col || AZU, dia = !!o.dia, br = o.brillo ?? 0.35, vx = cx + 96, vy = 34;
    { const q = g.createLinearGradient(0, 0, 0, 232); q.addColorStop(0, dia ? "#33254a" : "#0c0a1c"); q.addColorStop(1, dia ? "#6b4a72" : "#252045"); g.fillStyle = q; g.fillRect(-60, -60, W + 120, 292); } rect(dia ? "#2c1f3b" : "#0a0817", -60, 224, W + 120, 8); rect(dia ? "#3a2947" : "#100e20", -60, 232, W + 120, H);
    for (let i = -8; i < 9; i++) { g.strokeStyle = dia ? "rgba(255,200,170,.10)" : "rgba(130,120,210,.10)"; g.lineWidth = 1; g.beginPath(); g.moveTo(cx + i * 46, 232); g.lineTo(cx + i * 130, H + 30); g.stroke(); }
    rect("#0b0a18", vx - 5, vy - 5, 130, 104); g.save(); g.beginPath(); g.rect(vx, vy, 120, 94); g.clip();
    if (dia) { const q = g.createLinearGradient(0, vy, 0, vy + 94); q.addColorStop(0, "#7c4a86"); q.addColorStop(0.6, "#d8705c"); q.addColorStop(1, "#f0b070"); g.fillStyle = q; g.fillRect(vx, vy, 120, 94); luz(vx + 70, vy + 80, 60, "255,210,130", 0.5); }
    else { rect("#0a0c24", vx, vy, 120, 94); estrellas(T, 260, 0, 0, 0.8); luz(vx + 92, vy + 24, 20, "220,225,255", 0.9); bola("#e8e9ff", vx + 92, vy + 24, 8); }
    if (o.vuela > 0 && o.vuela < 1 && hay("dios2")) { const X = mez(vx - 30, vx + 150, o.vuela), Y = vy + 40 - Math.sin(o.vuela * 3) * 14; luz(X, Y, 34, ORO, 0.7); g.drawImage(IMG.dios2, (Math.floor(T * 9) % 12) * 218, 240, 218, 240, X - 24, Y - 26, 48, 53); }
    g.restore(); rect("#0b0a18", vx + 58, vy, 4, 94); rect("#0b0a18", vx, vy + 46, 120, 3);
    rect("#0b0a18", cx - 262, 40, 150, 82); rect(dia ? "#e9e2e6" : "#4a4a68", cx - 258, 44, 142, 74);
    g.fillStyle = dia ? "#7c6a86" : "#23233c"; g.font = "700 11px monospace"; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillText("SALÓN 102", cx - 250, 60); for (let i = 0; i < 4; i++) g.fillRect(cx - 250, 70 + i * 10, 60 + az(i, 12) * 60, 2);
    { const X = cx - 92, Y = 46; rect(dia ? "#d7ccd8" : "#3a3757", X, Y, 40, 54); rect(dia ? "#c2513a" : "#5a2836", X + 3, Y + 3, 34, 34); carro(X + 20, Y + 32, 0.42); rect(dia ? "#7c6a86" : "#23233c", X + 6, Y + 42, 28, 2); rect(dia ? "#7c6a86" : "#23233c", X + 6, Y + 47, 18, 2); }
    if (o.alumnos) ALUMNOS.forEach(([x, a]) => av(a, cx + x, 236, 1.5, { sentado: true, dir: "up" }));
    ALUMNOS.forEach(([x], i) => { rect(dia ? "#5b3f35" : "#241d33", cx + x - 34, 206 - (i % 2) * 4, 68, 7); rect("#0f0d1b", cx + x - 28, 213, 4, 34); rect("#0f0d1b", cx + x + 24, 213, 4, 34); });
    luz(cx, 170, 170, col, br * (0.9 + 0.1 * Math.sin(T * 7)));
    const y = o.parado ? 290 : 268; av(O.david, cx, y, 3.6, { sentado: !o.parado }); if (o.ojos) ojos(cx, y, 3.6, o.ojos, !o.parado);
    if (dia) { luz(vx + 40, vy + 70, 260, "255,180,120", 0.28); con(0.1 + 0.02 * Math.sin(T), () => { [0, 62].forEach(d => poli("rgb(255,205,140)", [vx + d, vy], [vx + d + 56, vy], [vx + d - 150, 330], [vx + d - 250, 330])); }, "lighter"); }
    else con(0.1 + 0.03 * Math.sin(T * 7), () => poli(`rgb(${col})`, [cx - 30, 235], [cx + 30, 235], [cx + 150, 20], [cx - 150, 20]), "lighter");
    rect(dia ? "#8a5a41" : "#3c2c48", cx - 120, 262, 240, 12); rect(dia ? "#6d4433" : "#2a1f36", cx - 112, 274, 224, 110); rect("rgba(0,0,0,.25)", cx - 112, 274, 224, 5);
    if (o.laptop !== false) laptop(cx + (o.lx || 0), 264, 1.2, col, br); else rect("#2b3247", cx - 42, 257, 84, 6);
  }
  function texto(tx, x, y, px, col, a = 1, brillo = "", fuente = "monospace") {
    con(a, () => { g.font = `900 ${px}px ${fuente}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = Math.max(2, px / 7); g.strokeStyle = "rgba(8,3,20,.92)"; g.strokeText(tx, x, y); if (brillo) { g.shadowColor = brillo; g.shadowBlur = 12; } g.fillStyle = col; g.fillText(tx, x, y); });
  }
  function rayosV(x, y, T, n, col, a) {
    con(a, () => { for (let i = 0; i < n; i++) { const b = az(i, 21) * TAU, f = (T * (0.9 + az(i, 22)) + az(i, 23)) % 1, r0 = 30 + f * f * W * 0.6, l = 12 + f * 90; g.strokeStyle = `rgba(${i % 4 ? col : "255,255,255"},${0.25 + 0.6 * f})`; g.lineWidth = 1 + f * 2; g.beginPath(); g.moveTo(x + Math.cos(b) * r0, y + Math.sin(b) * r0); g.lineTo(x + Math.cos(b) * (r0 + l), y + Math.sin(b) * (r0 + l)); g.stroke(); } }, "lighter");
  }
  function tunel(T, c1, c2) {
    fondo("#05020e");
    for (let i = 14; i >= 0; i--) { const f = ((i + T * 2.2) % 15) / 15, r = 14 + Math.pow(f, 2.2) * W * 0.75; con(f * 0.75, () => en(cx, 180, () => { g.strokeStyle = `rgb(${i % 2 ? c1 : c2})`; g.lineWidth = 1 + f * 7; g.strokeRect(-r, -r * 0.62, r * 2, r * 1.24); }, T * 0.16 + i * 0.06), "lighter"); }
  }
  function glitch(T, a) {
    if (a <= 0) return; const s = Math.floor(T * 14);
    for (let i = 0; i < 9; i++) if (az(s, i + 40) < a) { const y = Math.floor(az(s, i + 50) * (H - 20)), h = 3 + Math.floor(az(s, i + 60) * 16), d = (az(s, i + 70) - 0.5) * 46 * a; g.drawImage(g.canvas, 0, y * ES, g.canvas.width, h * ES, d, y, W, h); if (i % 3 === 0) rect(i % 2 ? "rgba(0,255,220,.16)" : "rgba(255,0,160,.16)", 0, y, W, h); }
  }
  const llanta = (x, y, r) => { bola("#0d0d16", x, y, r); bola("#8b93a7", x, y, r * 0.4); };
  function carro(x, y, s, roto = 0) {
    en(x, y, () => {
      rect("#b91c1c", -34, -16, 68, 14); poli("#dc2626", [-20, -16], [-12, -29], [14, -29], [24, -16]); poli("#7dd3fc", [-14, -17], [-9, -26], [0, -26], [0, -17]); poli("#7dd3fc", [3, -17], [3, -26], [12, -26], [18, -17]); llanta(-20, -2, 7); llanta(20, -2, 7); rect("#fde68a", 31, -14, 4, 5);
      if (roto) { g.strokeStyle = "#1c0a0a"; g.lineWidth = 2; g.beginPath(); g.moveTo(-6, -29); g.lineTo(0, -18); g.lineTo(-5, -10); g.lineTo(3, -3); g.stroke(); }
    }, 0, s);
  }
  function craneo(x, y, s, rot = 0) { en(x, y, () => { bola("#efe7d2", 0, -4, 13); rect("#efe7d2", -8, 5, 16, 9); bola("#1a1020", -5, -3, 3.6); bola("#1a1020", 5, -3, 3.6); poli("#1a1020", [0, 2], [-2, 6], [2, 6]); for (let i = -2; i < 3; i++) rect("#1a1020", i * 3 - 0.5, 9, 1, 5); }, rot, s); }
  function ropa(x, y, s, rot = 0) { en(x, y, () => { poli("#5b6b2f", [-16, -10], [-6, -14], [6, -14], [16, -10], [12, -1], [9, -3], [10, 15], [-10, 15], [-9, -3], [-12, -1]); rect("#3d4a1d", -5, 0, 4, 5); rect("#86a33a", 3, 6, 5, 4); }, rot, s); }
  /* ---------- escenas ---------- */
  const E = {
    salon1(t, p, T) { en(cx, 190, () => { g.translate(-cx, -190); salon(T, { brillo: 0.35 + 0.1 * bajo(T) }); }, 0, 1.02 + p * 0.16); polvo(T, 26, "170,180,255", 0.3, 4); con(1 - entra(t, 0, 2.5), () => fondo("#000")); },
    vacio(t, p, T) {
      fondo("#020107", "#080416", "#020107"); cielo(0, T, "70,40,150", "190,90,210", { y: 168, a: 0.85 * entra(t, 2, 6) }); estrellas(T, 130, 0, 0, 0.7 * entra(t, 2, 5)); luz(cx, 168, 240 * p, "60,40,140", 0.35);
      for (let i = 0; i < 5; i++) con(0.22 * entra(t, 5, 3), () => { g.strokeStyle = `rgba(${i % 2 ? MOR : ORO},.8)`; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, 168, 90 + i * 42, 22 + i * 12, Math.sin(T * 0.07 + i) * 0.3, 0, TAU); g.stroke(); }, "lighter");
      dios(cx, 164 + Math.sin(T * 0.7) * 4, entra(t, 0.5, 4) * (34 + 20 * p), T);
    },
    mundo(t, p, T) {
      fondo("#040414", "#101238"); cielo(0, T, "40,50,130", "150,90,200", { a: 0.7 }); estrellas(T, 190, -2); const q = sale(t / 3), R = 250 * q, y = H + 130; dios(cx, 96, 30, T);
      if (GL) cielo(4, T, "26,84,150", "52,130,78", { x: cx, y, r: Math.max(1, R) }); else { luz(cx, y - R, 260, "90,170,255", 0.45 * q); bola("#123a6b", cx, y, R); g.strokeStyle = "rgba(160,215,255,.8)"; g.lineWidth = 2; g.beginPath(); g.arc(cx, y, R, 0, TAU); g.stroke(); }
      const n = Math.floor(entra(t, 2.4, 4) * 120);                                      // los humanos: hormiguitas con una luz cada una
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (((az(i, 35) + T * 0.006 * (i % 2 ? 1 : -1)) % 1 + 1) % 1 - 0.5) * 1.7, X = cx + Math.cos(a) * (R + 0.5), Y = y + Math.sin(a) * (R + 0.5), b = Math.abs(Math.sin(T * 8 + i)); luz(X, Y - 4, 5, ORO, 0.5); rect("#0a0a18", X - 1, Y - 4 - b, 2, 4); rect("#0a0a18", X - 1.2, Y - 6.4 - b, 2.4, 2.4); rect("#ffe196", X + 1, Y - 4 - b, 1.3, 1.3); }
    },
    reloj(t, p, T) {
      fondo("#0b0712", "#2a1a12", "#0d0808"); cielo(0, T, "120,70,30", "255,170,80", { x: cx - 70, a: 0.65 }); for (let i = 0; i < 7; i++) engrane(az(i, 41) * W, az(i, 42) * H, 40 + az(i, 43) * 70, 10 + i, T * (i % 2 ? 0.12 : -0.09), "rgba(120,78,40,.28)");
      const d = sale(t / 4), seVa = entra(t, 7.6, 5), dx = mez(W * 0.8, cx + 150, d) + seVa * 150, dy = 100 - seVa * 30, q = entra(t, 2.4, 2.6); con(1 - seVa * 0.85, () => dios(dx, dy, 24, T, 0.72 - 0.2 * p));   // se va y lo olvida
      for (let i = 0; i < 26; i++) { const f = cl((t - 2 - i * 0.14) / 1.8); if (f > 0 && f < 1) luz(mez(dx, cx - 70, sua(f)), mez(dy, 180, sua(f)) - Math.sin(f * Math.PI) * 46 + Math.sin(i) * 8, 9, i % 2 ? AZU : ORO, 0.9); }
      luz(cx - 70, 180, 150 * q, AZU, 0.55 * q); con(0.25 + 0.75 * q, () => aureo(cx - 70, 180 + (1 - q) * 14 + Math.sin(T * 1.4) * 4 * q, 220, q < 0.4 ? 0 : T)); polvo(T, 34, ORO, 0.5 * q, 9);
    },
    fundador(t, p, T) {
      const n = entra(t, 6.4, 1.8), c = (a, b) => `rgb(${a.map((v, i) => Math.round(mez(v, b[i], n)))})`; fondo(c([240, 170, 120], [22, 16, 48]), c([250, 215, 170], [50, 36, 84])); cielo(2, T, "206,120,92", "244,186,132", { a: 1 - n }); cielo(2, T, "24,16,56", "84,52,140", { a: n }); estrellas(T, 90, 0, 0, n); luz(W * 0.8, 84, 130, "255,225,150", 0.35 * (1 - n)); con(1 - n, () => bola("#fff3cf", W * 0.8, 84, 20)); g.save(); g.translate(0, -26);
      rect(c([122, 86, 56], [21, 18, 42]), -20, 276, W + 40, 140); rect("rgba(0,0,0,.18)", -20, 276, W + 40, 4); con(cl(t / 4), () => arboles(277, c([96, 92, 52], [14, 13, 34]), T)); con(0.35 + 0.65 * n, () => dios(cx, 300, 12, T, 0.6));
      escuela(cx + 40, 277, 1.16, T, { arma: cl(t / 5.6), col: [c([168, 118, 79], [43, 39, 72]), c([194, 143, 99], [58, 53, 96]), c([122, 82, 54], [25, 22, 50])] });
      const x = cx - 170 + Math.sin(T * 0.9) * 40; con(1 - n, () => { av(AP.viejo, x, 290, 1.5, { dir: Math.cos(T * 0.9) > 0 ? "right" : "left", mov: true, paso: T * 7 }); rect("#8f6a49", x - 10, 204, 20, 11); rect("#6d4c32", x - 10, 212, 20, 3); });
      const q = entra(t, 10, 3), ty = 168 - entra(t, 7.2, 3) * 20 + Math.sin(T * 1.3) * 4; luz(cx - 180, ty, 130, MOR, 0.4 * q); teocles(cx - 180, ty, 180, T, 0, n * 0.95);
      for (let i = 0; i < 22; i++) { const u = (T * 0.32 + i / 22) % 1; luz(mez(cx, cx - 180, sua(u)) + Math.sin(u * 8 + i) * 10, mez(300, 180, u), 7, i % 2 ? MOR : ORO, 0.8 * q * Math.sin(u * Math.PI)); }
      g.restore();
    },
    raro(t, p, T) {
      fondo("#0a0820", "#24164a"); cielo(2, T, "20,14,52", "110,60,170", { k: 0.3 }); estrellas(T, 90); arboles(248, "#0d0b22", T); rect("#120f26", -20, 246, W + 40, 140); escuela(cx, 247, 1.2, T, { raro: entra(t, 0.5, 3) }); dios(cx, 274, 14, T, 0.68 - 0.62 * p);
      for (let i = 0; i < 46; i++) { const u = (T * 0.13 + az(i, 51)) % 1; luz(cx + (az(i, 52) - 0.5) * 300 * u + Math.sin(T + i) * 10, 274 - u * 270, 4 + 5 * az(i, 53), i % 3 ? MOR : ORO, 0.75 * (1 - u)); }
      const D = {
        lobo() { luz(34, -26, 34, "235,235,255", 0.9); bola("#e9ebff", 34, -26, 13); bola("#cfd3f2", 30, -29, 3); bola("#cfd3f2", 38, -22, 2); poli("#15102e", [-58, 48], [-58, 34], [-20, 26], [24, 36], [58, 28], [58, 48]); rexi("aullido", T * 5, -8, 46, 1.05); },
        jefe() { if (hay("hocico")) { luz(0, 10, 60, "255,80,60", 0.5); hocico("idle", (T * 7) % 5, 0, 46, 0.41); } },
        disco() { for (let j = 0; j < 6; j++) poli(`hsla(${(T * 90 + j * 60) % 360},90%,60%,.35)`, [0, -36], [-60 + j * 22, 50], [-40 + j * 22, 50]); bola("#d7dcf5", 0, -34, 10); [-32, 0, 32].forEach((x, j) => silueta(AP.luigi, x, 52 + Math.sin(T * 8 + j) * 3, 1.1, "#05030d")); },
        feto() { rect("#1a5a76", -58, 4, 116, 50); for (let j = 0; j < 3; j++) { const r = 14 + ((T * 14 + j * 14) % 42); g.strokeStyle = "rgba(160,230,255,.5)"; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 20, r, r * 0.28, 0, 0, TAU); g.stroke(); } luz(0, 16, 34, MOR, 0.6); g.strokeStyle = "#e5e7eb"; g.beginPath(); g.moveTo(44, -48); g.lineTo(0, 16); g.stroke(); texto("?", 0, -16, 26, "#fde68a", 1, "#a855f7"); } };
      [[1, -235, "lobo"], [2.6, 235, "jefe"], [4.4, -235, "disco"], [7, 235, "feto"]].forEach(([a, x, k], i) => {
        const q = sale((t - a) / 0.7) * (1 - entra(t, 14.6, 1.6));
        con(q, () => en(cx + x, (i > 1 ? 206 : 88) + Math.sin(T * 1.2 + i) * 4, () => { g.save(); g.beginPath(); g.rect(-58, -48, 116, 96); g.clip(); rect("#0c0920", -58, -48, 116, 96); D[k](); g.restore(); g.strokeStyle = `rgb(${i % 2 ? ORO : MOR})`; g.lineWidth = 2; g.strokeRect(-58, -48, 116, 96); }, 0, 0.75 + 0.25 * q));
      });
    },
    encuentra(t, p, T) {
      if (t < 6.8) { en(cx, 190, () => { g.translate(-cx, -190); salon(T, { brillo: 0.3, alumnos: true }); }, 0, 1 + t * 0.012); const a = entra(t, 2.6, 1.2); aro(cx - 76, 150, 15 * a, T, a * (Math.sin(T * 23) > -0.5 ? 1 : 0.3)); glitch(T, 0.35 * ventana(t, 2.2, 6.6)); return; }
      const u = t - 6.8;
      if (u < 6) {                                                                      // el pasillo, siguiendo los aros
        fondo("#0b0918", "#171230"); const z = u * 1.1;
        for (let i = 8; i >= 0; i--) { const d = i + 1 - (z % 1), k = 1.6 / d, w = 150 * k, h = 95 * k, n = i + Math.floor(z), a = cl(1 - d / 8.5); g.strokeStyle = `rgba(120,105,200,${0.6 * a})`; g.lineWidth = 1.5; g.strokeRect(cx - w, 160 - h, w * 2, h * 2); if (d > 0.5) aro(cx + (n % 2 ? -1 : 1) * w, 160 - h * 0.1, 12 * k, T, a); }
        luz(cx, 160, 90, ORO, 0.2 + 0.4 * u / 6); av(O.david, cx, 300, 2.6, { dir: "up", mov: true, paso: T * 7 }); return;
      }
      const v = u - 6, ac = entra(v, 3.2, 2.2), x = cx - 70; fondo("#05030f", "#0f0a24"); cielo(0, T, "50,30,110", "150,80,200", { a: 0.8 }); polvo(T, 30, MOR, 0.4, 5); luz(cx, 290, 220, MOR, 0.14);
      av(O.david, x, 290, 2.9, { dir: ac > 0.6 ? "down" : "right" }); dios(mez(cx + 100, x, ac), mez(200, 225, ac), 24 * (1 - ac * 0.6), T, 0.12 + 0.35 * ac); luz(x, 225, 130 * ac, ORO, 0.6 * ac);
    },
    ficha(t, p, T) {
      if (t < 11.6) {
        fondo("#171022", "#2c1d30"); cielo(0, T, "70,40,60", "200,130,80", { a: 0.7 }); const b = 1 - entra(t, 2.2, 1.6);
        en(cx, 164, () => {
          rect("rgba(0,0,0,.4)", -126, -92, 264, 200); rect("#d9cba9", -132, -98, 264, 200); rect("#b9a67c", -132, -98, 264, 20); texto("FICHA DE ADMISIÓN", 0, -88, 12, "#efe4c8");
          const tx = (s, x, y) => { g.fillStyle = "#4a3524"; g.font = "700 12px monospace"; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillText(s, x, y); };
          tx("Nombre: David P.", -20, -50); tx("Ingreso:", -20, -26); tx("Nacimiento:", -20, -2); con(b, () => { tx("14/08", 44, -26); tx("03/11", 66, -2); });
          rect("#cbb98f", -118, -66, 84, 96); con(b, () => { g.save(); g.beginPath(); g.rect(-116, -64, 80, 92); g.clip(); av(O.david, -76, 56, 2.2); g.restore(); });
          for (let i = 0; i < 16; i++) rect(`rgba(${ORO},${(1 - b) * b * 4})`, -118 + az(i, 61) * 76, -66 + az(i, 62) * 92, 9, 3);
          aro(-76, -18, 24 * entra(t, 3.4, 1.2), T); con(entra(t, 7.4, 1.2), () => { g.font = "italic 700 13px Georgia, serif"; g.textAlign = "left"; g.fillStyle = "#7c2d12"; g.fillText("«Ya estaba aquí cuando llegamos.»", -116, 66); });
        }, -0.04 + 0.02 * Math.sin(T * 0.5), 1.1 + t * 0.012); luz(cx, 60, 220, ORO, 0.18); return;
      }
      const z = entra(t, 11.4, 6); fondo("#04020c"); cielo(1, T, "90,50,190", "255,200,110", { y: 160, a: 0.9 * z }); rayosV(cx, 160, T * 0.6, 30 + Math.round(80 * z), MOR, z); luz(cx, 160, 260 * z, ORO, 0.4 * z);
      en(cx, 165, () => { g.translate(-cx, -165); av(O.david, cx, 300, 3.6); ojos(cx, 300, 3.6, z); }, 0, 1 + z * 0.9 + 0.03 * bajo(T)); glitch(T, 0.3 * z); con(entra(t, 19, 1), () => fondo("#fff"));
    },
    todo(t, p, T) {
      const b = bajo(T), S = ["E = mc²", "while(true)", "0x7F3A", "∞", "alma.exe", "v += g·dt", "glitch", "102", "∂/∂t", "NULL", "¿por qué?", "π"]; if (GL) cielo(3, T, MOR, "255,200,110", { y: 160, k: b }); else tunel(T, MOR, ORO); imagen("circulo", cx, 150, 165 + b * 18, T * 0.3, 0.26); imagen("mandala", cx, 150, 112 + b * 14, -T * 0.5, 0.42);
      for (let i = 0; i < 34; i++) { const a = az(i, 71) * TAU, f = (T * 0.42 + az(i, 72)) % 1, r = 60 + f * f * 420; texto(S[i % 12], cx + Math.cos(a) * r, 170 + Math.sin(a) * r * 0.6, Math.round(8 + f * 15), i % 3 ? "#e9d5ff" : "#fde68a", Math.sin(f * Math.PI)); }
      rayosV(cx, 160, T, 70, ORO, 0.8);  av(O.david, cx, 290 - b * 5, 3.5); ojos(cx, 290 - b * 5, 3.5, 1);
      con(entra(t, 6.4, 0.8), () => { dios(cx + 190, 120, 24, T, 0.5); for (let i = 0; i < 9; i++) { const u = (T * 0.7 + i / 9) % 1; luz(cx + 190 + Math.sin(i * 9) * 14 * u, 140 + u * 90, 6, MOR, 1 - u); } });
    },
    compu(t, p, T) {
      const b = bajo(T), q = cl(t / 5.2); fondo("#04060f", "#0c1030"); cielo(1, T, "40,40,130", "120,70,210", { y: 162, k: b, a: 0.7 }); g.fillStyle = `rgba(${MOR},.35)`; g.font = "700 10px monospace"; g.textAlign = "left"; g.textBaseline = "alphabetic";
      for (let i = 0; i * 16 < W; i++) { const y = (T * (60 + az(i, 91) * 120) + az(i, 92) * H) % (H + 90) - 30; for (let k = 0; k < 6; k++) g.fillText(az(i, Math.floor(T * 8) + k) > 0.5 ? "1" : "0", i * 16, y - k * 11); }
      en(cx, 162, () => {
        luz(0, 0, 250, MOR, 0.45 + 0.3 * b); rect("#1b2030", -172, -112, 344, 214); rect("#0a0d1c", -162, -102, 324, 194); rect("#5b21b6", -162, -102, 324, 16); g.fillStyle = "#fff"; g.font = "700 10px monospace"; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillText("david_pro_alma.exe", -154, -90);
        dios(0, -18, 30, T, 0.25 + 0.75 * q); rect("#1f2748", -120, 48, 240, 14); rect("#a855f7", -118, 50, 236 * q, 10); texto(q < 1 ? `COPIANDO ALMA… ${Math.floor(q * 100)}%` : "RESPALDO LISTO", 0, 76, 12, q < 1 ? "#e9d5ff" : "#86efac"); rect("#2b3247", -196, 102, 392, 10);
      }, 0, 1 + 0.02 * b + p * 0.06); con(entra(t, 6.4, 0.5), () => av(O.david, cx + 222, 296, 2.4, { dir: "left" })); glitch(T, 0.12 * b);
    },
    selloE(t, p, T) {
      const b = bajo(T), q = sale((t - 0.6) / 4), a = sale((t - 5.8) / 1), y = 160; fondo("#0a0418", "#240a44", "#0a0418"); cielo(1, T, "100,40,190", "255,170,230", { y, k: b, a: 0.85 }); rayosV(cx, y, T * 0.7, 50, MOR, 0.5); silueta(O.david, cx, 340, 4.6, "#3b1474"); dios(cx, y, 30, T, 0.4 + 0.5 * q);
      for (let i = 0; i < 14; i++) { const u = (T * 0.6 + i / 14) % 1, k = i * 2.4; luz(cx + Math.cos(k) * u * 170, y + Math.sin(k) * u * 110, 7, MOR, (1 - u) * (1 - q)); }
      for (let i = 0; i < 3; i++) con(q, () => en(cx, y, () => { const r = mez(300, 62 + i * 20, sale(q - i * 0.12)); g.fillStyle = g.strokeStyle = `rgba(${i % 2 ? ORO : MOR},.9)`; g.lineWidth = 3 - i * 0.6; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); for (let k = 0; k < 16; k++) { g.rotate(TAU / 16); g.fillRect(r - 4, -2, 8, k % 2 ? 2 : 5); } }, T * (i % 2 ? -0.6 : 0.5)), "lighter");
      sello(cx, y, 210 + 12 * b, T, 0, 0.5 * ventana(t, 2.4, 9.5, 1)); aureo(cx - 210 - 160 * (1 - a), 180, 160, T, 0, a); luz(cx, y, 260, ORO, 0.6 * entra(t, 9.6, 0.8));
    },
    carino(t, p, T) {
      const k = Math.min(3, Math.floor(t / 3.25)), u = t - k * 3.25, ap0 = sale(u / 0.35); fondo(...[["#5a1d2c", "#c2513a"], ["#123a6b", "#27a3c9"], ["#3b1d6e", "#a6479d"], ["#1a1a3c", "#4b4a86"]][k]); if (k < 3) abanico("rgba(255,255,255,.07)", cx, 170, 18, 0.17, T * 0.4);
      if (k === 0) {
        av(O.david, cx - 80, 296, 3.4, { dir: "right" }); en(cx + 70 * ap0, 206, () => { g.fillStyle = "#e3a857"; g.beginPath(); g.ellipse(0, -8, 52, 24, 0, Math.PI, 0); g.fill(); rect("#4d9a3a", -54, -9, 108, 7); rect("#f3a6a6", -52, -3, 104, 7); rect("#f6d860", -50, 4, 100, 4); rect("#c98a3f", -50, 8, 100, 15); for (let i = 0; i < 9; i++) rect("#f7e6b8", -36 + i * 9, -20 - (i % 3) * 4, 3, 2); }, Math.sin(T * 6) * 0.06, 1.1);
        dios(cx + 180, 110 + Math.sin(T * 8) * 7, 18, T, 0.8); texto("¿QUÉ ES ESTO?", cx + 170, 54, 14, "#fff7d6", entra(u, 0.6, 0.3));
      } else if (k === 1) {
        poli("#3c4258", [cx - 60, 170], [cx + 60, 170], [cx + 360, H + 20], [cx - 360, H + 20]); for (let i = 0; i < 8; i++) { const f = ((i + T * 5) % 8) / 8, w = 0.3 + f * 2; rect("#f4f4ff", cx - 4 * w, 170 + f * f * 200, 8 * w, 5 + f * 16); }
        const x = cx + Math.sin(T * 5) * 50; carro(x, 286, 2.1); dios(x + 10, 206, 14, T, 0.9); texto("ÚLTIMA VUELTA", cx, 62, 24, "#fde047", ap0, "#f97316"); texto("1.º", cx + 210, 124, 42, "#fff", entra(u, 1.2, 0.3), "#fde047");
      } else if (k === 2) {
        av(O.david, cx - 64, 294 + Math.sin(T * 16) * 3, 3.4); dios(cx + 96, 180 + Math.sin(T * 16 + 1) * 5, 30, T); for (let i = 0; i < 9; i++) { const f = (T * 0.9 + i / 9) % 1; texto("JA", cx - 160 + az(i, 95) * 330, 170 - f * 120, Math.round(13 + az(i, 96) * 12), i % 2 ? "#fde68a" : "#f5d0fe", Math.sin(f * Math.PI)); }
      } else { cielo(0, T, "60,60,160", "190,110,200", { a: 0.9 }); estrellas(T, 150, 0, 0, 0.9); rect("#0f0e22", -20, 266, W + 40, 120); rect("#1c1a3a", -20, 264, W + 40, 4); av(O.david, cx - 34, 292, 2.8, { dir: "up", sentado: true }); dios(cx + 48, 236, 19, T, 0.85); const q = entra(u, 1, 1); texto("♥?", cx + 52, 186 - 8 * q, 17, "#f9a8d4", q); if (u > 2.6) glitch(T, 0.4); }
      con(1 - u / 0.14, () => fondo("#fff"));
    },
    plan(t, p, T) {
      const b = bajo(T), q = entra(t, 5.8, 1.4); fondo("#12020a", "#3d0a1e", "#0a0208"); cielo(0, T, "150,24,50", "255,110,90", { k: b, a: 0.85 }); rayosV(cx, 170, T * 0.8, 46, "255,90,120", 0.5);
      con(1 - q * 0.7, () => { poli("#c9a15a", [cx - 5, 76], [cx + 5, 76], [cx + 9, 230], [cx - 9, 230]); en(cx, 76, () => { rect("#c9a15a", -150, -3, 300, 5); [-1, 1].forEach(s => { const x = s * 142; g.strokeStyle = "#c9a15a"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x - 24, 66); g.moveTo(x, 0); g.lineTo(x + 24, 66); g.stroke(); poli("#8a6a32", [x - 30, 66], [x + 30, 66], [x + 18, 78], [x - 18, 78]); }); aro(-142, 46, 13, T); texto("♥", 142, 46, 30, "#fb7185", 1, "#fb7185"); }, Math.sin(T * 0.9) * 0.16); });
      av(O.david, cx, 300, 3.3); ojos(cx, 300, 3.3, 0.5 + 0.5 * b);
      con(q, () => { fondo("rgba(120,0,20,.3)"); const r = 62 + 8 * b, y = 220; g.strokeStyle = "#ff3b5c"; g.lineWidth = 2.5; g.beginPath(); g.arc(cx, y, r, 0, TAU); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([x, z]) => { g.moveTo(cx + x * (r - 16), y + z * (r - 16)); g.lineTo(cx + x * (r + 18), y + z * (r + 18)); }); g.stroke(); });
    },
    tu(t, p, T) {
      if (t < 3.6) { fondo("#0a1230", "#2b4bb0", "#dbe7ff"); abanico("rgba(255,255,255,.10)", cx, 230, 22, 0.12, T * 0.1); luz(cx, 200, 240, "255,255,255", 0.8); rect("#0a0d20", -20, 282, W + 40, 100); const e = 2.2 + sale(t / 3) * 0.9; silueta(O.jugador, cx, 292, e, "#070a1c"); con(entra(t, 2, 1), () => av(O.jugador, cx, 292, e)); return; }
      if (t < 10.7) {                                                                   // los que tiraste, uno por golpe
        const k = Math.min(4, Math.floor((t - 3.6) / 1.42)), u = t - 3.6 - k * 1.42, D = [["JP", O.jp || AP.hora, "#1d4ed8", "#0b1a4a"], ["REXI", null, "#7c2d12", "#1c0a05"], ["LUIGI", AP.luigi, "#15803d", "#04210f"], ["HORA SIMEN", AP.hora, "#475569", "#0b0f18"], ["LA AGLOMERACIÓN", AP.mayte, "#be185d", "#2a0516"]][k]; fondo(D[3], D[2]);
        for (let i = 0; i < 20; i++) rect("rgba(255,255,255,.22)", W - ((T * 900 + az(i, 102) * W * 2) % (W * 2)), az(i, 101) * H, 140, 2);
        abanico("rgba(255,255,255,.045)", cx + 80, 190, 16, 0.2, T * 0.5);
        const cae = entra(u, 0.72, 0.5), gol = Math.max(0, u - 0.72), x = cx + 110 - 40 * sale(u / 0.25), tie = gol > 0 && gol < 0.2 ? Math.sin(T * 90) * 4 : 0, f = (a, xx, e) => en(xx + tie, 292, () => av(a, 0, 0, e, { dir: "left" }), cae * 1.35), LD = O.lideres || [AP.hora, AP.hora, AP.hora];
        luz(x, 200, 150, "255,255,255", 0.12);
        if (k === 1) rexi(gol ? "muerte" : "carga", gol ? Math.min(3, gol / 0.14) : u * 9, x + tie, 294, 1.9, true); else if (k === 3) { f(LD[1], x - 64, 2.6); f(LD[2], x + 100, 2.6); f(LD[0], x + 20, 3.1); } else if (k === 4) hocico(gol ? "derrite" : "idle", gol ? gol / 0.12 : u * 8, x + 20 + tie, 294, 0.98); else f(k === 2 ? O.luigi || AP.luigi : D[1], x, 3.5);
        if (gol > 0) { luz(x, 210, 170 * (1 + gol), "255,120,120", 0.7 - gol); for (let i = 0; i < 18; i++) { const an = az(i, 181) * TAU, d = sale(gol / 0.6) * (40 + az(i, 182) * 130); con(1 - gol / 0.65, () => rect(i % 2 ? "#fff" : "#ff9fb0", x + Math.cos(an) * d, 210 + Math.sin(an) * d, 3, 3)); } }
        av(O.jugador, cx - 170 + 70 * sale((u - 0.4) / 0.25), 296, 3, { dir: "right", mov: true, paso: T * 12 }); const c = cl((u - 0.5) / 0.28);
        if (c > 0 && c < 1) con(1 - c, () => { g.beginPath(); g.moveTo(cx - 140, 310 - 240 * c); g.quadraticCurveTo(cx + 60, 50, cx + 280, 100 + 210 * c); g.strokeStyle = "#ff2a55"; g.lineWidth = 14 * (1 - c) + 2; g.stroke(); g.strokeStyle = "#fff"; g.lineWidth = 4 * (1 - c) + 1; g.stroke(); }, "lighter");
        texto(D[0], cx - 40, 66, 34, "#fff", sale(u / 0.2), "#ff2a55", "Georgia, serif"); con(1 - u / 0.1, () => fondo("#fff")); return;
      }
      const u = t - 10.7, q = sale(u / 5), b = bajo(T); fondo("#0b0618", "#3a1560"); cielo(0, T, "90,40,160", "255,180,110", { k: b }); luz(cx, 190, 280, ORO, 0.35 + 0.3 * b); polvo(T, 60, ORO, 0.9, 70); dios(cx - 110, 130, 38 * (1 - q * 0.45), T, 0.85 - 0.45 * q); av(O.jugador, cx + 100, 296, 2 + q * 1.6);
      silueta(O.david, cx - 230, 330, 4.2, "#08040f", { dir: "right" }); texto(`NV. ${Math.floor(mez(12, 99, q))}`, cx + 100, 72, 20, "#fde68a", 1, "#f59e0b");
    },
    teatro(t, p, T) {
      const b = bajo(T);
      if (t < 6) {
        fondo("#2a0a10", "#5b1020"); poli("rgba(255,240,200,.16)", [cx - 20, -10], [cx + 20, -10], [cx + 190, 300], [cx - 190, 300]); rect("#3a2418", -20, 282, W + 40, 100); rect("#5a3a24", -20, 282, W + 40, 5);
        for (let k = 0; k < 6; k++) { const c = k % 2 ? "#8b1223" : "#a3162a"; rect(c, k * 15, 0, 15, 282); rect(c, W - (k + 1) * 15, 0, 15, 282); }
        const s = entra(t, 3.4, 1.4), x = mez(cx - 50, -80, s); craneo(cx + 60, 266, 1.5, Math.sin(T * 4) * 0.1); ropa(cx + 112, 264, 1.4); carro(cx + 180, 290, 0.9, 1); laptop(cx - 130, 290, 1.2, MOR, 0.7 + 0.3 * b); av(O.david, x, 292, 3, { dir: s > 0 ? "left" : "down", mov: s > 0, paso: T * 16 });
        texto("¡IIIIEEEEUUUU!", Math.max(140, x), 92, 26, "#fff", ventana(t, 2.2, 4.9, 0.2), "#f43f5e"); texto("ACTUADO", cx, 170, 44, "#fde047", entra(t, 4.8, 0.3), "#000", "Georgia, serif"); return;
      }
      const u = t - 6, r = cl((u - 1.7) / 0.6), q = entra(u, 3, 0.8), X = cx + 90; fondo("#060216", "#1c0a4a"); cielo(1, T, "80,50,200", "220,140,255", { x: X, y: 150, k: b }); estrellas(T, 140, -40); rayosV(X, 150, T, 40, MOR, 0.6); if (r < 1) ser(X + Math.sin(T * 60) * r * 6, 158 + Math.sin(T * 2) * 4, 200, T, { forma: 1 });
      texto("¡ESFUERZO INÚTIL!", cx + 40, 60, 25, "#fff", ventana(u, 0.1, 1.9, 0.15), "#a855f7", "Georgia, serif"); av(O.jugador, cx - 170, 292, 2.6, { dir: "right" });
      if (r > 0) { for (let i = 0; i < 40; i++) { const a = az(i, 111) * TAU, d = sale((u - 1.8) / 2.5) * (60 + az(i, 112) * 260); con(1 - cl((u - 1.8) / 3.4), () => en(X + Math.cos(a) * d, 160 + Math.sin(a) * d * 0.8, () => poli(i % 2 ? "#a855f7" : "#2b3247", [-6, -4], [7, -2], [1, 8]), a + T * 3, 0.7 + az(i, 113))); } con(1 - r, () => fondo("#fff")); }
      con(q, () => { av(O.david, X, 294, 3); g.strokeStyle = `rgba(${ORO},.95)`; g.lineWidth = 2.5; g.beginPath(); for (let k = 0; k <= 30; k++) g.lineTo(X + Math.sin(k * 0.6 + T * 5) * 8 * Math.sin(k / 30 * Math.PI), mez(232, 100, k / 30)); g.stroke(); dios(X, 86, 18, T, 0.6); luz(X, 232, 34 + 16 * b, "255,90,120", 0.9); });
    },
    guardias(t, p, T) {
      if (t < 6) {
        const a = entra(t, 1.2, 2.2), b = entra(t, 3.6, 2), xa = cx * 0.46, xt = cx * 1.52; fondo("#120a06", "#3a2110", "#0d0712"); cielo(0, T, "120,66,26", "255,160,70", { x: xa, a: 0.7 }); poli("#160d2a", [cx + 26, -20], [W + 40, -20], [W + 40, H + 20], [cx - 50, H + 20]); g.strokeStyle = "#ffe9b0"; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + 25, -10); g.lineTo(cx - 48, H + 10); g.stroke();
        luz(xa, 170, 110 * (1 - a * 0.7), AZU, 0.6); aureo(xa, 150 + a * 60, 210, t < 2 ? T : 2, a * 0.5, 1 - a * 0.3); for (let i = 0; i < 10; i++) engrane(xa + (az(i, 121) - 0.5) * 220 * a, 160 + a * az(i, 122) * 120, 7 + az(i, 123) * 12, 8, T * 4 + i, "#b07a3a", a);
        luz(xt, 150, 130, MOR, 0.4); teocles(xt, 158 + b * 36, 240, T, b * -0.1); for (let i = 0; i < 16; i++) { const u = (T * 0.5 + i / 16) % 1; luz(xt + (az(i, 124) - 0.5) * 120, 250 - u * 220, 6, ORO, b * (1 - u)); } return;
      }
      const u = t - 6, r = cl((u - 2) / 0.4), ab = sale((u - 2.2) / 2.5), y = 160; fondo("#08020f", "#2c0b3c"); cielo(1, T, "110,40,170", "255,200,140", { y, k: bajo(T), a: 0.6 + 0.4 * r }); rayosV(cx, y, T, 80, r > 0 ? ORO : MOR, 0.4 + 0.5 * r); luz(cx, y, 260 * ab, "210,170,255", 0.4 * ab);
      [-1, 1].forEach(s => { const m = cx + s * ab * 90; g.save(); g.beginPath(); if (s < 0) g.rect(m - W, -60, W, H + 120); else g.rect(m, -60, W, H + 120); g.clip(); en(m, y, () => { for (let i = 0; i < 3; i++) { g.strokeStyle = `rgb(${i % 2 ? ORO : MOR})`; g.lineWidth = 5 - i; g.beginPath(); g.arc(0, 0, 72 + i * 24, 0, TAU); g.stroke(); } sello(0, 0, 190, T); }, s * ab * 0.3); g.restore(); });
      if (r < 1) { g.strokeStyle = "#fff"; g.lineWidth = 2 + 3 * cl(u / 2); g.beginPath(); for (let k = 0; k <= 14 * cl(u / 2); k++) g.lineTo(cx + (az(k, 125) - 0.5) * 26, 30 + k * 19); g.stroke(); } if (ab > 0.2) dios(cx, y - ab * 20, 30 + ab * 20, T * 2); if (r > 0) con(1 - (u - 2) / 0.5, () => fondo("#fff"));
    },
    cuerpo(t, p, T) {
      const b = bajo(T), N = 5.2, hecho = t >= N, ab = sale((t - N) / 0.9), gr = entra(t, 10.2, 0.6), dx = Math.min(214, W / 2 - 60), y = 152 + Math.sin(T * 1.6) * 4 * ab, al = 190 + 22 * ab + 14 * gr + b * 5;
      fondo("#0a0418", "#4a1440", "#e0762f"); cielo(hecho ? 2 : 1, T, hecho ? "30,8,54" : "70,30,150", hecho ? "190,62,60" : "200,120,90", { y, k: hecho ? 0.5 * b : 0.3 * b, a: hecho ? 1 : 0.8 });
      if (hecho) for (let i = 0; i < 4; i++) { const c = Math.floor(T * 3.2 + i * 0.5), f = (T * 3.2 + i * 0.5) % 1, l = i % 2 ? 1 : -1; if (az(c, i + 190) < 0.45 + 0.4 * gr) rayo(cx + l * 30, 20, cx + l * (130 + az(c, i + 191) * (W / 2 - 130)), 284, c * 7 + i, 1 - f * 1.6); }
      abanico("rgba(255,210,130,.05)", cx, y, 14, 0.2, -T * 0.25);
      for (let i = 0; i < 12; i++) { const l = i % 2 ? 1 : -1, q = ab * (0.6 + 0.4 * Math.sin(T * 0.9 + i)); poli(i % 3 ? "#1c0d24" : "#33183a", [cx + l * (120 + i * 22), 262 - i * 13 * ab + q * 6], [cx + l * (136 + i * 22), 256 - i * 13 * ab + q * 6], [cx + l * (142 + i * 22), 268 - i * 13 * ab + q * 6], [cx + l * (128 + i * 22), 278 - i * 13 * ab + q * 6]); }   // el piso se levanta
      arboles(284, "#14091a", T * 3); escuela(cx - dx, 284, 0.62, T, { raro: 1, col: ["#1c0b1a", "#2a1026", "#0d0510"] }); rect("#12060e", -20, 283, W + 40, 100); for (let i = 0; i < 9; i++) con(ab * (0.5 + 0.5 * b), () => { g.strokeStyle = "#ffcd60"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, 284); g.lineTo(cx + (i - 4) * 34, 290); g.lineTo(cx + (i - 4) * 78, 300); g.stroke(); }, "lighter"); polvo(T, 70, "255,200,110", 0.9, 80);
      // prueba formas… y se queda con la suya
      if (t < N + 0.5) { con(1 - t / 0.5, () => dios(cx, y, 34, T)); luz(cx, y, 150, "120,60,220", 0.35); morfo(cx, y, 225, t, T, [[0, "✋"], [1.1, "⚔️"], [2.2, "👑"], [3.3, "cuerpo"]], 1 - (t - N) / 0.5); const u = (t % 1.1) / 1.1; if (t < 4.4) con(1 - u * 2.4, () => { g.strokeStyle = "#fff2c4"; g.lineWidth = 4 * (1 - u) + 0.5; g.beginPath(); g.arc(cx, y, 30 + u * 240, 0, TAU); g.stroke(); }, "lighter"); }
      if (hecho) {
        for (let i = 2; i > 0; i--) con(0.16 * gr, () => ser(cx, y, al * (1 + i * 0.13), T - i * 0.12, { abre: ab }));
        const hojas = de => { for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + T * 0.9, at = Math.sin(a) < 0; if (at !== de) continue; const R = (150 + 10 * b) * ab + gr * 130 * cl((t - 10.2) / 2), X = cx + Math.cos(a) * R, Y = y + 8 + Math.sin(a) * R * 0.34; espada(X, Y, gr > 0.3 ? Math.atan2(Y - y, X - cx) : -Math.PI / 2 + Math.cos(a) * 0.35, 40 + 12 * Math.sin(a), ab); } };
        hojas(true); ser(cx, y, al, T, { abre: ab }); hojas(false); con(1 - (t - N) / 0.55, () => fondo("#fff"));
      }
      con(entra(t, 6.4, 0.8), () => {                                                  // pero sigue amarrado a David
        const X = cx + dx, yb = y - al * 0.06; luz(X, 250, 46 + 18 * b, "255,90,120", 0.8); av(O.david, X, 300, 2.3); ojos(X, 300, 2.3, 1); const pt = f => [mez(X, cx, f), mez(250, yb, f) + Math.sin(f * Math.PI) * 44 + Math.sin(f * 20 + T * 7) * 2.5];
        [[8, `rgba(${ORO},.22)`], [3, `rgba(${ORO},.95)`], [1.1, "#fff"]].forEach(([w, c]) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); for (let k = 0; k <= 40; k++) g.lineTo(...pt(k / 40)); g.stroke(); });
        for (let i = 0; i < 5; i++) { const [a, c] = pt((T * 0.6 + i / 5) % 1); luz(a, c, 13, "255,120,150", 1); } luz(cx, yb, 30 + 14 * b, "255,90,120", 0.9);
      });
      for (let i = 0; i < 6; i++) { const f = (t * 1.8 + i / 6) % 1; con((1 - f) * gr, () => { g.strokeStyle = i % 2 ? "#fff3c4" : `rgb(${MOR})`; g.lineWidth = 8 * (1 - f) + 1; g.beginPath(); g.arc(cx, y - 24, 40 + f * 420, 0, TAU); g.stroke(); }, "lighter"); }
      con(entra(t, 12.3, 0.6), () => fondo("#fff"));
    },
    final(t, p, T) {
      const ce = entra(t, 11.8, 1.6), parado = t > 14;
      en(cx, 190, () => { g.translate(-cx, -190); salon(T, { dia: 1, brillo: 0.22 * (1 - ce), col: ORO, parado, laptop: ce < 0.9, vuela: (t - 4) / 6, ojos: 0.5 * ventana(t, 14, 25, 1.5) }); }, 0, 1.18 - p * 0.14);
      polvo(T, 40, "255,220,160", 0.6, 5); aro(cx - 190, 150, 9, T * 0.5, 0.6 * ventana(t, 15, 26, 2)); con(1 - t / 2.2, () => fondo("#fff")); con(entra(t, 21.5, 4), () => fondo("#000"));
    } };
  const ESCENAS = [[0, E.salon1], [14, E.vacio], [27.6, E.mundo], [36, E.reloj], [50, E.fundador], [70, E.raro], [88.2, E.encuentra], [108, E.ficha], [128, E.todo], [140, E.compu], [151, E.selloE], [165, E.carino], [178, E.plan], [190, E.tu], [207, E.teatro], [219, E.guardias], [231, E.cuerpo], [244, E.final]].map(([a, f], i, L) => [a, L[i + 1] ? L[i + 1][0] : FIN, f]);

  const limpio = () => { g.setTransform(ES, 0, 0, ES, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; };
  let bl = null, bl2 = null, grano = null;
  function brillo(a) {                                                                   // bloom: lo más claro se derrama; y un grano finito de película
    if (!bl) { bl = document.createElement("canvas"); bl2 = document.createElement("canvas"); grano = document.createElement("canvas"); grano.width = grano.height = 128; const k = grano.getContext("2d"), d = k.createImageData(128, 128); for (let i = 0; i < 16384; i++) { const v = Math.random() * 255; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 13; } k.putImageData(d, 0, 0); }
    const w = Math.round(W / 4), h = 90; if (bl.width !== w) { bl.width = w; bl.height = h; bl2.width = w >> 2; bl2.height = h >> 2; } const k = bl.getContext("2d"), k2 = bl2.getContext("2d");
    k.globalCompositeOperation = "copy"; k.drawImage(g.canvas, 0, 0, w, h); k.globalCompositeOperation = "multiply"; k.drawImage(bl, 0, 0); k.drawImage(bl, 0, 0); k2.globalCompositeOperation = "copy"; k2.drawImage(bl, 0, 0, bl2.width, bl2.height);
    g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = a; g.drawImage(bl, 0, 0, W, H); g.globalAlpha = a * 0.9; g.drawImage(bl2, 0, 0, W, H); g.restore();
    const ox = REDUCE ? 0 : Math.random() * 128, oy = REDUCE ? 0 : Math.random() * 128; for (let x = -ox; x < W; x += 128) for (let y = -oy; y < H; y += 128) g.drawImage(grano, x, y);
  }
  function pintar(T) {
    let i = ESCENAS.length - 1; while (i > 0 && T < ESCENAS[i][0]) i--;
    const [a, z, f] = ESCENAS[i], t = T - a, d = z - a, duro = T >= GOLPE && T < CHILL, b = duro && !REDUCE ? bajo(T) : 0;
    limpio(); g.save();
    { const k = 1.012 + 0.012 * Math.sin(T * 0.23), q = REDUCE ? 0 : 1; g.translate(cx + Math.sin(T * 0.31) * 2 * q, 165 + Math.cos(T * 0.27) * 1.4 * q); g.scale(k, k); g.translate(-cx, -165); }   // la cámara nunca está muerta
    if (b) { const k = 1 + b * 0.022, s = Math.max(0, b - 0.55) * 7, n = Math.floor(T * 30); g.translate(cx + (az(n) - 0.5) * s, 180 + (az(n, 2) - 0.5) * s); g.scale(k, k); g.translate(-cx, -180); }
    try { f(t, cl(t / d), T); } catch (e) { if (!pintar.err) { pintar.err = e; console.warn("Cutscene de David:", e); } }
    g.restore(); limpio();
    // en lo intenso corta con destello; en lo tranquilo se funde a negro
    if (duro) con((1 - t / 0.22) * (REDUCE ? 0.25 : 1), () => fondo("#fff")); else { if (i > 0 && T < CHILL) con(1 - t / 0.7, () => fondo("#000")); if (z < GOLPE) con(1 - (d - t) / 0.7, () => fondo("#000")); }
    brillo(duro ? 0.2 + 0.12 * b : 0.2);
    const v = g.createRadialGradient(cx, 180, 130, cx, 180, W * 0.64); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.62)"); g.fillStyle = v; g.fillRect(0, 0, W, H);
  }

  /* ---------- la ventana ---------- */
  const HTML = `<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas>
    <div style="position:absolute;left:0;right:0;top:0;height:7.5vh;background:#000"></div><div style="position:absolute;left:0;right:0;bottom:0;height:17vh;background:#000"></div>
    <div data-l role="status" aria-live="polite" style="position:absolute;left:50%;transform:translateX(-50%);bottom:2.4vh;width:min(1100px,92vw);height:12.4vh;display:flex;align-items:center;justify-content:center;text-align:center;color:#fff;font:700 clamp(14px,2.9vh,30px)/1.3 'Courier New',ui-monospace,monospace;text-shadow:0 2px 0 #000,0 0 14px rgba(168,108,255,.55)"></div>
    <div data-g style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font:900 min(24vh,20vw)/1 Georgia,serif;text-shadow:0 0 40px #ffcd60,0 0 90px #a86cff;opacity:0;pointer-events:none"></div>
    <label data-v title="Volumen de la música (flechas ← →)" style="position:absolute;left:18px;top:1.2vh;display:flex;align-items:center;gap:9px;background:rgba(20,10,40,.8);color:#e9d5ff;border:1px solid rgba(233,213,255,.4);border-radius:9px;padding:6px 12px;font:600 13px system-ui;opacity:.85;transition:opacity .5s">🎵 Música <input type="range" min="0" max="1" step="0.05" aria-label="Volumen de la música" style="width:130px;accent-color:#ffcd60;cursor:pointer"><span data-n style="min-width:36px;text-align:right"></span></label>
    <button type="button" data-s style="position:absolute;right:18px;top:1.2vh;transition:opacity .5s;background:rgba(20,10,40,.8);color:#e9d5ff;border:1px solid rgba(233,213,255,.4);border-radius:9px;padding:6px 12px;font:600 13px system-ui;cursor:pointer;opacity:.75">Saltar ▸ (mantén Enter)<i data-p style="display:block;height:2px;width:0;background:#ffcd60;margin-top:4px"></i></button>`;
  function iniciar(op) {
    if (ui) return false;
    O = Object.assign({ volumen: 0.6, david: AP.hora, jugador: AP.luigi }, op); REDUCE = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); pintar.err = null;
    if (!IMG.aureo) { carga("aureo", "Sprites/centinela-engranaje.webp"); carga("teo", "Sprites/Teocles/teocles-hoja.webp"); carga("sello", "Sprites/primogenito.webp"); carga("hocico", "Sprites/gran-hocico.png"); carga("dios1", "Sprites/Primogenito/dios-1.webp"); carga("dios2", "Sprites/Primogenito/dios-2.webp"); ["mandala", "circulo", "ala"].forEach(k => carga(k, `Sprites/Primogenito/${k}.webp`)); }
    iniciarGL();
    const foco = document.activeElement, caja = document.createElement("div"); caja.className = "cine-david"; caja.setAttribute("role", "dialog"); caja.setAttribute("aria-label", "El pasado de David Pro"); caja.tabIndex = -1;
    caja.style.cssText = "position:fixed;inset:0;z-index:9990;background:#000;overflow:hidden;outline:none;user-select:none"; caja.innerHTML = HTML; document.body.appendChild(caja); caja.focus({ preventScroll: true });
    const Q = s => caja.querySelector(s), cv = Q("canvas"), L = Q("[data-l]"), G = Q("[data-g]"), bp = Q("[data-p]"), boton = Q("[data-s]"); g = cv.getContext("2d");
    let tope = 3, lentos = 0;                                                           // si la compu no puede, baja la resolución sola
    const medir = () => { W = Math.round(H * cl(innerWidth / Math.max(1, innerHeight), 1.2, 2.4)); cx = W / 2; ES = cl(Math.round(innerHeight * (window.devicePixelRatio || 1) / H * 2) / 2, 1, tope); const w = Math.round(W * ES), h = Math.round(H * ES); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };
    let T = Math.max(0, op.desde || 0), ult = performance.now(), au = null, falla = false, li = -2, ent = 0, acabado = false;
    const mal = () => { falla = true; }, tocar = () => { const pr = au.play(); if (pr && pr.catch) pr.catch(mal); };   // sin audio sigue con su propio reloj
    try { au = new Audio(op.audio); au.preload = "auto"; au.volume = cl(O.volumen); if (T) au.currentTime = T; au.addEventListener("error", mal); tocar(); } catch (e) { mal(); }
    const vol = Q("[data-v] input"), num = Q("[data-n]"), ponerVol = v => { O.volumen = cl(Math.round(v * 20) / 20); vol.value = O.volumen; num.textContent = Math.round(O.volumen * 100) + "%"; };
    ponerVol(O.volumen); vol.addEventListener("input", () => { ponerVol(+vol.value); if (O.alVolumen) O.alVolumen(O.volumen); }); vol.addEventListener("change", () => caja.focus({ preventScroll: true }));
    let quieto = 0; const despierta = () => { clearTimeout(quieto); [Q("[data-v]"), boton].forEach(e => { e.style.opacity = 0.9; }); caja.style.cursor = ""; quieto = setTimeout(() => { [Q("[data-v]"), boton].forEach(e => { e.style.opacity = 0.18; }); caja.style.cursor = "none"; }, 3500); };
    caja.addEventListener("pointermove", despierta); despierta();
    const tecla = ev => {
      if (/^F\d+$/.test(ev.key)) return; ev.stopImmediatePropagation(); ev.preventDefault();
      const fl = { ArrowLeft: -0.05, ArrowDown: -0.05, ArrowRight: 0.05, ArrowUp: 0.05 }[ev.key]; if (fl && ev.type === "keydown") { ponerVol(O.volumen + fl); if (O.alVolumen) O.alVolumen(O.volumen); } if (ev.type === "keydown") despierta();
      if (ev.key === "Enter" || ev.key === " ") { if (ev.type === "keyup") ent = 0; else if (!ent && !ev.repeat) ent = performance.now(); }
    };
    const oculta = () => { if (!au || falla) return; if (document.hidden) au.pause(); else tocar(); };
    const acabar = saltada => {
      if (acabado) return; acabado = true; cancelAnimationFrame(raf); clearTimeout(quieto); removeEventListener("keydown", tecla, true); removeEventListener("keyup", tecla, true); removeEventListener("resize", medir); document.removeEventListener("visibilitychange", oculta);
      if (au) au.pause(); caja.remove(); ui = null; if (foco && foco.focus) foco.focus({ preventScroll: true }); if (O.alTerminar) O.alTerminar(!!saltada);
    };
    ui = { caja, acabar, get T() { return T; }, ir(s) { T = s; ult = performance.now(); if (au && !falla) au.currentTime = s; }, get audio() { return au; }, get info() { return { ES, gl: !!GL, img: Object.keys(IMG).filter(k => !hay(k)) }; }, get error() { return pintar.err ? String(pintar.err.stack) : ""; } };
    boton.addEventListener("click", () => acabar(true)); addEventListener("keydown", tecla, true); addEventListener("keyup", tecla, true); addEventListener("resize", medir); document.addEventListener("visibilitychange", oculta); medir();
    const cuadro = ahora => {
      if (acabado) return; raf = requestAnimationFrame(cuadro); const dt = cl((ahora - ult) / 1000, 0, 0.25); ult = ahora; if (document.hidden) return;
      if (au && !falla) { if (!au.paused && au.readyState > 2) { T += dt; const d = au.currentTime - T; T = Math.abs(d) > 0.2 ? au.currentTime : T + d * 0.08; } } else T += dt;
      if (dt > 0.03 && dt < 0.25) { if (++lentos > 50 && tope > 1) { tope = Math.max(1, ES - 0.5); lentos = 0; medir(); } } else lentos = Math.max(0, lentos - 0.5);
      if (ent) { const q = (performance.now() - ent) / 900; bp.style.width = cl(q) * 100 + "%"; if (q >= 1) { acabar(true); return; } } else bp.style.width = "0";
      if (T >= FIN) { acabar(false); return; }
      if (au) au.volume = cl(O.volumen * (1 - cl((T - 259) / 10.6)));                                                  // fade out hasta el 4:30
      pintar(T);
      let k = LINEAS.length - 1; while (k >= 0 && T < LINEAS[k][0]) k--;
      const x = LINEAS[k], gr = !!x && x[1][0] === "!", sig = LINEAS[k + 1] ? LINEAS[k + 1][0] : FIN, dura = x ? Math.min(sig - x[0] - 0.2, 2.2 + x[1].length * 0.085) : 0, u = x ? T - x[0] : 0, a = x ? cl(Math.min(u / 0.25, (dura - u) / 0.3)) : 0;
      if (k !== li) { li = k; L.textContent = x && !gr ? x[1] : ""; G.textContent = gr ? x[1].slice(1) : ""; }
      L.style.opacity = gr ? 0 : a; G.style.opacity = gr ? a : 0; if (gr) G.style.transform = `scale(${1 + u * 0.14})`;
    };
    raf = requestAnimationFrame(cuadro); return true;
  }
  window.CineDavid = { iniciar, get activa() { return !!ui; }, get ui() { return ui; } };
})();
