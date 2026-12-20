/* Opening de Tetas del Milenio. La música sincroniza las poses y los fondos.
   Los cortes se expresan en los fotogramas de referencia (24000/1001). */
(() => {
  "use strict";
  const FPS = 24000 / 1001;
  const { sin, cos, PI } = Math, vuelta = PI * 2;
  const tinta = "#130e29", oro = "#ffcf35", rosa = "#ff2389", azul = "#3cf5ff";
  const limitar = x => Math.max(0, Math.min(x, 1));
  const azar = i => (Math.sin(i * 19.45) * 43758.5453 % 1 + 1) % 1;
  const mezclar = (x, y, t) => x + (y - x) * t;

  function iniciar({ donde, volumen, dibujarAvatar, visor, elenco, mundo, alTerminar, spin = false }) {
    const capa = document.createElement("div");
    capa.style.cssText = "position:absolute;inset:0;background:black;z-index:2147483646;cursor:pointer";
    capa.innerHTML = '<audio data-apertura hidden></audio><canvas style="object-fit:contain" aria-label="Opening de Tetas del Milenio"></canvas><button type="button" style="position:absolute;bottom:3%;right:3%;background:#120e29cc;color:white;border:1px solid #fff9;border-radius:5px;font:600 16px BarlowP3,sans-serif;padding:7px 14px;transition:opacity .25s">Saltar · Esc</button>';
    const cv = capa.querySelector("canvas"), salir = capa.querySelector("button");
    if (spin) cv.setAttribute("aria-label", "SPIN · Tetas del Milenio");
    const medio = capa.querySelector("[data-apertura]");
    donde.append(capa);
    salir.focus({ preventScroll: true });
    const escala = Math.min(2, Math.max(1.5, Math.ceil(Math.min(innerWidth/960,innerHeight/540) * (devicePixelRatio || 1))));
    cv.width = 960*escala; cv.height = 540*escala;
    medio.volume = limitar(volumen);
    medio.src = spin ? "Musica/spin.m4a" : "Musica/apertura.m4a";
    let terminado = false, id, previo = -1, reloj, f = 0;
    function cerrar(error = false) {
      if (terminado) return;
      terminado = true;
      cancelAnimationFrame(id);
      clearTimeout(reloj);
      medio.onended = medio.onerror = null;
      medio.pause();
      medio.removeAttribute("src");
      medio.load();
      capa.remove();
      alTerminar(error);
    }
    function tecla(ev) {
      if (!["Escape", "Enter", " "].includes(ev.key)) return;
      ev.preventDefault();
      if (!ev.repeat) cerrar();
    }
    function mostrar() {
      salir.style.opacity = "1";
      clearTimeout(reloj);
      reloj = setTimeout(() => salir.style.opacity = "0", 1900);
    }
    capa.onclick = ev => { ev.stopPropagation(); cerrar(); };
    capa.onpointermove = mostrar;
    mostrar();
    medio.onended = () => cerrar();
    medio.onerror = () => cerrar(true);
    function cuadro() {
      if (terminado) return;
      id = requestAnimationFrame(cuadro);
      const instante = medio.currentTime * FPS;
      // Los dos efectos de luz avanzan con la pantalla, sin escalones de 24 fps.
      // SPIN va cuadro a cuadro, a los 24 fps del anime.
      const fluido = !spin && ((instante>=1480 && instante<1556) || (instante>=1711 && instante<1824));
      f = fluido ? instante : Math.floor(instante);
      if (f === previo) return;
      previo = f;
      g.setTransform(escala, 0, 0, escala, 0, 0);
      g.save();
      try {
        if (spin) pintarSpin(f);
        else { fondos.pintar(f); escena(); }
      } finally { g.restore(); }
    }
    const g = cv.getContext("2d", { alpha: false });
    const fondos = spin ? null : window.FondosApertura(g,mundo);
    const pintarSpin = spin && window.Spin(g, {cabeza, actor, elenco});
    g.lineJoin = g.lineCap = "round";
    const tramo = (a, b) => limitar((f - a) / (b - a));
    const mover = (a, b, x, y) => mezclar(x, y, tramo(a, b));
    function sitio(x, y, escala = 1, giro = 0) {
      g.save(); g.translate(x, y); g.rotate(giro); g.scale(escala, escala);
    }
    function rect(c, x = 0, y = 0, w = 960, h = 540) {
      g.fillStyle = c; g.fillRect(x, y, w, h);
    }
    function trazo(c, borde, ancho) {
      if (c) { g.fillStyle = c; g.fill(); }
      if (borde) { g.strokeStyle = borde; g.lineWidth = ancho; g.stroke(); }
    }
    function oval(x, y, rx, ry, c, borde, ancho = 1) {
      g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, vuelta); trazo(c, borde, ancho);
    }
    function pol(p, c, borde, ancho = 1) {
      g.beginPath(); g.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      if (c) g.closePath();
      trazo(c, borde, ancho);
    }
    function grad(x, y, w, h, ...cs) {
      const l = g.createLinearGradient(x, y, w, h);
      cs.forEach((c, i) => l.addColorStop(i / (cs.length - 1), c));
      return l;
    }
    function texto(s, x, y, tam, color, ancho, borde = tinta) {
      g.font = "400 " + tam + 'px ArchivoP3, "Arial Black", sans-serif';
      g.textAlign = "center"; g.textBaseline = "middle";
      g.strokeStyle = borde; g.lineWidth = ancho;
      if (ancho) g.strokeText(s, x, y);
      g.fillStyle = color; g.fillText(s, x, y);
    }
    function estrella(x, y, r, c, n = 5, a = 0, borde, ancho = 2) {
      const p = [];
      for (let i = 0; i < n * 2; i++) {
        const b = PI * i / n + a - PI / 2, d = r * (i % 2 ? (n === 4 ? .13 : .5) : 1);
        p.push(x + d * cos(b), y + d * sin(b));
      }
      pol(p, c, borde, ancho);
    }
    function rayos(x, y, c, giro, n = 28) {
      sitio(x, y, 1, giro);
      for (let i = 0; i < n; i++) {
        g.rotate(vuelta / n);
        pol([azar(i) * 180, 0, 1350, -20, 1350, 70], c);
      }
      g.restore();
    }
    function puntos() {
      if (!trama) {
        const p = document.createElement("canvas");
        p.width = p.height = 8;
        const q = p.getContext("2d");
        q.fillStyle = "#170a3980";
        for (const i of [2, 6]) { q.beginPath(); q.arc(i, i, 1.15, 0, vuelta); q.fill(); }
        trama = g.createPattern(p, "repeat");
      }
      rect(trama);
    }
    let trama;
    function brillo(x, y, r) {
      const l = g.createRadialGradient(x, y, 0, x, y, r);
      l.addColorStop(0, "white"); l.addColorStop(1, "#fff0");
      oval(x, y, r, r, l); estrella(x, y, r * 1.4, "white", 4, f * .04);
    }

    // Hombro, codo, muñeca y mano. Coordenadas locales con origen en la cadera.
    const poses = {
      firme: [-20, -11, -17, 3, 21, -13, 16, 2],
      cruz: [-22, -10, 9, -18, 22, -12, -6, -22],
      alto: [-29, -40, -18, -60, 28, -40, 17, -60],
      saludo: [-28, -36, -9, -55, 21, -15, 12, -4],
      corre: [-26, -17, -30, -2, 24, -17, 28, -36],
      golpe: [-26, -20, -23, -31, 26, -28, 39, -35],
      apunta: [-25, -23, -29, -36, 23, -15, 13, -4],
      disco: [-20, -43, -11, -66, 24, -13, 13, -4],
      abre: [-28, -19, -40, -29, 29, -19, 40, -29],
    };
    function punio(x, y, r, piel, borde) {
      sitio(x, y, r, -.25);
      pol([-4,-3,-2,-5,3,-5,5,-2,4,3,0,5,-4,3], piel, borde, 1.2);
      pol([-4,1,1,1,4,-2,4,3,0,5,-4,3], "#21083855");
      for (let k = -2; k < 4; k += 2) pol([k,-4,k+.3,-1], null, borde, .45);
      pol([-4,1,-1,-1,1,0], null, borde, .7);
      g.restore();
    }
    function silueta(d,c,b=tinta,n=.6) {
      const p=new Path2D(d);
      if(c) {g.fillStyle=c;g.fill(p);}
      if(b) {g.lineWidth=n;g.strokeStyle=b;g.stroke(p);}
    }
    // PugBerto lleva el mismo saco, moño y micrófono que en el show.
    function caraPug(o,borde) {
      const pelaje=o.tinte || "#ffb679", cafe=o.tinte || "#472335";
      silueta("M-11 1 Q-10 -10 -4 -10 L4 -10 Q10 -10 11 1 C14 12 -14 12 -11 1Z",pelaje,borde,.95);
      for (const s of [-1,1]) {
        sitio(0,0);g.scale(s,1);
        g.rotate(.055*sin(f*.45));
        silueta("M5 -9 C8 -11 13 -8 14 -5 Q13 -1 11 0 Q8 0 5 -9Z",cafe,borde,.8);
        if(!o.tinte) silueta("M7 -9 Q10 -10 13 -5 Q10 -7 7 -7Z","#99515a",null);
        g.restore();
      }
      if (o.dir==="up" || o.tinte) return;
      if(o.tq)g.translate(1.4,0);
      silueta("M-4 -6 Q0 -4 4 -6 M-2 -7.5 Q0 -6 2 -7.5",null,"#b96245",.51);
      for(const s of [-1,1]){
        const x=5.5*s;
        oval(x,0,3.1,3.6,"#e88c5c");
        if(f%83<3) silueta("M"+(x-2)+" 0 q2 -2 4 0",null,tinta,.85);
        else {
          oval(x,-.4,2.34,2.67,"#281828",tinta,.5);
          oval(x-.6,-1.5,.81,.81,"white");oval(x+.7,.5,.37,.37,"#ffc56a");
        }
        oval(8*s,2.4,1.6,.68,"#f57769");
      }
      oval(0,4,6,4.55,cafe,tinta,.64);
      const h=1.3+sin(f*.62)*.6;
      oval(0,5,2.05,h,"#ed6380",tinta,.5);
      for(const s of [-1,1]) oval(2*s,3,2.99,2.1,"#603243");
      silueta("M-2.4 1.2 Q0 -.3 2.4 1.2 Q0 5 -2.4 1.2Z","#180f21");
      oval(-.57,1.29,.88,.29,"#fff8");
    }
    function caraJP(o,borde) {
      const pelo=o.tinte || "#1b1b22", piel=o.tinte || "#ffebbc";
      oval(0,.2,9,9.2,o.dir==="up"?pelo:piel,borde,.9);
      for(const s of [-1,1]) oval(8.8*s,1.7,1.6,2.1,piel,borde,.6);
      silueta("M-9 2 L-11 -3 -9 -3 -12 -5 -7 -8 -10 -9 -4 -10 -1 -14 -1 -10 5 -12 3 -10 Q10 -10 11 -6 L8 -7 11 -2 8 -3 7 0 5 -5 4 -3 2 -5 -1 -2 -1 -4 -4 -2 -6 -4 -8 -2Z",pelo,borde,.8);
      if(o.tinte) return;
      silueta("M-8 -6 L-3 -9 -5 -6 2 -9 0 -7 6 -8 1 -5 -1 -6 -4 -4 -4 -5Z","#494956",null);
      if(o.dir==="up")return;
      if(o.tq)g.translate(1,0);
      for(const s of [-1,1]) {
        const x=s*3.9;
        oval(x,1.4,3.2,3.0,"#fff3d4",tinta,.86);
        oval(x+.2,1.14,1.87,2.06,"#94601d",tinta,.5);
        oval(x+.4,.9,1,1.6,tinta);oval(x-.56,.4,.61,.61,"white");
        pol([x-2,2.23,x+.88,-.95],null,"#fff8",.75);
        pol([7*s,.2,9*s,-.38],null,tinta,1);
      }
      pol([-.62,1,.62,1],null,tinta,.8);
      silueta("M-1 5 Q1 6 3.8 4.7 L3.3 7.7 Q.1 7 -1 5Z","#e52e51");
      oval(2.31,6.81,.94,.4,"#ff9a9d");
    }
    function micro(x,y) {
      sitio(x,y,1,-.25);
      pol([0,3,0,-10],null,tinta,3.7);
      pol([.5,-4,.5,-9],null,oro,.78);
      oval(0,-12,4.5,4.8,"#3e314e",tinta,1.1);
      for(let i=-1;i<=1;i++) pol([-3,-12+i*1.5,3,-12+i*1.5],null,"#aaa0ba",.39);
      oval(-1.9,-14.5,1.15,.8,"#fff9");
      g.restore();
    }
    function actor(nombre, x, pies, alto, pose = "firme", o = {}) {
      const ap = elenco[nombre], pug=nombre==="pug", jp=nombre==="jp";
      const color = o.tinte || ap.ropa, piel = o.tinte || (pug?"#ffb679":jp?"#ffebbc":ap.piel);
      const borde = o.linea || tinta, tela = o.tinte || (jp?"#24232f":ap.pantalon);
      const fase = o.paso || 0, z = sin(fase), b = o.baja || 0, ancho = pug ? 1.17 : 1;
      sitio(x, pies, alto / 100);
      if (o.flip) g.scale(-1, 1);
      if (o.sombra) oval(0, -.5, 25, 4.2, "#18062a6b");
      g.translate(0, -35 + b + (fase ? 2 * Math.abs(z) : 0));
      g.rotate(o.giro || 0);
      function hueso(coords, c, n) {
        pol(coords, null, borde, n + 2.8);
        pol(coords, null, c, n);
        pol(coords.map((p,i) => p + (i % 2 ? 0 : n * .25)), null, "#16052d55", n * .35);
      }
      for (const lado of [-1, 1]) {
        const px = lado * (o.abre || 10) + lado * z * 11;
        const py = 30 - b - Math.max(0, lado * cos(fase)) * (fase ? 10 : 0);
        hueso([lado*6,0,lado*(9 + b*.6)+z*6,14-b*.4,px,py], tela, 10);
        pol([px-5,py-2,px+4,py-2,px+lado*9,py+3,px+lado*8,py+5,px-lado*5,py+5], tinta, borde, 1);
        pol([px-lado*4,py+4,px+lado*8,py+4], null, "#fff", 1.4);
      }
      g.rotate(o.torso || 0);
      sitio(0, 0); g.scale(ancho, 1);
      pol([-12,3,-16,-27,-9,-32,10,-32,16,-26,12,3], color, borde, 2);
      pol([0,-31,14,-26,12,1,-11,2,7,-6,4,-13,10,-20], "#110c355e");
      pol([-14,-25,-10,-31,6,-31,-9,-28,-12,-17], "#ffffff65");
      pol([-12,-1,12,-1], null, borde, 2);
      if (o.dir === "up" && ap.mochila) {
        pol([-10,-21,-7,-26,7,-26,10,-21,9,-2,-9,-2], "#3d4761", borde, 1.5);
        pol([-8,-11,8,-11], null, oro, 1.3);
      } else if (o.dir !== "up" && (jp || pug) && !o.tinte) {
        pol([-9,-31,9,-31,4,0,-5,0],"#fff",tinta,1);
        for (const s of [-1,1]) pol([s*8,-31,s*14,-24,s*10,-22,s*12,-18,s*(pug?0:4),0],pug?"#e82b3a":"#393850",tinta,1);
        if(pug){
          pol([-6,-27,6,-21,6,-27,-6,-21],tinta,tinta);
          oval(0,-24,2,2,tinta);
          for(let y=-19;y<-9;y+=5) oval(0,y,.86,.86,tinta);
        }
      } else if (o.dir !== "up") {
        pol([-8,-30,0,-21,8,-30], piel, borde, 1);
        estrella(7,-18,4,o.tinte || oro,5,.2,borde,.75);
      }
      g.restore();
      const brazos = Array.isArray(pose) ? pose : poses[pose];
      function brazo(lado) {
        const [cx,cy,mx,my] = brazos.slice(lado === -1 ? 0 : 4);
        hueso([lado * 12 * ancho, -25, cx,cy,mx,my], color, 7.7);
        if (!pug && !jp) pol([cx,cy,mx,my],null,piel,6.6);
        if(pug && lado<0 && !o.tinte && o.dir!=="up" && pose!=="cruz") micro(mx,my);
        punio(mx,my,lado < 0 ? (o.puno || 1) : (o.derecha || 1),piel,borde);
      }
      if (!o.frente) { brazo(-1); brazo(1); }
      sitio(0, -45, 1.86, o.cabeza || 0);
      cabeza(nombre,o,borde);
      g.restore();
      if (o.frente) { brazo(-1); brazo(1); }
      g.restore();
    }
    function cabeza(nombre,o,borde) {
      const ap=elenco[nombre], pug=nombre==="pug", jp=nombre==="jp";
      if (pug) caraPug(o,borde);
      else if (jp) caraJP(o,borde);
      else dibujarAvatar(g, { ...ap, pelo:o.tinte || ap.pelo }, {
        x:0, y:38.2, soloCabeza:true, dir:o.dir || "down", tq:o.tq, visorEnergia:visor && nombre === "prota"
      });
      if (o.tinte) {
        oval(0,0,9.25,9.25,o.tinte,borde,.55);
        pol([-7,-1,-1,1,-4,1.4],borde);
        pol([7,-1,1,1,4,1.4],borde);
      } else if (nombre==="brandon" && o.dir!=="up") {
        silueta("M-8 -3 Q-5 -9 0 -9 Q6 -9 9 -4 L5 -6 7 -3 0 -5 2 -3 -4 -4 -5 -2Z","#ffd962",null);
        silueta("M-7 -4 Q-3 -9 3 -8 L-1 -6 1 -6 -4 -5 -3 -6Z","#fff4b0",null);
        oval(1.2,1,.36,.36,"white");oval(6.2,.8,.33,.33,"white");
      } else if (!jp && !pug && !o.dir && !o.tq && ap.accesorio !== "lentes" && !(visor && nombre === "prota")) {
        for (const s of [-1,1]) {
          pol([s*6.4,-.9,s*1.9,.4], null, tinta, .87);
          oval(s*3.45-.38,1,.38,.38,"#fff");
        }
      }
    }

    function escenario() {
      const sube = tramo(103, 111);
      const ritmo=sin(f*.27);
      actor("jp", 754, 381, 280, sube?"alto":"cruz", { giro:.08, cabeza:-.08*ritmo, frente:true });
      actor("brandon", 203, 381, 305, sube?"disco":"saludo", { giro:-.09, cabeza:.08*ritmo });
      actor("pug", 580, 389, 263, sube?"alto":"abre", { giro:.13, cabeza:.13*ritmo, flip:true });
      actor("prota", 387, 395, 312, sube ? "disco" : "saludo", { cabeza:-.12, torso:.035*ritmo });
      rect("#15032a40");
      rect(grad(0,365,0,540,"#e55149","#26164f"),276,365,408,180);
      for (let i = 0; i < 9; i++) {
        sitio(34+i*112, 540, 1, .52*sin(f*.19+i*4));
        const c = [azul,rosa,oro,"#6bff55"][i%4];
        g.globalCompositeOperation = "screen";
        pol([-13,0,-170,-690,170,-690,13,0], grad(0,0,0,-690,c+"74",c+"00"));
        g.restore();
      }
      sitio(480,460,.98+.03*sin(f*.27),-.055);
      texto("Tetas del Milenio",0,0,82,oro,12);
      texto("Tetas del Milenio",0,-5,82,rosa,4,"#fff5c5");
      g.restore();
      for (let i = 0; i < 11; i++) {
        sitio(i*98,557,1,.25*sin(f*.34+i));
        rect("#09061c",-21,-44,42,60);
        oval(0,-48,25,15,tinta,"#080319",6);
        oval(0,-54,19,9,[rosa,oro,azul][i%3]);
        g.restore();
      }
      if (sube) for (let i = 0; i < 130; i++) {
        estrella(azar(i)*960, (azar(i+8)*580+f*7)%580, 1+5*azar(i+3), "#fff8af",4,i);
      }
    }
    function cartel() {
      const i = f < 74 ? 0 : f < 83 ? 1 : f < 93 ? 2 : 3;
      const p = tramo([65,74,83,93][i],[74,83,93,103][i]);
      g.save(); g.globalAlpha=.42;
      rect(["#66feba","#49e3e9","#ffe64c","#f5e421"][i]);
      rayos(540,310,["#fd2978","#ff9251","#8465fe","#ef1875"][i],.1*p,11);
      for (let j = 0; j < 10; j++) estrella(azar(j)*960,azar(55+j)*540,40+100*azar(j+6),[rosa,azul,oro,"white"][j%4],5,j,tinta);
      puntos();
      g.restore();
      const h = [1180,965,1110,930][i] * (1 + .12*p);
      actor(["prota","pug","brandon","jp"][i], [520,493,412,470][i], h*.8+254, h,
        ["saludo","apunta","golpe","saludo"][i], { giro:[-.16,.13,-.14,0][i], frente:true, puno:i===1?1.35:1, derecha:i===2?2:1, cabeza:[.25,.15,-.2,0][i] });
      rect(["#fb008c26","#e8067055","#006bef47","#fcc60b33"][i]);
    }

    // Barridos, posición al cruzar el centro y dirección de cada silueta.
    const vuelos = [
      [146,157,"prota",1150,310,-180,310,"cruz"], [157,167,"pug",1120,45,-155,470,"corre"],
      [167,177,"brandon",220,810,806,-202,"firme"], [176,187,"brandon",391,825,734,-258,"disco"],
      [186,196,"prota",1150,282,-147,282,"saludo"], [195,204,"brandon",370,-255,633,811,"corre"],
      [201,213,"jp",-220,262,1260,265,"golpe"], [210,221,"prota",1240,230,-255,244,"cruz"],
      [219,229,"jp",900,800,258,-210,"abre"], [227,239,"brandon",450,-245,544,793,"corre"],
      [237,248,"prota",-265,256,1266,256,"alto"], [247,256,"jp",541,-263,420,846,"saludo"],
      [254,264,"pug",1250,283,-237,283,"firme"], [262,272,"pug",176,840,874,-300,"golpe"],
      [270,278,"jp",-189,263,1211,263,"firme"], [277,286,"jp",-168,243,1156,243,"cruz"],
      [285,295,"jp",622,-258,335,850,"alto"], [294,302,"jp",1157,280,-201,280,"saludo"],
      [302,309,"brandon",-248,609,1235,-110,"disco"], [310,320,"brandon",-148,605,1210,-90,"golpe"],
      [318,329,"jp",1190,105,-255,550,"abre"], [327,338,"pug",-231,187,1170,370,"corre"],
      [336,345,"brandon",905,-274,120,820,"corre"], [344,354,"prota",1155,243,-212,243,"firme"],
      [351,361,"jp",-166,544,1180,-75,"golpe"], [359,371,"prota",-230,268,1296,268,"cruz"]
    ];
    function desfile() {
      for (const [i,j,id,x,y,u,w,pose] of vuelos) {
        if (f < i || f >= j) continue;
        const p = tramo(i,j), dx = u-x, dy = w-y, k = vuelos.findIndex(a => a[0]===i);
        const c = ["#b29aff","#77ffff","#99aaff","#fdff43","#f2aaff","#5fff94","#ffe846","#ff9057"][k%8];
        const X = x+dx*p, Y = y+dy*p, h = k%3===1 ? 412 : 529;
        sitio(X,Y,1,Math.atan2(dy,dx));
        rect(grad(-820,0,0,0,c+"00","#1b053cab",c+"aa"),-820,-170,820,340);
        for (let n=0;n<32;n++) {
          const b = azar(n+3)*h*.78-h*.39;
          pol([0,b,-850*azar(n),b+4,0,b+14*azar(n+6)],n%2?c+"50":"#17042854");
        }
        g.restore();
        const giro = .29*sin(k*2.1);
        actor(id,X+sin(giro)*h*.55,Y+h*.53,h,pose,{ giro, flip:dx<0, linea:c, tinte:"#1d0c33", paso:pose==="corre"?f*.53:0 });
      }
    }
    function logo() {
      rect("#15215d55");
      rayos(480,250,"#781db63d",f*.002);
      sitio(476,254,.89+.48*(1-tramo(383,391))+.24*tramo(438,445),-.13);
      g.transform(1,0,-.25,1,0,0);
      estrella(252,6,158,oro,5,.52,tinta,9);
      for (const [s,x,y,t,c] of [["TETAS",-77,-52,176,rosa],["DEL",288,-72,56,"#8c37ff"],["MILENIO",74,78,137,"#fe1b3a"]]) {
        texto(s,x-11,y+20,t,tinta,23);
        texto(s,x,y,t,c,23);
        texto(s,x,y,t,grad(0,y-t*.45,0,y+t*.25,c,c,"#fff4ed"),10,"#fff");
        texto(s,x,y,t,grad(0,y-t*.45,0,y+t*.25,c,c,"#fff4ed"),3);
      }
      g.restore();
      if (f>437) {
        const p=tramo(438,450);
        for(let i=0;i<52;i++) {
          const a=i*2.4, d=(120+azar(i)*1140)*p;
          sitio(480+cos(a)*d,270+sin(a)*d,1-p,a+p*4);
          pol([-32,-22,35,0,0,105],[rosa,"#fff",tinta][i%3],"#eee",2);
          g.restore();
        }
      }
    }
    function entradaSalas() {
      if (f<476) return;
      if (f<522) {
        const h=f<498 ? 215+tramo(476,498)*104 : 635+tramo(498,522)*75;
        actor("prota",480, f<498 ? 561 : 695,h,"firme",{paso:f*.31, torso:.04*sin(f*.35)});
        rect("#58321920"); puntos(); return;
      }
      const p=tramo(537,550);
      g.save();g.globalAlpha=.52;
      rect(grad(0,0,0,540,"#230840",f<542?"#8738d5":"#cf173d",tinta,"#21a3aa"));
      for(let i=0;i<49;i++){
        const x=(azar(i)*2048+f*65)%2048;
        rect(["#8dffdf75","#ffa4cc88","#251323de"][i%3],x-1088,azar(i+8)*540,1024,azar(i+1)*12);
      }
      for (let k=0;k<7;k++) {
        sitio(78+k*156+480*p,76+372*(k%2),1,sin(k));
        pol([-59,-56,59,-56,59,56,-59,56],tinta,azul,4);
        texto(["↑","!","?","★"][k%4],0,0,80,oro,0); g.restore();
      }
      g.restore();
      const h = 1890-p*420;
      actor("prota",480+p*93,270+h*.8,h,"firme",{dir:p>.77?"right":null,tq:p>.37,cabeza:.18*sin(p*PI)});
      rect(grad(0,195,0,250,"#f53aff00","#ff83edd7","#ae15ff00"),0,195,960,55);
    }

    function mosaico() {
      const circulos = f<633, cambio = tramo(585,602), q = tramo(635,652);
      const c = circulos ? ["#5617ba","#ffcd21","#f81997"] : ["#23459f","#ef903e","#20e29f"];
      g.save();g.beginPath();g.rect(0,365,960,175);g.clip();g.globalAlpha=.72;
      rect(grad(0,330,0,540,c[1],c[2],c[0]));
      const tam = circulos ? 80-28*cambio : 63-29*q;
      for (let j=0,y=341; y<595; j++) {
        const a = tam*mezclar(1,.4+y/640,circulos?cambio:1);
        for(let i=-1; i<960/a+2; i++) {
          const x = a*(i+(j%2)*.5) - (f*2%a);
          if(circulos) oval(x,y,a*.4,a*(.4-.16*cambio),"#fff588bb","#913b79",2);
          else pol([x-a*.5,y,x,y-a*.24,x+a*.5,y,x,y+a*.24],(i+j)%3?c[0]:c[1], "#8fffff",2);
        }
        y+=a*(circulos?.85:.49);
      }
      sitio(480,270,1,f<594?-.47:.03*sin(f*.12));
      g.globalCompositeOperation="hue";
      for(let i=-3;i<=3;i++) rect(["#ff3182","#04abfc","#58ff32"][(i+3)%3],i*230+(f*3%230)-130,-620,226,1240);
      g.restore();
      g.restore();
      const id=circulos?"pug":"brandon";
      const x=circulos ? mover(557,564,1030,482)-337*cambio : 502+206*q;
      const h=circulos ? 614-332*cambio : 514-225*q+70*tramo(703,735);
      const sombra=circulos?cambio:1-tramo(676,693);
      if (sombra>0) {
        const sx=x+(circulos?432:-437)*sombra, tono=circulos?"#167eff":"#711256";
        g.save(); g.globalAlpha=.8*sombra;
        pol([x-25,440,sx-76,380,sx+72,410,x+28,456],tono);
        actor(circulos?"brandon":"prota",sx,420,350,circulos?"golpe":"alto",{tinte:tono,linea:azul,giro:.2*sin(f*.11)});
        g.restore();
      }
      actor(id,x,circulos?655-204*cambio:457,h,circulos?"firme":"cruz",{
        baja:circulos?0:13*(1-tramo(677,690)), abre:circulos?14:17-9*tramo(677,690), paso:f>701?f*.27:0, sombra:true
      });
      if(f>=628 && f<638) {
        sitio(480,270,1,-.32);
        rect(grad(0,0,600,0,"#eaff39","#71ffec"),-720,(f-633)*120-135,1440,270);
        g.restore();
      }
    }
    let instantanea;
    function foto() {
      const q=tramo(736,742), z=tramo(771,812);
      if (!instantanea) {
        fondos.foto();
        actor("prota",480,534,460,"saludo",{sombra:true});
        instantanea=document.createElement("canvas");
        instantanea.width=cv.width;instantanea.height=cv.height;
        const copia=instantanea.getContext("2d");
        copia.filter="grayscale(1) sepia(.36) contrast(1.4)";
        copia.drawImage(cv,0,0);
      }
      rect("#251831");
      rayos(480,270,"#563766",f*.002,27);
      sitio(480,270,.45+.26*q+.55*z,-.61*q+.61*z);
      rect("#fffcdf",-512,-302,1024,628);
      g.drawImage(instantanea,-480,-270,960,540);
      for(let i=0;i<300;i++) rect("#fff4",azar(i)*960-480,azar(i+5)*540-270,1,azar(i+1)*14);
      g.restore();
      if(f===811) instantanea=null;
    }
    function bailar() {
      const uno=f<899, dos=!uno && f<987;
      const inicio=uno?812:dos?899:987, t=f-inicio, ritmo=t*.345;
      const golpe=sin(ritmo), paso=dos?tramo(920,936):uno?tramo(839,849):tramo(1003,1022);
      const x=uno?469:dos?475+62*paso:669-paso*145;
      const invoca=uno?tramo(866,876):dos?0:tramo(1021,1034);
      const h=uno?511:dos?397:565;
      const id=uno?"prota":dos?"pug":"brandon";
      const pose=uno ? t<16?"saludo":t<30?"firme":t<46?"disco":"alto"
        : dos ? t<25?"cruz":[-20,-24,-34,-30+golpe*6,23,-22,18,-10]
        : t<30?"firme":t<49?"cruz":"golpe";
      if(invoca) {
        for(let j=2;j>=0;j--){
          g.save(); g.globalAlpha=(j?.18:.91)*invoca;
          actor(uno?"jp":"prota",x-235*invoca-j*32,535,h*.96,"golpe",{
            giro:-.22,flip:!uno,linea:uno?"#abfff4":"#ff9bf2",derecha:1.5,frente:true
          });
          g.restore();
        }
      }
      actor(id,x+12*golpe,uno?563:dos?471:588,h,pose,{
        abre:9+7*paso,torso:.16*golpe-(uno?0:.16)*paso,cabeza:-.19*golpe, baja:3+3*cos(ritmo*2),
        paso:dos && t<26?ritmo:0, sombra:true, tq:!uno && paso>.45, flip:!uno, frente:pose==="cruz"
      });
      g.save(); g.globalCompositeOperation="screen";
      rect(grad(0,0,930,540,"#f8ff1133","#2be7ff16","#ff239757"));
      for(let i=0;i<18;i++) {
        const r=5+10*cos(i+f*.21);
        if(r>0) brillo(azar(i)*960,azar(i+25)*540,r);
      }
      g.restore();
      if(f>890 && f<905) {
        const p=sin(tramo(890,905)*PI);
        for(let i=0;i<38;i++) estrella(azar(i)*960,azar(i+9)*540,140*p,"#8cffffbc",4,i);
      }
      if(f>=978 && f<995 || f>=1060) {
        for(let i=0;i<5;i++) oval(480+340*sin(i+f*.14),270+220*cos(i*2+f*.16),32+145*azar(i),48+195*azar(i),null,i%2?azul:oro,9);
      }
    }
    function lejos() {
      const a=tramo(1080,1100), p=tramo(1117,1135);
      g.save();g.globalAlpha=.35;
      rect(grad(0,0,960,540,...(f<1116?["#71a2e8","#deff88"]:["#db28ad","#ffd665"])));
      if(f<1116) {
        pol([0,0,565,0,0,145],"#bc7bff",tinta,8); puntos();
      } else {
        for(let i=0;i<5;i++) oval(480+310*sin(f*.09+i),270+194*cos(f*.09+i),163,163,["#ffc2678c","#64ffff82"][i%2],"#fff8",3);
        rayos(480,270,"#fff2",f*.05);
      }
      g.restore();
      sitio(480,257,1-p,-.17+.18*a);
      if (f>1102) {
        g.save();g.globalAlpha=tramo(1102,1116);
        actor("brandon",97,420,715,"golpe",{frente:true,giro:.24});
        g.restore();
      }
      actor("jp",-48,435,673,a>.5?"apunta":"firme",{tq:a<.5,frente:true,puno:1+a*1.68,cabeza:.16-a*.29});
      g.restore();
    }

    function ronda() {
      if(f<1199) {
        const r=468*(1-tramo(1183,1199));
        oval(490,242,r,r,null,"#fff9",6);
        estrella(490,242,r*.9,"#fff4");
      }
      const papeles=[
        // inicio, centro, salida, actor, dirección, altura, pose inicial, pose final
        [1183,1212,1258,"prota",1,681,"cruz","disco"],
        [1233,1258,1283,"pug",-1,498,"corre","apunta"],
        [1250,1278,1304,"brandon",1,559,"alto","abre"],
        [1272,1299,1329,"jp",-1,355,"saludo","golpe"],
        [1291,1327,1358,"pug",1,512,"disco","corre"],
        [1317,1366,1397,"prota",-1,559,"corre","abre"],
        [1346,1374,1409,"brandon",1,420,"abre","saludo"],
        [1355,1413,1428,"jp",-1,775,"firme","cruz"]
      ];
      for (const [a,m,b,id,d,h,ini,fin] of papeles.reverse()) {
        if (f<a || f>=b) continue;
        const p=tramo(a,m), q=tramo(m,b), r=sin(f*.35);
        const x=480+d*(-736*(1-p)+753*q*q);
        const tam=h*(.36+.64*p+.42*q);
        actor(id,x,310+tam*.52+sin(f*.15+a)*45,tam,p<.96?ini:fin,{
          giro:.12*r,torso:d*.19*sin(f*.26),paso:f*.35,cabeza:-.14*r,flip:d<0,frente:true
        });
      }
      if (f>1417) {
        const p=tramo(1418,1436), q=tramo(1436,1449);
        actor("prota",498,715,715,"apunta",{giro:-q*.25,frente:true,puno:1.4+q*3,torso:-.14});
        if (p<1) {
          sitio(465,282,(1-p)*39,.7*p);
          estrella(0,0,16,"#ff57afdf",14,f*.1,"white",.15);
          punio(0,0,2,elenco.prota.piel,tinta);g.restore();
        }
        if(q>.38) {
          const r=tramo(1441,1453);
          rayos(245,283,"#fff8",f*.08);
          brillo(245,283,r*380);
          oval(245,283,595*r*r,595*r*r,"#ffdc73aa","white",5);
        }
      }
    }

    // Preparar una sola vez las texturas del golpe. Al expandirse solo cambia la escala.
    let destelloJP;
    function prepararDestello() {
      const dia=document.createElement("canvas");
      dia.width=cv.width; dia.height=cv.height;
      const fondo=dia.getContext("2d");
      fondo.scale(escala,escala);
      fondo.lineJoin=fondo.lineCap="round";
      fondos.foto(fondo,1535);
      const escuela=g.createPattern(dia,"no-repeat");
      escuela.setTransform(new DOMMatrix().scale(1/escala));
      function textura(tam,paradas) {
        const capa=document.createElement("canvas");
        capa.width=capa.height=tam;
        const ctx=capa.getContext("2d",{willReadFrequently:true}), r=tam/2;
        const gradiente=ctx.createRadialGradient(r,r,0,r,r,r);
        for(const [t,color] of paradas) gradiente.addColorStop(t,color);
        ctx.fillStyle=gradiente;
        ctx.fillRect(0,0,tam,tam);
        return capa;
      }
      const luz=textura(512,[[0,"#f9ffff"],[.045,"#c3ffff"],[.13,"#48efffc4"],
        [.36,"#0986ff87"],[.68,"#2447fa34"],[1,"#102cff00"]]);
      const onda=textura(1024,[[.60,"#197aff00"],[.71,"#3464ed66"],[.78,"#24dfffbf"],
        [.80,"#c6ffffed"],[.82,"#58f4ffcc"],[.90,"#2493ff77"],[1,"#3852ff00"]]);
      return {escuela,luz,onda};
    }
    function choque() {
      const suave = (a,b) => .5-.5*cos(PI*tramo(a,b));
      const p=suave(1480,1494), q=suave(1496,1508), golpe=suave(1508,1520);
      const h=1220-p*422-q*280, giro=.18-.55*golpe;
      const px=540+113*q, pies=180+h*.67+(1-p)*480;
      const carga=suave(1496,1517), pulso=suave(1518,1524)*(1-suave(1524,1532));
      if(f<1535) {
        rect("rgba(7,15,74," + (.28*carga) + ")");
        actor("jp",px,pies,h,"apunta",{
          giro,frente:true,puno:1+2.1*q,abre:24,linea:"#202258"
        });
      }
      if (f<=1496) return;
      if (!destelloJP) destelloJP=prepararDestello();

      // Mismo pivote y giro que el brazo de JP. La luz sigue los nudillos.
      const [,,mx,my]=poses.apunta;
      const x=px+(mx*cos(giro)-my*sin(giro))*h/100;
      const y=pies+(mx*sin(giro)+my*cos(giro)-35)*h/100;
      const salida=tramo(1521,1535), radio=732*salida*salida;
      if (radio>0 && f<1535) {
        oval(x,y,radio,radio,destelloJP.escuela);
      }

      sitio(x,y);
      if (radio>0 && f<1535) {
        // La cresta es translúcida; por dentro se ve el campus a plena luz.
        const r=radio/.80;
        g.drawImage(destelloJP.onda,-r,-r,2*r,2*r);
      }
      g.globalCompositeOperation="screen";
      const intensidad=carga*(1-suave(1524,1540));
      if (intensidad>0) {
        g.save();
        g.globalAlpha=intensidad;
        const r=88+49*carga+120*pulso;
        g.drawImage(destelloJP.luz,-r,-r,2*r,2*r);
        // Arcos finos de carga que se abren al soltar el golpe.
        for(let j=0;j<3;j++) {
          const a=(f-1496)*.14+j*vuelta/3, d=35+44*q+radio*.8;
          sitio(0,0,1,a);
          g.scale(1,.74);
          g.beginPath();g.arc(0,0,d,-1.1,.95);
          trazo(null,"#9cfcff99",1.8);
          g.restore();
        }
        sitio(0,0,1,-.16);
        const largo=56+196*pulso;
        g.drawImage(destelloJP.luz,-largo,-12,2*largo,24);
        oval(0,0,largo*.48,1.15,"#e1ffffdb");
        g.restore();
        g.restore();
      }
      // Las chispas se separan de la onda y se disipan sobre la siguiente toma.
      const t=tramo(1521,1548);
      for(let j=0;j<32;j++) {
        const a=j*2.4, fase=(j*.618+f*.045)%1;
        const d=(1-fase)*(76+60*azar(j))+(1-(1-t)**2)*(138+425*azar(j+72));
        g.globalAlpha=carga*(1-suave(1530,1548))*sin(fase*PI)**2;
        sitio(cos(a)*d,sin(a)*d,1,a);
        oval(0,0,2+11*pulso+3*azar(j+5),1.1+azar(j),j%3?"#58ecff":"#ffffff");
        g.restore();
      }
      g.restore();
    }
    function horizonte() {
      if(f<1541 || f>=1692) return;
      if(f<1574) {
        const p=tramo(1541,1574), h=239+409*p**3;
        g.save(); g.globalAlpha=tramo(1541,1556);
        actor("jp",480-h*1.09,567,h*.95,"firme",{dir:"up",paso:f*.25});
        actor("pug",480-h*.53,573,h*.80,"firme",{dir:"up",paso:f*.25});
        actor("brandon",480+h*.62,588,h*.85,"firme",{dir:"up",paso:f*.25});
        actor("prota",480,573+h*.21,h,"firme",{dir:"up",paso:f*.25});
        g.restore();
        return;
      }
      if (f<1600) {
        const dir=f<1579?"left":f<1591?null:f<1596?"right":"up";
        const h=f<1582 ? 1190 : f<1591 ? 2830 : 1570;
        actor("prota",470,240+h*.8,h,"firme",{dir,tq:f===1580 || f===1581,cabeza:.11*cos(f*.48)});
        return;
      }
      const h=1110-655*tramo(1600,1620)-205*tramo(1620,1668);
      const base=548+h*.28;
      actor("jp",480-h*1.21,base+260*(1-tramo(1641,1662)),h*.95,"firme",{dir:"up",giro:-.1});
      actor("pug",478-h*.63,base+218*(1-tramo(1654,1678)),h*.76,"firme",{dir:"up"});
      actor("brandon",485+h*.61,base+410*(1-tramo(1608,1625)),h*.92,"firme",{dir:"up",giro:.16});
      actor("prota",481,base,h,"firme",{dir:"up"});
    }
    // Tiempo del máximo en segundos, posición, radio, matiz y dirección del reflejo.
    const reflejos = [
      [0.38, 103, 219, 36, "#97edff", -.52], // lentes de JP
      [0.58, 186, 213, 19, "#b0faff", -.52],
      [1.17, 326,  72, 45, "#ffda75", -.31], // pelo de Brandon
      [1.96, 445, 355, 36, "#ffdc95",  .16], // puño del prota
      [2.23, 563, 352, 21, "#6fffd4",  .36],
      [2.79, 916, 225, 39, "#afddff",  .14], // micrófono
      [3.53,  92,  54, 27, "#ffe586", -.15],
      [3.83, 553, 357, 42, "#a3ffeb",  .33]
    ];
    function destellos(t) {
      g.save();
      g.globalCompositeOperation = "screen";
      for (const [pico,x,y,r,c,a] of reflejos) {
        const dt = t - pico;
        // Entrada breve y caída más larga, con velocidad cero en los extremos.
        const u = dt / (dt < 0 ? .36 : .58);
        if (Math.abs(u) >= 1) continue;
        const luz = .5 + .5*cos(PI*u);
        const recorrido = r*.36*sin(u*PI/2);
        sitio(x+recorrido*cos(a), y+recorrido*sin(a), r*(.38+.62*luz), a+.12*u);
        g.globalAlpha = luz;
        const halo = g.createRadialGradient(0,0,0,0,0,1.24);
        halo.addColorStop(0,"#fff");
        halo.addColorStop(.09,"#fffde5ea");
        halo.addColorStop(.24,c+"a0");
        halo.addColorStop(.54,c+"36");
        halo.addColorStop(1,c+"00");
        oval(0,0,1.24,1.24,halo);
        // Dos haces de extremos difuminados y un centro pequeño.
        for (const largo of [1.65,.86]) {
          const haz = grad(-largo,0,largo,0,c+"00",c+"61","#ffffff",c+"61",c+"00");
          g.beginPath();
          g.moveTo(-largo,0);
          g.quadraticCurveTo(0,-.015,0,-.125);
          g.quadraticCurveTo(0,-.015,largo,0);
          g.quadraticCurveTo(0,.015,0,.125);
          g.quadraticCurveTo(0,.015,-largo,0);
          trazo(haz);
          g.rotate(PI/2);
        }
        g.restore();
      }
      g.restore();
    }
    function final() {
      rayos(470,277,"#fff5a52a",.18,16);
      for(let i=0;i<12;i++){
        const x=i%2 ? 850+azar(i)*105 : azar(i)*104;
        estrella(x,azar(i+23)*500,18+azar(i+1)*34,[rosa,azul,oro,"#caff45"][i%4],5,i,tinta,3);
      }
      actor("jp",168,681,568,"firme",{giro:-.09,tq:true});
      actor("brandon",351,454,424,"cruz",{giro:-.09,frente:true});
      actor("pug",733,641,496,"abre",{giro:.15,flip:true});
      actor("prota",496,730,624,"cruz",{giro:-.025,cabeza:-.11,frente:true});
      destellos((f-1711)/FPS);
      if (f>1812) {
        g.globalAlpha = .5-.5*cos(PI*tramo(1812,1824));
        rect("#070419");
      }
    }
    function escena() {
      if (f<24 || f>=1824) return;
      if (f<65) escenario();
      else if (f<103) cartel();
      else if (f<138) escenario();
      else if (f<372) desfile();
      else if (f<383) return;
      else if (f<468) { if (f<445) logo(); }
      else if (f<557) entradaSalas();
      else if (f<736) mosaico();
      else if (f<812) foto();
      else if (f<1068) bailar();
      else if (f<1135) lejos();
      else if (f<1183) return;
      else if (f<1453) ronda();
      else if (f<1480) return;
      else if (f<1711) {
        if (f>=1535) horizonte();
        if (f<1548) choque();
        else destelloJP=null;
      }
      else final();
    }
    cuadro();
    medio.play().catch(() => cerrar(true));
    return { cerrar, tecla };
  }

  window.Apertura = { iniciar };
})();
