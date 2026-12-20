/* SPIN · la apertura alternativa con la canción de Kroi, plano por plano.
   Cada plano reproduce el encuadre, el movimiento de cámara, los colores y
   los filtros del opening de referencia, pero dibujado con el elenco del juego:
     protagonista (tu avatar) → el jinete del sombrero y los labios verdes
     PugBerto               → el jinete de la gorra de estrellas
     Brandon y JP           → los del tren, el rancho, la ruleta y la sombra roja
   Las marcas son fotogramas de 24000/1001 (el reloj del audio). */
(() => {
  "use strict";
  const { sin, cos, PI, min, max, abs, floor, sqrt, atan2 } = Math, TAU = PI * 2;

  window.Spin = (g, herramientas) => {
    const k = window.SpinKit(g);
    window.SpinJinetes(k, herramientas);
    const { W, H, lim, mezcla, azar, suave, sale, entra, tinta, rgba, sitio, fin, pol, oval, ruta, rect, lineal, radial, capa, curva, texto } = k;
    let F = 0;
    const galope = (o = 0, v = 1) => floor(F / 2) * 2 / 10 * v + o;      // las patas van "en dos", como en el anime
    const tramo = (a, b) => lim((F - a) / (b - a));
    function claves(lista, x) {                                             // interpola [f, a, b, c...]
      let i = 0;
      while (i + 1 < lista.length && x >= lista[i + 1][0]) i++;
      const A = lista[i], B = lista[min(i + 1, lista.length - 1)];
      const u = B[0] === A[0] ? 0 : suave((x - A[0]) / (B[0] - A[0]));
      return A.map((v, j) => mezcla(v, B[j], u)).slice(1);
    }
    const planos = [];
    // post: grano, viñeta [fuerza, color], y una función extra de gradado
    function plano(a, b, pintar, post = {}) { planos.push({ a, b, pintar, post }); }

    // ═════════════ piezas compartidas ═════════════
    function herradura(x, y, s, letras, rot = 0) {
      sitio(x, y, s, rot, s * .56);
      g.lineCap = "round";
      const arco = (r, c, n, dx = 0, dy = 0) => { g.beginPath(); g.arc(dx, dy, r, -PI * .62, PI * 1.12); g.strokeStyle = c; g.lineWidth = n; g.stroke(); };
      arco(182, "#fff1c8", 78, -4, -6);
      arco(182, "#8a6a30", 74, 3, 5);
      arco(182, "#a98a48", 64);
      arco(150, rgba("#5b4318", .5), 6);
      for (const a of [-PI * .62, PI * 1.12]) { sitio(cos(a) * 182, sin(a) * 182, 1, a); pol([-34, -10, 34, -10, 34, 10, -34, 10], "#9a7b3c"); fin(); }
      for (let i = 0; i < 8; i++) { const a = -PI * .5 + i * .45; oval(cos(a) * 182, sin(a) * 182, 6, 6, "#6b4f1e"); }
      if (letras) {
        const s1 = letras;
        g.font = '400 30px ArchivoP3, "Arial Black", sans-serif'; g.textAlign = "center"; g.textBaseline = "middle";
        for (let i = 0; i < s1.length; i++) {
          const a = PI * 1.02 - i * (PI * 1.55 / s1.length);
          sitio(cos(a) * 182, sin(a) * 182, 1, a - PI / 2);
          g.fillStyle = "#fff1c8"; g.fillText(s1[i], -1.5, -1.5);
          g.fillStyle = "#4e3812"; g.fillText(s1[i], 0, 0);
          fin();
        }
      }
      fin();
    }
    // El gran cielo del arranque: azul profundo, cirros y cúmulos en torre.
    function cieloCarrera(hz, dx = 0, luz = 1) {
      k.cielo(hz, "#151d4a", "#24357e", "#4669b0", "#a9d6f0");
      for (let i = 0; i < 9; i++) k.estela(-200 + azar(i) * 1100 + dx * .2, 30 + i * 22 + azar(i * 3) * 30, 260 + azar(i * 5) * 300, 7 + azar(i) * 9, -.18 + azar(i * 2) * .08, rgba("#e6f4ff", .85));
      const nb = { luz: "#fbfdff", sombra: "#b9d7f2", borde: "#7f9fd8" };
      k.nube(120 + dx * .5, hz, 1.1, 3, { ...nb, ancho: 260 });
      k.nube(520 + dx * .5, hz - 80, 1.25, 11, { ...nb, ancho: 160, alto: 2.2 });
      k.nube(470 + dx * .5, hz, 1.6, 17, { ...nb, ancho: 300, alto: 1.6 });
      k.nube(860 + dx * .5, hz, 1.2, 29, { ...nb, ancho: 220 });
      k.nube(300 + dx * .5, hz - 140, .7, 41, { ...nb, ancho: 120 });
      if (luz) k.rayosDios(480, -40, PI / 2, 1.6, 420, 9, "#ffffff", .18 * luz);
    }
    function peloton(hz, n, e, sem, avance = 0, colores) {
      const cs = colores || ["#e8d23a", "#7c3cc6", "#2a7fd8", "#d8434c", "#50c060", "#f0f0f0", "#f09030", "#111"];
      for (let i = 0; i < n; i++) {
        const x = (i + .5) / n * (W + 120) - 60 + (azar(i + sem) - .5) * 20, y = hz + 6 * e + azar(i * 3 + sem) * 6 * e + avance;
        k.mini(x, y, e * (.9 + azar(i * 7) * .2), galope(azar(i) * 3), cs[i % cs.length], i % 4 ? "#6b4528" : "#3d2a1e");
      }
    }
    function polvo(x, y, r, a, c = "#e6d39a") {
      const sp = k.sprite("polvo" + c, 64, 64, kk => kk.rect(kk.radial(32, 32, 0, 32, rgba(c, .95), rgba(c, .6), rgba(c, 0)), 0, 0, 64, 64), 1);
      g.save(); g.globalAlpha *= a; g.drawImage(sp, x - r, y - r * .7, r * 2, r * 1.4); g.restore();
    }
    function nubePolvo(hz, a, sem, c) {
      for (let i = 0; i < 16; i++) polvo(azar(i + sem) * W, hz - azar(i * 3 + sem) * 40, 70 + azar(i * 5 + sem) * 90, a, c);
    }
    function marPlaya(hz, alto = 60) {
      k.mar(hz, alto, "#1f5d9a", "#86d4e2");
      rect(lineal(0, hz + alto, 0, hz + alto + 70, "#f3ead0", "#e3d389"), 0, hz + alto, W, 70);
    }
    function ganso(x, y, s, aleteo, dir = -1) {
      sitio(x, y, s); g.scale(dir, 1);
      const a = sin(aleteo);
      pol([-6, -2, -30 - a * 6, -34 * a - 6, -2, -6 * a - 4, 10, -2], "#6e6052", tinta, 1.2);
      ruta("M-34 2 C-20 -4 0 -6 14 -3 C22 -4 30 -10 40 -12 L48 -11 L41 -8 C32 -4 24 2 14 4 C0 8 -20 8 -34 2Z", "#8a7b6a", tinta, 1.4);
      ruta("M22 -5 C28 -9 34 -11 40 -12 L41 -8 C34 -6 28 -2 22 0Z", "#1c1a1e");
      ruta("M-10 4 C0 7 10 6 14 4", null, "#e8e0d0", 2.4);
      pol([-4, 0, -28 + a * 4, 30 * a + 6, 8, 2], "#b9ac98", tinta, 1.2);
      pol([-34, 2, -44, -2, -42, 6], "#2a2420");
      fin();
    }
    function tren(push = 0) {
      sitio(480, 270, 1 + push, 0); g.translate(-480, -270);
      rect(lineal(0, 0, 0, H, "#2c190e", "#1d0f08"));
      // ventana con el paisaje corriendo
      g.save(); g.beginPath(); g.rect(210, 40, 540, 300); g.clip();
      rect(lineal(0, 40, 0, 340, "#d4d8cd", "#a3b78c", "#798358"), 210, 40, 540, 300);
      for (let i = 0; i < 6; i++) { const x = ((i * 190 - F * 9) % 1140 + 1140) % 1140 - 100; k.meseta(x, 300, 160, 60 + azar(i) * 40, "#8a8f5e", "#6a6e48"); }
      for (let i = 0; i < 12; i++) { const x = ((i * 90 - F * 26) % 1080 + 1080) % 1080 - 60; pol([x, 340, x + 10, 290 - azar(i) * 30, x + 20, 340], "#3b5f3a"); }
      g.restore();
      pol([210, 40, 750, 40, 750, 340, 210, 340], null, "#5c351f", 14);
      pol([480, 40, 480, 340], null, "#5c351f", 10);
      // lámpara
      pol([480, 0, 480, 22], null, "#b8963a", 3);
      oval(480, 34, 22, 14, radial(480, 30, 2, 24, "#fff6c8", "#e7b850", "#7a5a1a"), tinta, 1.5);
      k.destello(480, 34, 18, "#ffe6a0", .35);
      // cortinas rojas
      for (const l of [0, 1]) {
        sitio(l ? 960 : 0, 0); if (l) g.scale(-1, 1);
        ruta("M0 0 H210 C190 120 170 260 200 540 H0Z", "#8f1d22", tinta, 2);
        for (let i = 0; i < 6; i++) ruta("M" + (20 + i * 32) + " 0 C" + (14 + i * 30) + " 160 " + (10 + i * 28) + " 340 " + (20 + i * 30) + " 540", null, i % 2 ? "#5c1015" : "#c23a3c", 5);
        ruta("M0 0 H230 C200 30 120 50 0 40Z", "#b0262c", tinta, 2);
        fin();
      }
      // pared de madera abajo
      rect(lineal(0, 360, 0, 540, "#5c351f", "#26160d"), 0, 360, W, 180);
      k.persona("brandon", 255, 620, 330, [-18, -14, -4, -2, 18, -14, 6, -2], { tq: true, cabeza: .05 });
      k.persona("jp", 655, 720, 560, [-22, -14, -6, 2, 22, -14, 8, 2], { cabeza: -.04 });
      fin();
    }
    function desierto(hz, cielo1 = "#c9ebe6", c2 = "#e3d2a7", dx = 0) {
      rect(lineal(0, 0, 0, hz, "#a9dadf", cielo1, c2), 0, 0, W, hz + 2);
      for (let i = 0; i < 6; i++) { const x = ((i * 240 + dx * .3) % 1440 + 1440) % 1440 - 240; k.meseta(x, hz, 200 + azar(i) * 140, 60 + azar(i * 3) * 70, "#c8a95f", "#a08244"); }
      k.arena(hz, "#e4cd8b", "#c8a95f", "#705c35", 7, 90);
    }
    function franjasVelocidad(dx, hz) {
      for (let i = 0; i < 30; i++) {
        const y = hz + azar(i) * (H - hz), x = ((azar(i * 3) * W + dx * (1 + azar(i))) % (W + 200) + W + 200) % (W + 200) - 100;
        pol([x, y, x + 60 + azar(i) * 120, y], null, rgba("#fff3cf", .5), 1.5);
      }
    }
    function fogata(x, y, e, a = 1) {
      capa("lighter", .5 * a, () => oval(x, y - 20, 260 * e, 170 * e, radial(x, y - 20, 0, 260 * e, "rgba(255,150,70,.7)", "rgba(255,90,40,.18)", "rgba(255,80,40,0)")));
      for (let i = 0; i < 3; i++) pol([x - 30 * e + i * 20 * e, y, x - 10 * e + i * 6 * e, y - 6 * e], null, "#3a2418", 7 * e);
      const q = floor(F / 2);
      for (let i = 0; i < 4; i++) {
        const h = (40 + 18 * azar(q + i)) * e * (1 - i * .18), w = (16 - i * 3) * e;
        ruta("M" + (x - w) + " " + y + " Q" + (x - w * .6) + " " + (y - h * .6) + " " + (x + (azar(q * 3 + i) - .5) * 10 * e) + " " + (y - h) + " Q" + (x + w * .6) + " " + (y - h * .5) + " " + (x + w) + " " + y + "Z", ["#ff6a28", "#ff9a3a", "#ffd25a", "#fff4b0"][i]);
      }
      for (let i = 0; i < 12; i++) {
        const u = (F * .02 + azar(i)) % 1;
        oval(x + sin(i * 3 + F * .05) * 30 * e, y - u * 220 * e, 1.6, 1.6, rgba("#ffc46a", (1 - u) * a));
      }
    }
    function campamento(u) {                                    // u: 0 noche → 1 amanecer
      const c = (a, b) => k.mezclaColor(a, b, u);
      rect(lineal(0, 0, 0, 380, c("#0c0b22", "#3a2b3e"), c("#141329", "#6d535a"), c("#1d2244", "#c08e87")), 0, 0, W, 382);
      if (u < 1) for (let i = 0; i < 90; i++) oval(azar(i) * W, azar(i * 3) * 300, .9, .9, rgba("#ffffff", (1 - u) * (.4 + .6 * azar(i + floor(F / 6)))));
      if (u > 0) { k.destello(480, 318 - u * 30, 28 + u * 22, "#ffd9b0", u); }
      k.monte(380, [0, 120, 140, 200, 300, 110, 420, 60, 470, 70, 540, 60, 620, 170, 760, 230, 900, 140, 960, 160], c("#1a1f3d", "#946f72"), rgba("#000000", .2));
      if (u > 0) capa("screen", u * .6, () => k.monte(380, [0, 120, 140, 200, 300, 110, 420, 60, 470, 70, 540, 60, 620, 170, 760, 230, 900, 140, 960, 160], lineal(0, 140, 0, 380, "#ffd2c0", "#00000000")));
      k.monte(420, [0, 30, 200, 50, 420, 20, 700, 60, 960, 30], c("#100c24", "#523e45"));
      for (let i = 0; i < 5; i++) {
        const x = 520 + i * 90, h = 40 + azar(i) * 30;
        pol([x, 420, x, 420 - h], null, c("#0b0816", "#382627"), 3);
        pol([x, 420 - h * .7, x + 14, 420 - h], null, c("#0b0816", "#382627"), 2);
      }
      rect(lineal(0, 420, 0, H, c("#100a1c", "#523e45"), c("#080513", "#382627")), 0, 420, W, 120);
      fogata(330, 480, 1, 1 - u * .6);
      // el protagonista sentado a la izquierda, PugBerto enfrente
      k.persona("prota", 210, 560, 380, [-20, -12, -10, 4, 22, -16, 34, -30], { tq: true, baja: 16, cabeza: -.05 });
      sitio(210 + 34 * 3.8, 560 - (35 - 16) * 3.8 - 30 * 3.8); pol([-8, -10, 8, -10, 6, 8, -6, 8], "#6a4a30", tinta, 2); fin();
      k.persona("pug", 690, 560, 300, [-24, -14, -36, -24, 22, -12, 12, 2], { tq: true, flip: true, baja: 16 });
      ruta("M40 560 C60 470 160 440 300 470 C340 490 360 520 360 560Z", c("#120a18", "#2e1c20"), rgba("#ff9a50", .3 * (1 - u)), 3);
      ruta("M560 560 C580 480 680 460 820 480 C880 500 900 530 900 560Z", c("#120a18", "#2e1c20"), rgba("#ff9a50", .25 * (1 - u)), 3);
      capa("lighter", (1 - u) * .5, () => { oval(320, 440, 120, 200, radial(330, 470, 0, 200, "rgba(255,120,60,.6)", "rgba(255,120,60,0)")); });
    }
    function ruleta(cx, cy, R, ry, rot, bola, giroBola) {
      sitio(cx, cy, 1, 0, ry);
      oval(0, 0, R * 1.18, R * 1.18, lineal(-R, -R, R, R, "#4a2a12", "#2a1608", "#140a04"), tinta, 3);
      oval(0, 0, R * 1.06, R * 1.06, lineal(-R, -R, R, R, "#f3e7a0", "#c3a040", "#6a4a12"), tinta, 2);
      oval(0, 0, R, R, "#3a2410");
      oval(0, 0, R * .76, R * .76, radial(-R * .2, -R * .3, 4, R * .8, "#fff6b8", "#d8b448", "#7a5612", "#3a2408"), tinta, 2);
      const corona = k.sprite("ruleta", 1000, 1000, (kk, q) => {
        q.translate(500, 500);
        const n = 37, r = 500;
        for (let i = 0; i < n; i++) {
          const a0 = i / n * TAU, a1 = a0 + TAU / n;
          q.beginPath(); q.arc(0, 0, r * .98, a0, a1); q.arc(0, 0, r * .76, a1, a0, true); q.closePath();
          q.fillStyle = i === 0 ? "#1d7a2e" : i % 2 ? "#a81c1c" : "#141010"; q.fill();
          q.strokeStyle = "#d8b850"; q.lineWidth = 3; q.stroke();
          const am = (a0 + a1) / 2;
          q.save(); q.translate(cos(am) * r * .87, sin(am) * r * .87); q.rotate(am + PI / 2);
          q.font = "700 30px Georgia, serif"; q.textAlign = "center"; q.textBaseline = "middle";
          q.fillStyle = "#f4ecd8"; q.fillText(String((i * 17) % 37), 0, 0);
          q.restore();
        }
        q.lineCap = "round";
        for (let i = 0; i < 4; i++) { const a = i * PI / 2; q.beginPath(); q.moveTo(0, 0); q.lineTo(cos(a) * r * .6, sin(a) * r * .6); q.strokeStyle = "#f4e08a"; q.lineWidth = 12; q.stroke(); }
      }, 1);
      g.save(); g.rotate(rot); g.drawImage(corona, -R, -R, R * 2, R * 2); g.restore();
      oval(0, 0, R * .2, R * .2, radial(-R * .05, -R * .06, 1, R * .2, "#fffbe0", "#e0b840", "#6a4a12"), tinta, 2);
      fin();
      // torreta central (sin achatarse)
      sitio(cx, cy); pol([-R * .05, 0, -R * .025, -R * .5 * (1.1 - ry), R * .025, -R * .5 * (1.1 - ry), R * .05, 0], lineal(-R * .05, 0, R * .05, 0, "#7a5612", "#fff3b0", "#8a6418"), tinta, 2);
      oval(0, -R * .5 * (1.1 - ry), R * .04, R * .04, "#fff3b0", tinta, 1.5); fin();
      if (bola != null) {
        const bx = cx + cos(bola) * R * 1.02, by = cy + sin(bola) * R * 1.02 * ry;
        capa("lighter", .5, () => { for (let i = 1; i < 8; i++) { const a = bola - i * .05; oval(cx + cos(a) * R * 1.02, cy + sin(a) * R * 1.02 * ry, R * .05 * (1 - i / 9), R * .05 * (1 - i / 9), "#a9e43e"); } });
        k.pelota(bx, by, R * .07, giroBola, { aura: 1.5 });
      }
    }
    function anillosColor(cx, cy, cs, paso, giro) {
      for (let i = cs.length - 1; i >= 0; i--) { sitio(cx, cy, 1, giro * (i % 2 ? 1 : -1)); pol([-paso * (i + 1), -paso * (i + 1), paso * (i + 1), -paso * (i + 1), paso * (i + 1), paso * (i + 1), -paso * (i + 1), paso * (i + 1)], cs[i]); fin(); }
    }
    function nieblaRoja(a) { rect(lineal(0, H * .5, 0, H, rgba("#8e0126", 0), rgba("#c0103a", .55 * a))); }

    // ═════════════ 0 · la herradura en la arena (créditos grabados) ═════════════
    plano(0, 60, d => {
      const z = mezcla(1.5, 1.04, sale(d / 52)), sube = suave((d - 46) / 14);
      rect(lineal(0, 0, 0, H, "#f6e3b4", "#e4cc94", "#cdb579"));
      sitio(480, 270 + sube * 240, z, -.03 + d * .0006); g.translate(-480, -270);
      for (let i = 0; i < 260; i++) oval(azar(i) * 1300 - 170, azar(i * 2) * 860 - 160, 2 + azar(i * 3) * 6, 1 + azar(i * 4) * 2.4, i % 2 ? rgba("#fff6d6", .55) : rgba("#997b39", .35));
      for (let i = 0; i < 30; i++) { const x = azar(i * 9) * 1200 - 120, y = azar(i * 11) * 760 - 110; oval(x, y, 14 + azar(i) * 16, 6 + azar(i) * 6, rgba("#b89c56", .5)); oval(x - 2, y - 2, 12 + azar(i) * 14, 5 + azar(i) * 5, rgba("#f3dead", .7)); }
      herradura(150, 90, .42, null, .4); herradura(830, 60, .38, null, -.3); herradura(880, 520, .5, null, .8); herradura(60, 520, .45, null, -.6);
      herradura(470, 300, 1.22, "TETAS DEL MILENIO · CUBÍCULOS TEC", -.06);
      fin();
      if (sube > 0) {                                                   // la cámara sube hacia el horizonte
        const h = sube * 120;
        rect(lineal(0, 0, 0, h, "#14264f", "#4a74a8"), 0, 0, W, h);
        for (let i = 0; i < 18; i++) { const x = ((i * 70 - d * 30) % 1100 + 1100) % 1100 - 60; k.caballo(x, h + 8, .55 * sube, galope(i * .3), { tinte: "#3a2a18", dir: -1 }); }
      }
      if (d < 16) capa(null, 1 - d / 16, () => {                         // el remolino de arena del corte inicial
        for (let i = 0; i < 14; i++) { const a = i + d * .12, r = 120 + i * 40 + d * 30; oval(480 + cos(a) * r * .8, 270 + sin(a) * r * .5, 260 - i * 8, 140, i % 2 ? "#cdb579" : "#e8d3a0", null, 0, a); }
      });
    }, { grano: .07, vineta: [.18, "#5a3d14"], extra: () => k.tono("#ffe9b0", .12, "soft-light") });

    // ═════════════ 60 · las patas de la estampida a ras de suelo ═════════════
    plano(60, 84, d => {
      k.cielo(170, "#0e1d44", "#2f5382", "#8db8d8");
      k.arena(170, "#efe0b3", "#c9ab61", "#5b3f22", 3, 120);
      nubePolvo(200, .5, 5, "#e8d6a6");
      for (let i = 0; i < 9; i++) {
        const x = ((i * 190 - d * 60) % 1500 + 1500) % 1500 - 300, e = 3.3 + azar(i) * 1.2;
        k.caballo(x, 470 + azar(i * 3) * 50, e, galope(azar(i)), { tinte: i % 2 ? "#332214" : "#5b3f22", dir: -1 });
      }
      polvo(200, 480, 260, .5); polvo(780, 500, 300, .4);
      if (d > 16) capa(null, (d - 16) / 8, () => { rect("#efe0b3"); });
    }, { grano: .09, vineta: [.75, "#1a0f05"], extra: () => k.filtro("blur(1.4px)", .6) });

    // ═════════════ 84 · el pelotón en diagonal contra el cielo ═════════════
    plano(84, 102, d => {
      k.cielo(330, "#0d1c5a", "#15266e", "#315292", "#75a6c5");
      k.nube(820 - d * 2, 330, 1.2, 7, { luz: "#f6fbff", sombra: "#a8c6e6", borde: "#6f8fc8", ancho: 260, alto: 1.4 });
      k.nube(940 - d * 2, 260, .7, 13, { ancho: 120 });
      k.arena(330, "#e7db9f", "#b59d61", "#7c664e", 9, 80);
      for (let i = 30; i >= 0; i--) {
        const u = i / 30, x = mezcla(-40, 980, u) - d * 6, y = mezcla(500, 338, sqrt(u)), e = mezcla(2.6, .35, sqrt(u));
        if (e > 1.1) k.jineteFrente(["prota", "pug", "jp", "brandon"][i % 4], x, y, e * .55, galope(i * .37), { capa: i % 3 ? "cafe" : "bayo", labios: 1 });
        else k.mini(x, y, e * 1.7, galope(i * .2), ["#e8d23a", "#7c3cc6", "#2a7fd8", "#d8434c", "#50c060"][i % 5]);
      }
      nubePolvo(360, .4, 31);
    }, { grano: .06, vineta: [.25, "#0d1c5a"] });

    // ═════════════ 102 · la línea de salida y el protagonista que se adelanta ═════════════
    plano(102, 258, (d, t) => {
      const hz = 300;
      cieloCarrera(hz, -d * .4, 1 - tramo(140, 200));
      pol([0, hz - 8, W, hz - 8, W, hz + 2, 0, hz + 2], "#79b8d8");
      k.arena(hz, "#eddea4", "#c6ac68", "#916e33", 2, 140);
      const acerca = entra(t) * 22;
      if (F > 168) nubePolvo(hz + 4 + acerca * .2, min(1, (F - 168) / 40) * .8, 3, "#e8d6a6");
      peloton(hz, 44, 1 + t * .9, 1, acerca * .3);
      if (F > 168) nubePolvo(hz + 30 + acerca, min(1, (F - 168) / 30) * .55, 17, "#eddca8");
      if (F >= 176) {
        const u = (F - 176) / 82, e = .22 * Math.exp(u * 3.2), y = hz + 16 + e * e * 15 + e * 14;
        const x = 480 - u * u * 70;
        polvo(x, y - 10, 90 * e, .5, "#f0dfaa");
        k.jineteFrente("prota", x, y, e, galope(), { capa: "cafe", labios: 1 });
        polvo(x - 60 * e, y + 4, 40 * e, .35); polvo(x + 60 * e, y + 6, 46 * e, .35);
      }
    }, { grano: .05, vineta: [.35, "#0b1440"], extra: () => k.tono("#fff2c8", .08, "soft-light") });

    // ═════════════ 258 · la cámara se eleva: mar, globo verde y fuegos ═════════════
    plano(258, 296, d => {
      const hz = mezcla(300, 245, sale(d / 22));
      cieloCarrera(hz, -40 - d * .4, 0);
      marPlaya(hz, 70);
      k.arena(hz + 130, "#f0edd9", "#e3d389", "#9e964b", 4, 60);
      nubePolvo(hz + 160, .55 - d * .01, 9, "#f2e7c0");
      peloton(hz + 150, 40, .55, 6, 0);
      k.globo(820, 220 - d * 1.2, .9);
      k.fuegos(900, 140, 70, (d - 20) / 16, "#ff9ee6", 30, 1);
      k.fuegos(760, 110, 50, (d - 28) / 12, "#fff0a0", 24, 2);
    }, { grano: .05, vineta: [.3, "#13286a"] });
    plano(296, 309, d => {
      cieloCarrera(245, -60, 0);
      marPlaya(245, 70);
      k.arena(375, "#f0edd9", "#e9dfa0", "#bcab5e", 4, 60);
      peloton(400, 40, .55, 6, 0);
      k.globo(570, 180 - d, .8);
      k.fuegos(470, 330, 230, (d + 1) / 13, "#ffe680", 60, 7);
      k.destello(470, 330, 60 * (1 - d / 13), "#fff4b0", 1 - d / 13);
    }, { grano: .05, vineta: [.3, "#15295c"] });

    // ═════════════ 309 · el título ═════════════
    plano(309, 374, d => {
      cieloCarrera(250, -70 - d * .3, 0);
      marPlaya(250, 80);
      k.arena(400, "#f3ead0", "#c2b28d", "#9b8a5a", 12, 40);
      rect(lineal(0, 470, 0, H, "#7a9a3c", "#587133"), 0, 470, W, 70);
      k.globoRayas(760 + sin(d * .05) * 4, 200 - d * .4, .85);
      if (d > 40) k.globo(150, 260 - (d - 40) * 2, 1.3 + (d - 40) * .02, "#e7dcc6", "#fff8ea", "#b9a37a");
      const z = d < 22 ? mezcla(4.2, .96, sale(d / 22)) + sin(d / 22 * PI) * .04 : mezcla(1, .8, suave((d - 30) / 40));
      const lx = mezcla(480, 410, suave((d - 26) / 40)), ly = mezcla(270, 250, suave((d - 26) / 40));
      sitio(lx, ly, z, -.08); g.transform(1, 0, -.22, 1, 0, 0);
      for (const [s, y, tam] of [["TETAS", -58, 128], ["DEL MILENIO", 48, 86]]) {
        texto(s, 0, y, tam, null, "#2ec7e0", 34); texto(s, 0, y, tam, null, "#ffffff", 18);
        texto(s, 0, y, tam, lineal(0, y - tam / 2, 0, y + tam / 2, "#ff3c9e", "#d4096f", "#9a0452"));
        texto(s, -3, y - 4, tam, null, rgba("#ffffff", .5), 2);
      }
      texto("スピン ・ la carrera del milenio", 70, 116, 26, "#1a8fb8", "#ffffff", 7);
      fin();
      for (let i = 0; i < 7; i++) {                                       // gansos cruzando frente al título
        const u = (d - 18 - i * 2.5) / 34;
        if (u > 0 && u < 1.2) ganso(mezcla(1020, -100, u) + i * 30, 120 + i * 48 + sin(u * 6 + i) * 10, .9 + azar(i) * .9, F * .6 + i, -1);
      }
    }, { grano: .05, vineta: [.22, "#21387c"] });

    // ═════════════ 374 · barrido al pasto y la curva del horizonte ═════════════
    plano(374, 388, d => {
      if (d < 9) {
        const hz = mezcla(250, -120, entra(d / 9));
        cieloCarrera(hz, -80, 0); marPlaya(hz, 80);
        rect(lineal(0, hz + 150, 0, H, "#9de137", "#47991b"), 0, hz + 150, W, H);
      } else {
        rect(lineal(0, 0, W, H, "#0b2060", "#1f50b0"));
        sitio(480, 980, 1, (d - 9) * .09);
        oval(0, 0, 900, 900, radial(0, -700, 100, 900, "#c8ff60", "#9de137", "#6ec426", "#3a8018"));
        for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; pol([cos(a) * 860, sin(a) * 860, cos(a + .02) * 900, sin(a + .02) * 900], null, "#e1ffb6", 2); }
        fin();
      }
      k.velocidad(480, 300, 300, rgba("#ffffff", .35), 40, 1, 3);
    }, { grano: .05, vineta: [.4, "#0b2060"], extra: () => k.filtro("blur(2.5px)", .7) });

    // ═════════════ 388 · la bola gira sobre azul ═════════════
    plano(388, 396, d => {
      rect(radial(480, 270, 40, 620, "#3f74d8", "#1847a9", "#0d2a72"));
      k.velocidad(480, 270, 180, rgba("#ffffff", .5), 50, 1, 8);
      k.pelota(480 + d * 4, 280 - d * 3, mezcla(150, 210, d / 8), F * .55, { aura: 1.25 });
    }, { grano: .05, vineta: [.3, "#081a50"] });

    // ═════════════ 396 · la mano atrapa la bola ═════════════
    plano(396, 414, d => {
      rect("#254fb9"); k.trama("#0b2a80", .35, 9, 1.6);
      k.cara("prota", 120, 60 - d * .6, 15, { labios: 1, sombraAla: .55, tq: true });
      const x = mezcla(560, 520, d / 18), y = mezcla(360, 330, d / 18);
      k.mano(x + 90, y + 110, 3.3, -.5, k.piel("prota"), { cierra: suave((d - 4) / 10) * .7, manga: k.ropa("prota") });
      k.pelota(x, y, 118, F * .08, { aura: 1.15 });
      k.hueso([x + 30, y + 120, x - 60, y + 60, x - 90, y - 10], k.piel("prota"), 40, tinta, 7);
    }, { grano: .05, vineta: [.18, "#0b2060"] });

    // ═════════════ 414 · primerísimo plano: la sonrisa de oro ═════════════
    plano(414, 430, d => {
      rect("#2253c4");
      if (d > 11) k.burbujas(14, 4, "#ffffff", 3, .9, 2.2);
      sitio(470, 250 - d * 1.5, 1, -.04);
      rect(k.ropa("prota"), -560, 150, 1100, 400);
      k.bocaGyro(0, 0, 1.85, suave(d / 9));
      fin();
      ruta("M0 0 H960 V70 C700 110 300 120 0 80Z", rgba("#1b0f24", .85));       // sombra del ala del sombrero
    }, { grano: .05, vineta: [.25, "#160921"], extra: () => k.tono("#fff0e0", .08, "soft-light") });

    // ═════════════ 430 · los dos de perfil entre burbujas ═════════════
    plano(430, 452, d => {
      rect(lineal(0, 0, W, H, "#1c5bc5", "#2c48a8"));
      k.trama("#0b2060", .3, 9, 1.4);
      const cs = ["#ff8a2a", "#a8ff3a", "#ffffff", "#ff6aa0"];
      for (let i = 0; i < 16; i++) { const r = 18 + azar(i) * 60, x = azar(i * 3) * W + sin(F * .05 + i) * 10, y = azar(i * 5) * H - d * 2; oval(x, y, r, r, radial(x - r * .3, y - r * .3, 1, r, "#ffffff", cs[i % 4], k.mezclaColor(cs[i % 4], "#000000", .3)), rgba("#000000", .25), 1.5); }
      const z = 1 + d * .003;
      sitio(480, 270, z); g.translate(-480, -270);
      rect(k.ropa("prota"), 520, 340, 500, 300);
      ruta("M520 340 C600 300 760 300 960 330 L960 360 C760 340 620 340 520 380Z", rgba("#ffffff", .25));
      k.cara("prota", 690, 210, 17, { tq: true, flip: true, sombraAla: .6, labios: .4 });
      k.cara("pug", 210, 330, 14, { tq: true, flip: true });
      fin();
    }, { grano: .05, vineta: [.15, "#0b1440"] });

    // ═════════════ 452 · de espaldas, lanzando ═════════════
    plano(452, 462, d => {
      rect(radial(480, 300, 20, 600, "#2a6ae8", "#1848a8", "#0a1f60"));
      for (let i = 0; i < 70; i++) k.destellito(azar(i) * W, azar(i * 3) * H, 2 + azar(i * 5) * 5, i % 5 ? "#ffffff" : "#a8ff3a", F * .1 + i);
      const lev = suave(d / 8);
      k.persona("prota", 480, 900, 640, [-26, -26, -34, -44, 26, -40 - lev * 20, 40, -70 - lev * 20], { dir: "up", giro: -.08 });
      k.pelota(480 + 40 * 6.4, 900 - 35 * 6.4 - (70 + lev * 20) * 6.4, 34, F * .5, { aura: 1.4 });
    }, { grano: .05, vineta: [.5, "#05081c"] });

    // ═════════════ 462 · la pose con la bola (fondo pop) ═════════════
    plano(462, 486, d => {
      if (d < 18) {
        rect("#e9852e");
        rect("#bc1162", 0, 0, 90, H); rect("#bc1162", W - 120, 0, 120, H);
        rect(lineal(0, 0, 0, H, "#2c7ae8", "#1c4fb0"), 120, 0, 700, H);
        k.burbujas(10, 9, "#ffffff", 1, .9, 2);
        k.trama("#1b0a40", .25, 8, 1.3);
        const e = 1 + d * .006;
        sitio(480, 270, e); g.translate(-480, -270);
        k.persona("prota", 470, 900, 720, [-30, -20, -14, 6, 30, -30, 52, -46], { labios: 1, cabeza: -.08, giro: .04 });
        k.pelota(470 + 52 * 7.2 + 18, 900 - 35 * 7.2 - 46 * 7.2, 56, F * .4, { aura: 1.6 });
        fin();
        if (d > 11) for (let i = 0; i < 3; i++) {
          const p = [W, 120 + i * 90]; let x = W, y = p[1];
          for (let j = 0; j < 8; j++) { x -= 50; y += (azar(i * 9 + j + floor(F)) - .5) * 60; p.push(x, y); }
          pol(p, null, "#fff6a0", 5); pol(p, null, "#ffffff", 2);
        }
      } else {
        rect("#e9852e"); rect("#764954", 0, 380, W, 160);
        k.velocidad(480, 300, 260, rgba("#fff0c0", .35), 50, 1, 12);
        k.cara("prota", 480, 300, 25, { sombraAla: .5, labios: .5 });
      }
    }, { grano: .05, vineta: [.12, "#241423"] });

    // ═════════════ 486 · la bola sale disparada en espiral ═════════════
    plano(486, 503, (d, t) => {
      anillosColor(480, 270, ["#ea8237", "#df62a2", "#ecb86d", "#c21866", "#ea8237", "#f0dea2", "#c21866"], 90, d * .01);
      capa(null, .6, () => k.persona("prota", 760, 640, 420, [-26, -20, -40, -30, 30, -30, 56, -36], { labios: 1, giro: -.1 }));
      const x = mezcla(170, 760, sale(t)), y = mezcla(160, 300, sale(t));
      for (let i = 0; i < 10; i++) {
        const u = i / 10, px = mezcla(60, x, u), py = mezcla(110, y, u);
        oval(px, py, 40 + u * 40, 16 + u * 20, null, rgba(i % 2 ? "#fff8c0" : "#ffe14a", .9), 3, -.4 + F * .2 + i);
      }
      k.pelota(x, y, 70, F * .7, { aura: 1.5 });
      k.velocidad(x, y, 120, rgba("#fffbe0", .4), 30, 1, 21);
    }, { grano: .05, vineta: [.15, "#7b2050"], extra: () => k.brillo(.3, 8) });

    // ═════════════ 503 · la película de Muybridge ═════════════
    plano(503, 552, d => {
      const tem = [(azar(floor(F)) - .5) * 3, (azar(floor(F) + 1) - .5) * 3];
      sitio(tem[0], tem[1]);
      rect(radial(480, 270, 60, 620, "#d8d6d8", "#b0aeb0", "#7a777a"));
      for (let fila = 0; fila < 3; fila++) {
        const y = 175 + fila * 170, dx = -d * (2 + fila) + fila * 120;
        pol([0, y + 4, W, y + 4], null, rgba("#5c5a5c", .5), 1.5);
        for (let i = -1; i < 4; i++) {
          const x = ((i * 330 + dx) % 1320 + 1320) % 1320 - 180;
          k.jinete(["prota", "pug", "jp"][(i + fila + 3) % 3], x, y, .95, galope(i * .23 + fila * .4, 1.2), { tinte: "#131113", alto: 60 });
        }
      }
      fin();
      if (d < 8) k.burbujas(60, 3, "#ffffff", 0, (8 - d) / 8, .3);
    }, {
      grano: .22, vineta: [.85, "#0a0a0a"],
      extra: () => { k.gris(1); k.pelicula(); k.fundido("#ffffff", azar(floor(F)) * .06); k.filtro("contrast(1.15)", 1); },
    });

    // ═════════════ 552 · a través de los binoculares ═════════════
    plano(552, 562, d => {
      rect("#050405");
      k.recorte(() => { g.arc(310, 270, 230, 0, TAU); g.moveTo(880, 270); g.arc(650, 270, 230, 0, TAU); }, () => {
        rect(lineal(0, 0, 0, H, "#a8b1c8", "#677491", "#2d2d3b"));
        for (let i = 0; i < 6; i++) k.jinete(i % 2 ? "pug" : "prota", ((i * 220 - d * 14) % 1100 + 1100) % 1100 - 100, 300 + (i % 3) * 70, .9, galope(i * .3), { tinte: "#1b1f2c", alto: 60 });
        k.destello(560, 470, 70, "#ffffff", .9);
        rect(radial(480, 270, 120, 340, rgba("#000000", 0), rgba("#000000", .65)));
      });
      for (const x of [310, 650]) { oval(x, 270, 232, 232, null, "#2d2d3b", 14); oval(x, 270, 238, 238, null, "#110c0e", 6); }
    }, { grano: .1, vineta: [.4, "#000000"], extra: () => k.tono("#9fb0d8", .35, "color") });

    // ═════════════ 562 · la mano sobre los binoculares ═════════════
    plano(562, 568, d => {
      rect(radial(480, 300, 40, 600, "#412d2c", "#251818", "#040203"));
      sitio(470, 330 - d * 2, 1, -.12);
      ruta("M-260 120 C-300 0 -200 -120 -40 -140 L240 -150 C320 -140 340 40 300 140 C200 200 -200 210 -260 120Z", "#120c0c", tinta, 3);
      ruta("M-200 -60 L260 -80", null, rgba("#ffffff", .15), 8);
      fin();
      k.mano(470, 260 - d * 2, 3.4, PI + .15, k.piel("brandon"), { cierra: .75 });
    }, { grano: .08, vineta: [.85, "#000000"] });

    // ═════════════ 568 · el tren: Brandon y JP en la ventanilla ═════════════
    plano(568, 598, (d, t) => tren(t * .04), { grano: .06, vineta: [.55, "#120804"] });
    plano(598, 624, (d, t) => {
      tren(.05 + t * .03);
      k.tono("#2f5a4d", .9, "multiply");
      capa("screen", .5, () => rect(lineal(0, 0, W, H, "#0a2a28", "#8ca78f", "#0a2a28")));
      for (let i = 0; i < 4; i++) { const x = ((i * 300 + d * 8) % 1400) - 200; pol([x, 0, x + 80, 0, x - 120, H, x - 200, H], rgba("#c8e8dc", .1)); }
      ruta("M18 18 H942 V522 H18Z M40 40 V500 H920 V40Z", "#6f8974", "#1a2723", 3);
      rect(radial(480, 270, 200, 560, rgba("#c8e0d0", 0), rgba("#c8e0d0", .18)));
      k.fundido("#000000", (d - 18) / 8);
    }, { grano: .07, vineta: [.3, "#0b1612"], extra: () => k.filtro("blur(1.2px)", .5) });
    plano(624, 630, d => {
      rect("#18110a");
      for (let i = 0; i < 6; i++) oval(((i * 180 - d * 160) % 1300 + 1300) % 1300 - 200, 270 + (azar(i) - .5) * 200, 220, 260, rgba(i % 2 ? "#59482e" : "#705b3a", .8));
    }, { grano: .08, vineta: [.6, "#000000"], extra: () => k.filtro("blur(8px)", 1) });

    // ═════════════ 630 · el pelotón visto desde arriba ═════════════
    function desdeArriba(x, y, e, fase, cRopa, cCaballo, nombre) {
      sitio(x, y, e);
      const p = fase * TAU;
      for (const [lx, ly, o] of [[-6, -14, 0], [6, -14, PI], [-6, 14, 1.2], [6, 14, PI + 1.2]]) pol([lx, ly, lx + sin(p + o) * 2, ly + cos(p + o) * 9], null, "#3a2416", 3);
      oval(0, 0, 9, 21, cCaballo, tinta, 1); oval(0, -26, 4.5, 8, cCaballo, tinta, 1);
      curva([0, 20, sin(p) * 3, 28, sin(p + 1) * 5, 34], "#2a160c", 3);
      oval(0, 0, 8, 6, cRopa, tinta, 1);
      if (nombre === "prota") oval(0, -2, 8.5, 8.5, "#e0d3ab", tinta, 1);
      else if (nombre === "pug") oval(0, -2, 6, 6, "#fff9e7", tinta, 1);
      else oval(0, -2, 4.4, 4.4, k.pelo(nombre || "jp"), tinta, 1);
      fin();
    }
    plano(630, 646, d => {
      rect(lineal(0, 0, 0, H, "#b19555", "#caae69", "#d8c387"));
      for (let i = 0; i < 80; i++) oval(azar(i) * W, (azar(i * 3) * H + d * 6) % H, 3, 1.6, rgba("#785d2f", .5));
      const nombres = ["prota", "pug", "jp", "brandon"];
      for (let i = 0; i < 34; i++) {
        const x = azar(i) * 900 + 30, y = ((azar(i * 3) * 700 - d * (5 + azar(i) * 3)) % 700 + 700) % 700 - 60, e = .9 + y / H * .9;
        desdeArriba(x, y, e, galope(azar(i)), ["#d8434c", "#2a7fd8", "#e8d23a", "#7c3cc6", "#f0f0f0"][i % 5], i % 3 ? "#7a4526" : "#3a2a2c", i < 4 ? nombres[i] : null);
      }
      polvo(900, 260, 260, .8, "#e8d6a6");
    }, { grano: .06, vineta: [.25, "#4f3c23"], extra: () => k.tono("#ffe0a0", .12, "soft-light") });

    // ═════════════ 646 · entre los caballos, dentro de la polvareda ═════════════
    plano(646, 720, d => {
      desierto(300, "#c9ebe6", "#e3d2a7", -d * 3);
      const bot = sin(F * .5) * 3;
      sitio(0, bot);
      for (let i = 0; i < 8; i++) k.mini(120 + i * 105 + sin(i) * 20, 330, 1.5, galope(i * .3), ["#e8d23a", "#2a7fd8", "#d8434c"][i % 3], "#6b4528", "#f0c9a0", 1);
      k.jineteAtras("brandon", 640 + sin(d * .05) * 20, 400, 1.25, galope(.2), { capa: "bayo" });
      k.jineteAtras("jp", 790, 450, 1.8, galope(.5), { capa: "oscuro" });
      k.jineteAtras("pug", 280 - d * .6, 500, 2.4, galope(.7), { capa: "blanco" });
      k.jineteAtras("prota", 520 + sin(d * .04) * 40, 600, 3.3, galope(), { capa: "cafe" });
      fin();
      capa("screen", .45, () => rect(lineal(0, 0, 0, H, "#d8c89a", "#c8b17e", "#ad945d")));
      for (let i = 0; i < 26; i++) {                               // terrones y piedritas volando
        const u = (F * .03 + azar(i)) % 1, x = mezcla(azar(i) * W, azar(i * 3) * W, u), y = mezcla(500, 100, u) + azar(i * 5) * 80;
        sitio(x, y, 1, F * .2 + i); pol([-6, -3, 6, -4, 4, 4, -5, 3], "#5e4c29"); fin();
      }
      nubePolvo(500, .45, 4, "#d8c08a");
      for (const [a0, a1, x0, x1] of [[0, 16, 1000, -300], [56, 74, -250, 1100]]) if (d > a0 && d < a1) {
        const u = (d - a0) / (a1 - a0);
        capa(null, .9, () => k.caballo(mezcla(x0, x1, u), 700, 6, galope(), { tinte: "#6b5530", dir: x1 > x0 ? 1 : -1 }));
      }
    }, { grano: .07, vineta: [.25, "#5e4c29"], extra: () => k.filtro("blur(.8px) saturate(.9)", .6) });

    // ═════════════ 720 · al galope, de perfil ═════════════
    function galopeLateral(d, glitch = 0) {
      desierto(260, "#a9dadf", "#e4cd8b", -d * 20);
      franjasVelocidad(-d * 40, 300);
      nubePolvo(400, .4, 6, "#e4cd8b");
      k.jinete("jp", 140 + d * 2, 400, 1.5, galope(.4), { capa: "oscuro" });
      k.jinete("pug", 780 - d * 1.2, 440, 1.9, galope(.15), { capa: "blanco" });
      k.jinete("prota", 430 + sin(d * .1) * 10, 500, 2.6, galope(), { capa: "cafe", labios: 1 });
      polvo(300, 500, 120, .5); polvo(700, 470, 100, .4);
    }
    plano(720, 738, d => galopeLateral(d), { grano: .06, vineta: [.15, "#3f321e"] });
    plano(738, 758, d => {
      galopeLateral(d + 18, 1);
      const u = d / 20;
      k.tono(u < .5 ? "#da749e" : "#bc66b8", .55 + u * .3, "color");
      k.tono("#e291b9", .35, "screen");
      for (let i = 0; i < 6; i++) { const y = azar(i + floor(F / 2)) * H; rect(rgba(i % 2 ? "#bde3e3" : "#ff4fa0", .55), 0, y, W, 2 + azar(i) * 6); }
    }, { grano: .06, vineta: [.15, "#5a1840"], extra: () => { k.separar(4 + (F - 738) * .6); k.cortes(12, 30 + (F - 738) * 3, floor(F / 2)); } });

    // ═════════════ 758 · el mural de todos los corredores ═════════════
    plano(758, 776, d => {
      const cs = ["#60a0a3", "#bbdcdb", "#e2b399", "#d39458", "#984d45", "#fff3c4", "#e2b399", "#60a0a3", "#d39458", "#bbdcdb", "#ff8ab0", "#fff3c4"];
      for (let i = 0; i < 18; i++) rect(cs[i % cs.length], 0, i * 30 - (d * 2) % 30, W, 31);
      for (let i = 0; i < 30; i++) k.destellito(azar(i) * W, azar(i * 3) * H, 4 + azar(i * 7) * 10, "#ffffff", F * .2 + i);
      sitio(480, 270, 1 + d * .004); g.translate(-480, -270);
      k.jinete("prota", 700, 330, 1.6, galope(.6), { capa: "cafe", dir: -1, labios: 1 });
      k.jinete("pug", 860, 450, 1.9, galope(.2), { capa: "blanco", dir: -1 });
      k.jinete("jp", 560, 560, 2.7, galope(.4), { capa: "oscuro", dir: -1, manta: "#6b2fa0" });
      k.persona("brandon", 200, 880, 760, [-8, -10, 5, -27, 14, -10, 9, -27], { tq: true, cabeza: .1, frente: true });
      fin();
      k.trama("#39212d", .2, 8, 1.2);
    }, { grano: .05, vineta: [.12, "#39212d"] });

    // ═════════════ 776 · el rancho ═════════════
    function rancho(dx = 0) {
      rect(lineal(0, 0, 0, 260, "#3d5aa8", "#4b68ae", "#9db6dd", "#dee0c8"), 0, 0, W, 262);
      k.nube(200 + dx, 220, 1.1, 51, { luz: "#fffbea", sombra: "#d8d0b0", borde: "#8a8aa8", ancho: 300 });
      k.nube(720 + dx, 200, .9, 57, { luz: "#fffbea", sombra: "#d8d0b0", borde: "#8a8aa8", ancho: 260 });
      k.monte(270, [0, 20, 240, 40, 520, 14, 760, 36, 960, 20], "#b8bf89", rgba("#000000", .1));
      rect(lineal(0, 270, 0, H, "#b0a060", "#a1894b", "#6c5433"), 0, 270, W, H - 270);
      for (let i = 0; i < 40; i++) oval(azar(i) * W, 300 + azar(i * 3) * 240, 10 + azar(i) * 24, 3 + azar(i) * 6, rgba(i % 3 ? "#6c5433" : "#7aa03a", .6));
      for (let i = 0; i < 12; i++) {                                  // cerca de madera
        const x = 30 + i * 80 + dx * .6, h = 70 + (i > 8 ? (i - 8) * 30 : 0);
        pol([x, 330, x, 330 - h], null, tinta, 12); pol([x, 330, x, 330 - h], null, "#7a5a36", 8);
      }
      for (const y of [285, 305]) { pol([0, y, 700, y - 4, 960, y + 30], null, tinta, 12); pol([0, y, 700, y - 4, 960, y + 30], null, "#9a7444", 8); }
      sitio(820 + dx * .8, 270);
      pol([0, 0, -6, -120, 6, -120, 4, 0], "#5a3a22", tinta, 2);
      for (let i = 0; i < 9; i++) oval(-40 + azar(i) * 90, -130 - azar(i * 3) * 70, 34, 22, i % 2 ? "#5e8a2e" : "#80a840", tinta, 1.5);
      fin();
    }
    plano(776, 795, d => {
      rancho(-d * .5);
      sitio(480, 300, 1 + d * .006); g.translate(-480, -300);
      k.persona("brandon", 470, 470, 250, "firme", { tq: true, flip: true });
      fin();
    }, { grano: .06, vineta: [.2, "#322619"] });
    plano(795, 818, d => {
      rancho(-12); k.filtro("blur(5px)", 1);
      sitio(480, 290 + sin(d * .3) * 2, 21);
      k.cara("brandon", 0, 0, 1, {});
      ruta("M-4.4 3.4 Q0 8.6 4.4 3.4 Q0 4.6 -4.4 3.4Z", "#ffffff", tinta, .35);
      for (let x = -3; x <= 3; x += 1.5) pol([x, 3.9, x * .9, 6.4], null, rgba(tinta, .5), .2);
      fin();
    }, { grano: .05, vineta: [.15, "#291b12"] });

    // ═════════════ 818 · la galaxia sobre el desierto nevado ═════════════
    plano(818, 854, d => {
      const sube = d * .7;
      rect(lineal(0, 0, 0, H, "#0e081e", "#22144a", "#323380", "#3546ac"));
      for (let i = 0; i < 260; i++) { const tw = .5 + .5 * sin(F * .2 + i); oval(azar(i) * W, azar(i * 3) * H * .8 + sube * .3, .6 + azar(i * 5) * 1.4, .6 + azar(i * 5) * 1.4, rgba("#ffffff", .3 + .7 * tw * azar(i * 7))); }
      sitio(700, 110 + sube * .3, 1, -.45);
      capa("lighter", 1, () => {
        oval(0, 0, 260, 70, radial(0, 0, 0, 260, "rgba(170,190,255,.55)", "rgba(110,120,230,.2)", "rgba(80,80,200,0)"));
        oval(0, 0, 90, 30, radial(0, 0, 0, 90, "rgba(255,255,255,.95)", "rgba(200,220,255,.4)", "rgba(200,220,255,0)"));
        for (let i = 0; i < 160; i++) { const a = i * .25 + F * .002, r = 20 + i * 1.4; oval(cos(a) * r, sin(a) * r * .28, 1.2, 1.2, rgba("#e0e8ff", .6)); }
      });
      fin();
      if (d > 20 && d < 30) { const u = (d - 20) / 10; pol([300 + u * 200, 60 + u * 60, 300 + u * 200 - 60, 60 + u * 60 - 18], null, rgba("#ffffff", 1 - u), 2); }
      sitio(0, sube);
      ruta("M0 440 C200 420 380 470 560 455 C700 445 860 400 960 420 V540 H0Z", lineal(0, 400, 0, 540, "#aab2d9", "#6971ab"));
      k.cactus(200, 520, 3.4, "#160f34", "#3a3a8a");
      k.cactus(880, 470, 1.2, "#160f34");
      k.jineteAtras("prota", 465, 470, .55, galope(0, .4), { capa: "oscuro" });
      k.jineteAtras("pug", 505, 468, .55, galope(.5, .4), { capa: "gris" });
      fin();
    }, { grano: .06, vineta: [.4, "#0e081e"] });

    // ═════════════ 854 · el caracol y los cascos en el agua ═════════════
    plano(854, 892, d => {
      rect(lineal(0, 0, 0, H, "#d4eef1", "#b0d4d8", "#8aafab"));
      for (let i = 0; i < 12; i++) oval(azar(i) * W, 120 + azar(i * 3) * 160, 80 + azar(i) * 80, 50, rgba(i % 2 ? "#648b86" : "#45615c", .5));
      rect(lineal(0, 330, 0, H, "#b0d4d8", "#648b86", "#1d2c2d"), 0, 330, W, 210);
      k.filtro("blur(6px)", 1);
      for (let i = 0; i < 2; i++) {                                // las dos manos del caballo
        const sube = i ? max(0, sin((d - 6) / 22 * PI)) * 60 : max(0, sin((d - 22) / 18 * PI)) * 40;
        const x = 560 + i * 170, y = 430 - sube;
        k.hueso([x - 30, -40, x, 200, x - 4, y - 40], "#e9e6df", 44, tinta, 5);
        pol([x - 30, y - 40, x + 24, y - 40, x + 30, y + 10, x - 34, y + 10], "#1b1416", tinta, 4);
        if (!sube) { oval(x, y + 14, 70, 14, null, rgba("#ffffff", .7), 3); oval(x, y + 14, 110, 22, null, rgba("#ffffff", .35), 2); }
      }
      if (d > 20 && d < 30) for (let i = 0; i < 20; i++) { const u = (d - 20) / 10; oval(730 + (azar(i) - .5) * 200 * u, 440 - sin(azar(i * 3) * PI) * 120 * u + u * u * 80, 4, 4, rgba("#ffffff", 1 - u)); }
      sitio(150, 470);
      pol([-200, 60, 260, -20], null, "#4a3a22", 16);
      oval(60, 2, 58, 16, "#8a8a7a", tinta, 3);
      pol([100, -4, 116, -30, 124, -28], null, "#8a8a7a", 5);
      for (let i = 0; i < 5; i++) oval(20, -30 + i * 2, 48 - i * 9, 46 - i * 9, ["#e0b060", "#9ac0b0", "#d87050", "#6a8aa8", "#f0d890"][i], tinta, 3);
      fin();
    }, { grano: .05, vineta: [.3, "#1d2c2d"] });

    // ═════════════ 892 · girasoles ═════════════
    plano(892, 933, d => {
      rect(lineal(0, 0, 0, 380, "#18286a", "#22357d", "#8dade8"));
      k.nube(620 - d, 120, 1, 61, { luz: "#ffffff", sombra: "#c0d0f0", borde: "#5a7ac8", ancho: 260 });
      k.nube(900 - d, 200, .8, 67, { luz: "#ffffff", sombra: "#c0d0f0", borde: "#5a7ac8", ancho: 200 });
      sitio(-d * 1.2, 0);
      for (let i = 0; i < 18; i++) k.girasol(300 + i * 60, 400 + azar(i) * 30, .45 + azar(i) * .2, sin(F * .04 + i) * .05);
      for (let i = 0; i < 6; i++) pol([220 + i * 120, 540, 240 + i * 120, 320, 260 + i * 120, 540], "#3f6b1f", tinta, 2);
      for (let i = 0; i < 8; i++) k.girasol(420 + i * 110, 360 + azar(i * 3) * 60, .9 + azar(i) * .3, sin(F * .05 + i) * .06);
      ruta("M760 540 C820 300 960 240 1000 200 L1000 540Z", "#2e5a1a", tinta, 3);
      ruta("M840 380 C900 300 980 260 1040 250", null, "#6aa83a", 4);
      k.girasol(210, 340, 2.6, -.12 + sin(F * .05) * .03);
      ruta("M100 540 C120 470 180 430 200 400 L230 410 C200 450 170 490 160 540Z", "#3f6b1f", tinta, 3);
      fin();
    }, { grano: .05, vineta: [.25, "#18130a"] });

    // ═════════════ 933 · pradera bajo la tormenta, mariposa ═════════════
    plano(933, 978, d => {
      rect(lineal(0, 0, 0, 330, "#5c7a78", "#74c4c3", "#c6dbcc"));
      for (let i = 0; i < 9; i++) k.nube(azar(i) * 1100 - 60, 40 + azar(i * 3) * 160, .8 + azar(i * 5) * .7, 70 + i, { luz: "#c6dbcc", sombra: "#56706a", borde: null, ancho: 260, alto: .6 });
      k.rayosDios(260, -60, 1.1, .8, 600, 10, "#fffbe8", .32);
      k.monte(330, [0, 10, 300, 24, 600, 8, 960, 20], "#66988f");
      rect(lineal(0, 330, 0, H, "#a1bb75", "#55755b", "#2c442a"), 0, 330, W, 210);
      k.jinete("prota", 700 - d * .6, 350, .38, galope(0, .4), { dir: -1, capa: "cafe" });
      k.jinete("pug", 760 - d * .6, 352, .38, galope(.5, .4), { dir: -1, capa: "blanco" });
      for (let i = 0; i < 40; i++) { const x = azar(i) * 300 - 40, s = sin(F * .06 + i) * 8; pol([x, 540, x + s + 10, 380 - azar(i * 3) * 120, x + 14, 540], i % 2 ? "#2c442a" : "#4f7a3a"); }
      const sube = max(0, d - 36) * 14;
      k.mariposa(170 + sube * .4, 120 - sube, 1.6, F * .5);
    }, { grano: .05, vineta: [.45, "#1c2c1a"] });

    // ═════════════ 978 · botas sobre la mandolina, agua negra ═════════════
    plano(978, 1020, d => {
      rect(radial(480, 360, 20, 620, "#2a2a3a", "#191c27", "#07070c"));
      for (let i = 0; i < 6; i++) { const r = ((d * 6 + i * 70) % 420); oval(430, 430, r * 1.6, r * .4, null, rgba("#776d86", .5 * (1 - r / 420)), 2); }
      const tilt = d > 16 && d < 26 ? sin((d - 16) / 10 * PI) * .35 : 0;
      sitio(430, 430, 1, -.06 + tilt);
      oval(0, 0, 150, 60, radial(-40, -20, 10, 160, "#f0c070", "#c06a20", "#6a2a10"), tinta, 3);
      oval(0, 0, 150, 60, null, "#d8ba5d", 2);
      oval(-10, -6, 26, 12, "#1a0c06", "#d8ba5d", 3);
      pol([140, -8, 520, -30, 520, -10, 140, 8], "#3a2418", tinta, 2);
      for (let i = 0; i < 4; i++) pol([-80, -6 + i * 4, 520, -24 + i * 4], null, rgba("#ffffff", .5), .8);
      fin();
      const baja = d < 12 ? (12 - d) * 22 : d > 28 && d < 36 ? sin((d - 28) / 8 * PI) * 60 : 0;
      k.pierna(380, 400 - baja, 1, .04, "#7a5a9a", "#5b3f78");
      k.pierna(520, 380 - baja * 1.3 - (d > 30 ? 40 : 0), .95, -.05, "#7a5a9a", "#5b3f78");
      if (d > 16 && d < 26) for (let i = 0; i < 16; i++) { const u = (d - 16) / 10; oval(470 + (azar(i) - .5) * 300 * u, 430 - sin(azar(i * 3) * PI) * 100 * u, 3, 3, rgba("#cec1ca", 1 - u)); }
    }, { grano: .07, vineta: [.65, "#000000"], extra: () => k.tono("#6070a0", .25, "color") });

    // ═════════════ 1020 · el remolino y la bola ═════════════
    plano(1020, 1080, d => {
      rect(radial(480, 300, 0, 620, "#36405a", "#232a42", "#0b0d18"));
      sitio(480, 300, 1, 0, .72);
      for (let i = 0; i < 46; i++) {
        const r = 20 + i * 14, a = F * .07 * (1 + 20 / r) + azar(i) * TAU, l = .8 + azar(i * 3) * 1.6;
        g.beginPath(); g.arc(0, 0, r, a, a + l); g.strokeStyle = rgba(i % 3 ? "#9faac1" : "#dfe6f4", .35 + azar(i * 5) * .5); g.lineWidth = 3 + azar(i * 7) * 12; g.lineCap = "round"; g.stroke();
      }
      fin();
      const b = claves([[0, 560, 250, 14], [6, 590, 300, 70], [18, 610, 330, 110], [24, 130, 320, 120], [30, 380, -40, 90], [36, 520, 300, 0], [42, 380, 80, 60], [48, 560, 300, 40], [54, 600, 320, 80], [60, 620, 330, 90]], d);
      if (b[2] > 4) k.pelota(b[0], b[1], b[2], F * .5, { aura: 1.3 });
      for (let i = 0; i < 40; i++) { const a = azar(i) * TAU + F * .1, r = 40 + azar(i * 3) * 400; oval(480 + cos(a) * r, 300 + sin(a) * r * .7, 1.5, 1.5, rgba("#ffffff", .7)); }
      if (d > 52) k.destello(600, 320, 60, "#d8ffb0", (d - 52) / 8);
    }, { grano: .06, vineta: [.55, "#050610"], extra: () => k.filtro("blur(1px)", .4) });
    plano(1080, 1092, d => {
      rect("#dde4f4");
      for (let i = 0; i < 30; i++) { const r = 40 + azar(i) * 120; oval(azar(i * 3) * W, azar(i * 5) * H + d * 4, r, r * .8, "#ffffff", rgba("#7d88a0", .6), 3); }
      if (d > 5) capa(null, (d - 5) / 4, () => k.persona("pug", 480, 380, 200, [-20, -50, -26, -70, 20, -50, 26, -70], { tinte: "#232b4e", giro: .3 }));
    }, { grano: .05, vineta: [.25, "#232b4e"] });

    // ═════════════ 1092 · cayendo bajo el agua ═════════════
    plano(1092, 1140, d => {
      rect(lineal(0, 0, 0, H, "#8796bd", "#484c66", "#0e111c"));
      k.rayosDios(480, -100, PI / 2, .9, 700, 12, "#bfd0e9", .25);
      sitio(480, 270, 1 + d * .004); g.translate(-480, -270 - d * 1.2);
      k.persona("brandon", 470, 300, 300, [-26, -40, -40, -60, 26, -40, 34, -70], { giro: 2.6, tq: true });
      k.persona("jp", 260, 520, 260, [-20, -30, -40, -40, 22, -30, 40, -50], { giro: -.5 });
      k.persona("pug", 690, 560, 280, [-24, -40, -30, -66, 24, -40, 30, -66], { giro: .4 });
      fin();
      for (const l of [-1, 1]) {                                        // las paredes oscuras del remolino
        sitio(l < 0 ? 0 : W, 0); g.scale(l < 0 ? 1 : -1, 1);
        for (let i = 0; i < 5; i++) ruta("M0 " + (i * 120 - 60) + " C" + (90 + sin(F * .05 + i) * 30) + " " + (i * 120) + " " + (60 + i * 6) + " " + (i * 120 + 80) + " 0 " + (i * 120 + 150) + "Z", "#0e111c");
        fin();
      }
      k.burbujas(30, 11, "#bfd0e9", 3, .8, 1.2);
      if (d > 34) capa("lighter", (d - 34) / 14, () => { for (let i = 0; i < 30; i++) oval(480 + (azar(i) - .5) * 120, 470 + (azar(i * 3) - .5) * 90, 6 + azar(i) * 10, 6 + azar(i) * 10, rgba("#ffffff", .8)); });
    }, { grano: .06, vineta: [.4, "#05060c"], extra: () => { k.tono("#3a4a8a", .45, "color"); k.tono("#8796bd", .25, "multiply"); } });
    plano(1140, 1196, d => {
      rect(radial(480, 100, 0, 620, "#1b202e", "#090910", "#020203"));
      for (let i = 0; i < 20; i++) { const u = (F * .01 + azar(i)) % 1; oval(470 + (azar(i * 3) - .5) * 40 + sin(F * .1 + i) * 6, 200 + d * 1.3 - u * 300, 2 + azar(i) * 5, 2 + azar(i) * 5, null, rgba("#9fb0d8", .7 * (1 - u)), 1); }
      k.persona("pug", 480 + sin(d * .05) * 30, 160 + d * 1.3, 200, [-18, -44, -24, -66, 18, -44, 26, -64], { giro: PI - .2 + d * .004 });
      if (d > 44) k.destello(780, 520, 50, "#ffcf70", (d - 44) / 12);
    }, { grano: .08, vineta: [.6, "#000000"], extra: () => k.tono("#30406a", .5, "color") });

    // ═════════════ 1196 · el destello dorado: alcanzar la bola ═════════════
    plano(1196, 1260, d => {
      sitio(480, 270, 1.1, -.08 + d * .002); g.translate(-480, -270);
      rect(radial(540, 200, 0, 700, "#fffbe0", "#f7f0c4", "#dec093", "#d29b56", "#8a6b3e"), -100, -100, W + 200, H + 200);
      for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(540, 200, 80 + i * 70 + (F * 2) % 70, 0, TAU); g.strokeStyle = rgba(i % 2 ? "#e98a4a" : "#fff0c0", .35); g.lineWidth = 14; g.stroke(); }
      k.rayosDios(540, 200, 0, TAU, 900, 30, "#ffffff", .3);
      const alc = suave((d - 50) / 14);
      k.persona("pug", mezcla(330, 380, alc), mezcla(720, 640, alc), 520, [-24, -30, -34, -40, 24, -50, 70, -94], { giro: .35, tq: true, cabeza: -.2 });
      k.pelota(540, 200, mezcla(36, 120, entra((d - 52) / 12)), F * .2, { aura: 1.8, colores: ["#9ad84a", "#4f8a1f", "#1f4a10", "#0a2006"] });
      fin();
    }, { grano: .05, vineta: [.2, "#4c3d28"], extra: () => k.brillo(.45, 14) });
    plano(1260, 1272, d => {
      rect("#201616");
      oval(480 + d * 10, 280, 300, 220, rgba("#3e302d", .9));
      oval(300 - d * 8, 330, 200, 160, rgba("#4a3a38", .7));
    }, { grano: .08, vineta: [.7, "#000000"], extra: () => k.filtro("blur(10px)", 1) });

    // ═════════════ 1272 · café al amanecer ═════════════
    plano(1272, 1302, d => {
      rect(lineal(0, 0, W, H, "#352b38", "#493f61", "#a86347", "#e47e44"));
      const tz = d < 12;
      sitio(tz ? 440 : 560, tz ? 290 : 330, tz ? 1.4 : 1, tz ? 0 : -.2);
      if (!tz) { k.mano(-30, 60, 2.2, .3, k.piel("pug"), { cierra: .8, manga: "#493f61" }); for (let i = 0; i < 10; i++) k.estrella(-60 + azar(i) * 90, 160 + azar(i * 3) * 80, 5, "#fff0a0"); }
      oval(0, 0, 130, tz ? 130 : 70, "#16141b", tinta, 4);
      oval(0, 0, 112, tz ? 112 : 58, "#5a3220");
      sitio(0, 0, 1, 0, tz ? 1 : .52);
      for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(0, 0, 18 + i * 13, F * .2 + i, F * .2 + i + 2.2); g.strokeStyle = rgba("#c89070", .7); g.lineWidth = 6; g.stroke(); }
      fin();
      pol([110, -20, 170, -40, 170, 20, 110, 20], null, "#16141b", 14);
      fin();
      curva([700, -20, 640, 120, tz ? 450 : 565, tz ? 280 : 320], "#4a2412", 14);
      curva([700, -20, 640, 120, tz ? 450 : 565, tz ? 280 : 320], "#7a4426", 7);
      ruta("M640 -40 L900 -60 L860 80 L700 40Z", "#24202c", tinta, 3);
    }, { grano: .06, vineta: [.4, "#16141b"] });
    plano(1302, 1320, d => {
      rect(lineal(0, 0, W, 0, "#0b0815", "#201929", "#353046", "#6d4a40"));
      capa("lighter", .4, () => oval(900, 300, 360, 400, radial(900, 300, 0, 400, "rgba(228,126,68,.8)", "rgba(228,126,68,0)")));
      k.persona("pug", 260, 640, 330, [-24, -14, -6, -6, 22, -20, 30, -36], { tq: true, baja: 12 });
      capa(null, .9, () => k.persona("prota", 790, 980, 900, [-30, -30, -60, -40, 30, -20, 20, 10], { flip: true, dir: "up" }));
      k.tono("#201929", .25, "multiply");
    }, { grano: .07, vineta: [.55, "#05030a"] });

    // ═════════════ 1320 · la fogata y el amanecer ═════════════
    plano(1320, 1423, d => campamento(suave((F - 1388) / 18)), {
      grano: .07, vineta: [.5, "#05030a"],
      extra: () => { const u = suave((F - 1388) / 18); k.tono("#141329", .25 * (1 - u), "multiply"); if (u > 0) k.tono("#ffd0c0", .15 * u, "screen"); },
    });

    // ═════════════ 1423 · las dos miradas ═════════════
    plano(1423, 1430, d => {
      rect("#b49b6b");
      k.velocidad(480, 300, 200, rgba("#e5dec4", .45), 40, 1, 31);
      for (let i = 0; i < 9; i++) { const y = 60 + i * 50, on = sin(F * .3 + i) * 20; curva([-20, y, 300, y - 30 + on, 600, y + on, 980, y - 40], k.pelo("prota"), 10); }
      k.cara("prota", 480, 310, 25, { sombraAla: .4, labios: .7, giro: -.05 });
    }, { grano: .05, vineta: [.25, "#23112c"], extra: () => k.tono("#ffd890", .18, "soft-light") });
    plano(1430, 1437, d => {
      rect("#fbfaf0");
      sitio(560, 60); ruta("M-40 0 C-40 -50 40 -50 40 0 L28 0 C28 -34 -28 -34 -28 0Z", "#e8c04a", tinta, 3); fin();
      k.cara("pug", 600, 320, 25, { tq: true, flip: true });
    }, { grano: .04, vineta: [.12, "#56353c"] });

    // ═════════════ 1437 · los caballos saltan sobre la cámara ═════════════
    plano(1437, 1452, d => {
      rect(lineal(0, 0, W * .3, H, "#2c425d", "#3c71a0", "#9eb1c6", "#efe6cb"));
      k.nube(150, 560, 1.4, 91, { luz: "#efe6cb", sombra: "#c0a880", borde: "#7a6040", ancho: 400 });
      k.nube(650, 600, 1.6, 97, { luz: "#fff6d8", sombra: "#c0a880", borde: "#7a6040", ancho: 400 });
      k.destello(780, 470, 60, "#fff4c8", 1);
      sitio(480, 270, 1, -.2);
      k.jinete("prota", 520 - d * 26, 260, 2.8, galope(.2), { tinte: "#2b2220", dir: -1 });
      k.jinete("pug", 900 - d * 26, 200, 2.4, galope(.6), { tinte: "#2c425d", dir: -1 });
      fin();
      for (let i = 0; i < 20; i++) oval(azar(i) * W, azar(i * 3) * H, 3, 3, "#2b2220");
    }, { grano: .05, vineta: [.4, "#1a2a40"] });

    // ═════════════ 1452 · colores planos, la explosión ═════════════
    plano(1452, 1470, d => {
      rect("#ddcc96");
      pol([0, 300, 960, 120, 960, 260, 0, 440], "#d05036");
      pol([0, 440, 960, 260, 960, 330, 0, 520], "#515e9d");
      pol([0, 520, 960, 330, 960, 540, 0, 540], "#6aa04a");
      sitio(220, 380); for (let i = 0; i < 4; i++) ruta("M" + (-140 + i * 50) + " 160 L" + (-60 + i * 30) + " -160 L" + (40 + i * 30) + " 160Z", rgba("#ffffff", .5)); fin();
      if (d > 2 && d < 14) { const u = (d - 2) / 12; for (let i = 0; i < 12; i++) oval(340 + cos(i) * 120 * u, 300 + sin(i * 1.7) * 90 * u, 60 + 40 * u, 50 + 40 * u, i % 2 ? "#f5b04a" : "#e0603a", tinta, 2); }
      if (d < 11) k.jinete("prota", 600 + d * 4, 470, 2.4, galope(), { capa: "oscuro", cabeceo: -.35, manta: "#6b2fa0", labios: 1 });
      else k.jinete("prota", 520, 470, 2.4, galope(), { capa: "oscuro", manta: "#6b2fa0", giro: 1.1, labios: 1, extra: () => k.cuerda(30, -60, -40, 20, 30) });
      k.trama("#47271e", .2, 8, 1.2);
    }, { grano: .05, vineta: [.15, "#47271e"] });

    // ═════════════ 1470 · acrobacias con el lazo (papel naranja) ═════════════
    function papel() {
      rect(lineal(0, 0, W, H, "#b8653e", "#a85a38", "#8a4a30"));
      for (let i = 0; i < 12; i++) curva([azar(i) * W, 0, azar(i * 3) * W, 270, azar(i * 5) * W, 540], rgba("#6e4b3b", .5), 2);
      for (let i = 0; i < 7; i++) { const x = azar(i * 7) * W, y = azar(i * 9) * H; for (let j = 0; j < 6; j++) pol([x, y, x + cos(j) * 22, y + sin(j) * 22], null, "#241d20", 3); }
    }
    plano(1470, 1518, d => {
      papel();
      if (d < 6) {
        k.caballo(500, 700, 5, galope(), { capa: "oscuro", dir: -1 });
        k.mano(560, 330, 2.6, 2.5, k.piel("prota"), { cierra: .6, manga: k.ropa("prota") });
        k.cuerda(700, 0, 560, 380, 60, "#d8c49a", false);
      } else if (d < 12) {
        k.cara("prota", 480, 250, 24, { giro: PI * .92, labios: 1, sombraAla: .2 });
      } else if (d < 18) {
        k.caballo(420, 640, 3.6, galope(), { capa: "oscuro", dir: -1 });
        k.persona("prota", 520, 500, 380, [-30, -20, -50, -10, 30, -30, 50, -50], { giro: 1.9, labios: 1 });
      } else if (d < 30) {
        sitio(480, 270, 1, .2); g.translate(-480, -270);
        k.jinete("prota", 520, 560, 3, galope(), { capa: "oscuro", dir: -1, giro: -1.6 - (d - 18) * .05, labios: 1 });
        fin();
      } else {
        sitio(480, 270, 1, .12); g.translate(-480, -270);
        k.jinete("prota", 560, 600, 3.3, galope(), { capa: "oscuro", dir: -1, labios: 1, giro: .25, pose: [-14, -12, 12, -10, 24, -40, 40, -70] });
        const a = F * .5, cx = 560 - 2 * 3.3 + 40, cy = 600 - 3.3 * 160;
        k.cuerda(cx, cy, cx + cos(a) * 220, cy + sin(a) * 90, 30);
        for (let i = 0; i < 6; i++) curva([520 + i * 10, 100, 640 + i * 20, 80 + sin(F * .4 + i) * 20, 760 + i * 20, 110], k.pelo("prota"), 8);
        fin();
      }
    }, { grano: .07, vineta: [.3, "#241d20"], extra: () => k.trama("#241d20", .15, 7, 1) });

    // ═════════════ 1518 · perfiles ═════════════
    plano(1518, 1524, d => {
      rect(lineal(0, 0, W, 0, "#392224", "#674c48", "#8f253f"));
      k.cara("prota", 540 - d * 4, 300, 27, { tq: true, sombraAla: .45, labios: .5 });
    }, { grano: .05, vineta: [.35, "#1a0c10"] });
    plano(1524, 1530, d => {
      rect(lineal(0, 0, W, 0, "#201824", "#3e3b4c", "#922435"));
      rect("#922435", 620, 300, 400, 300);
      k.cara("pug", 420 + d * 4, 300, 27, { tq: true, flip: true });
    }, { grano: .05, vineta: [.35, "#1a0c10"] });

    // ═════════════ 1530 · la bandera y el estallido rojo ═════════════
    plano(1530, 1548, d => {
      sitio(480, 270, 1, -.12); g.translate(-480, -270);
      for (let i = -2; i < 12; i++) rect(i % 2 ? "#b9aea9" : "#982932", -100, i * 56, 1200, 56);
      for (let i = 0; i < 12; i++) k.estrella(azar(i) * W, azar(i * 3) * H, 14 + azar(i) * 10, "#251d42", 5, azar(i));
      fin();
      for (let i = 0; i < 6; i++) k.nube(500 + i * 70 - d * 6, 200 + azar(i) * 40, .5, 101 + i, { luz: "#ffffff", sombra: "#cfc8c4", borde: "#53495a", ancho: 80 });
      k.monte(540, [0, 60, 200, 140, 400, 80, 620, 160, 800, 90, 960, 130], "#251d42");
      k.jinete("pug", 380 + d * 8, 420, 2.4, galope(), { capa: "pinto", cabeceo: -.2 });
      if (d > 6) {
        const u = sale((d - 6) / 12);
        for (let i = 0; i < 9; i++) { const a = -PI * .5 + (i - 4) * .3, L = 420 * u * (.6 + azar(i) * .5); sitio(60, 560, 1, a); pol([0, -30, L * .5, -50, L * .45, -14, L, 0, L * .45, 14, L * .5, 50, 0, 30], i % 2 ? "#d03a2a" : "#ff8a3a", tinta, 3); fin(); }
      }
    }, { grano: .05, vineta: [.25, "#251d42"], extra: () => k.trama("#251d42", .12, 8, 1.2) });

    // ═════════════ 1548 · cuadros concéntricos, de espaldas ═════════════
    plano(1548, 1584, d => {
      rect("#76842a");
      anillosColor(560, 220, ["#a14a37", "#463844", "#76842a", "#a14a37", "#463844", "#9d8b74", "#76842a"], 80, .5 + d * .006);
      for (let i = 0; i < 14; i++) k.estrella(azar(i) * W, azar(i * 3) * H, 8 + azar(i) * 12, "#d0302a", 5, azar(i) + F * .02);
      if (d > 24) k.persona("prota", 640, 330, 40, "alto", {});
      const balanceo = sin(F * .12) * 80;
      k.cuerda(420, -40, 470 + balanceo, 250, 20);
      k.jineteAtras("pug", 520, 680, 3.8, galope(), { capa: "gris", giro: -.15 });
    }, { grano: .06, vineta: [.3, "#2d2927"], extra: () => k.trama("#2d2927", .14, 8, 1.3) });
    plano(1584, 1596, d => {
      rect("#1b1717");
      k.cara("pug", 470, 290, 30 + d * .3, { tq: d > 6 });
    }, { grano: .07, vineta: [.4, "#000000"], extra: () => k.filtro("contrast(1.7) saturate(.35)", 1) });

    // ═════════════ 1596 · el giro azul ═════════════
    plano(1596, 1614, d => {
      rect("#291b1d");
      for (let i = 0; i < 40; i++) rect(rgba("#572827", .6), azar(i) * W, 0, 2 + azar(i * 3) * 8, H);
      for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(560, 300, 160 + i * 110, 120 + i * 80, .3, 0, TAU); g.strokeStyle = rgba("#e8c04a", .7); g.lineWidth = 8; g.stroke(); }
      const z = d < 12 ? 1 : 2.4;
      sitio(480, 300, z); g.translate(-480, -300);
      k.persona("pug", 420, 760, 560, [-30, -24, -20, -6, 30, -30, 70, -40], { tq: true, labios: 0 });
      capa("lighter", 1, () => {
        for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(420 + 70 * 5.6 * .0 + 300, 760 - 35 * 5.6 - 40 * 5.6, 40 + i * 14, 14 + i * 5, -.3, F * .4 + i, F * .4 + i + 3.6); g.strokeStyle = rgba(i % 2 ? "#5aa0e8" : "#c8f0ff", .7); g.lineWidth = 5; g.stroke(); }
      });
      fin();
    }, { grano: .06, vineta: [.35, "#0a0405"] });
    plano(1614, 1632, d => {
      rect(lineal(0, 0, W, H, "#271d1e", "#4e2627", "#733c2d"));
      sitio(480, 380, 26, -.1 + sin(d * .1) * .06);
      k.sombreroGyro({});
      fin();
      k.mano(780, 520 - d * 4, 2.4, -.6, k.piel("prota"), { cierra: .5, manga: k.ropa("prota") });
    }, { grano: .06, vineta: [.4, "#120a0a"] });

    // ═════════════ 1632 · la bola llena la pantalla y por dentro ═════════════
    plano(1632, 1650, d => {
      rect("#1d1a1b");
      for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(400, 300, 100 + i * 90, 0, TAU); g.strokeStyle = rgba("#452426", .6); g.lineWidth = 2; g.stroke(); }
      k.persona("prota", 200, 360, 70, [-20, -20, -16, -4, 20, -24, 26, -30], { tinte: "#c86a2a" });
      k.pelota(220, 300, 7, F * .3, {});
      const u = entra(d / 18);
      k.pelota(mezcla(780, 520, u), mezcla(110, 300, u), mezcla(60, 640, u), F * .1, { aura: 1.1 });
    }, { grano: .07, vineta: [.75, "#000000"] });
    plano(1650, 1710, d => {
      if (d < 36) {
        rect("#03110d");
        sitio(480, 290, 1 + d * .01, d * .02);
        oval(0, 0, 260, 260, radial(-60, -80, 10, 280, "#2c7462", "#156750", "#0c5338", "#083322"), "#c03040", 4);
        g.save(); g.beginPath(); g.arc(0, 0, 258, 0, TAU); g.clip();
        k.caballo(-60, 200, 3.4, galope(), { tinte: "#062018", dir: 1 });
        ruta("M-120 -150 L60 -170 140 -40 60 120 -120 100 -180 -20Z", null, "#0c3326", 18);
        g.restore();
        oval(-90, -110, 50, 26, rgba("#d0fff0", .5), null, 0, -.6);
        fin();
      } else {
        rect(d < 42 ? "#0e3a34" : "#e7a9b3");
        for (let i = 0; i < 16; i++) { sitio(azar(i) * W, azar(i * 3) * H, 1 + d * .03, azar(i) * TAU + F * .03); pol([-60, -20, 40, -80, 90, 10, -10, 70], i % 3 ? "#0a0a10" : "#3aa8a0"); fin(); }
        k.caballo(480, 600, 5, galope(), { tinte: "#050508", dir: -1 });
      }
    }, { grano: .08, vineta: [.7, "#000000"], extra: () => k.separar(3) });

    // ═════════════ 1710 · noche púrpura entre rocas ═════════════
    plano(1710, 1728, d => {
      rect(lineal(0, 0, 0, 380, "#12091d", "#200e34", "#2d1263", "#560e43"));
      for (let i = 0; i < 120; i++) oval(azar(i) * W, azar(i * 3) * 340, .8, .8, rgba("#ffffff", .5 + .5 * sin(F * .3 + i)));
      for (let i = 0; i < 9; i++) k.destellito(300 + azar(i) * 400, 40 + azar(i * 3) * 160, 6 + azar(i) * 8, "#ffffff", i);
      rect(lineal(0, 380, 0, H, "#5b3465", "#362645", "#12091d"), 0, 380, W, 160);
      for (let i = 0; i < 9; i++) {
        const x = i * 120 - 20 - d * 2, h = 120 + azar(i) * 150;
        ruta("M" + x + " 420 L" + (x + 20) + " " + (420 - h) + " L" + (x + 60) + " " + (420 - h * .8) + " L" + (x + 40) + " " + (420 - h * .4) + " L" + (x + 80) + " 420Z", "#200e34", "#b03a8a", 2);
      }
    }, { grano: .06, vineta: [.55, "#05020a"] });

    // ═════════════ 1728 · JP en la sombra roja ═════════════
    plano(1728, 1782, d => {
      rect(radial(480, 400, 20, 640, "#2a0a18", "#09060b", "#000000"));
      nieblaRoja(1);
      if (d < 6) {
        k.persona("jp", 400, 900, 900, "cruz", { tinte: "#5a1838" });
      } else if (d < 18) {
        k.cara("jp", 480, 260, 42, {});
        k.tono("#ff2a6a", .55, "multiply");
        if (d > 11) { oval(640, 250, 50, 34, "#ffffff", tinta, 4); oval(640, 250, 22, 22, "#ed3942"); }
      } else if (d < 42) {
        k.persona("jp", 520 + (d - 18) * 2, 820, 600, [-24, -20, -10, -40, 24, -20, 12, -46], { dir: d < 30 ? "up" : undefined, tq: d >= 30, giro: .1 });
      } else {
        k.persona("jp", 480, 820, 640, [-24, -20, -10, -40, 24, -30, 4, -58], { tq: true, flip: true, cabeza: .15 });
        k.mano(500, 230, 2.4, .5, "#ffebbc", { cierra: .2, manga: "#24232f" });
      }
      capa("lighter", .5, () => rect(lineal(0, H, 0, 300, "rgba(237,57,66,.6)", "rgba(237,57,66,0)")));
    }, { grano: .07, vineta: [.6, "#000000"], extra: () => { k.tono("#ff1e46", .35, "multiply"); k.tono("#623c80", .2, "screen"); } });

    // ═════════════ 1782 · la ruleta ═════════════
    plano(1782, 1900, d => {
      rect(radial(480, 270, 30, 700, "#38230f", "#1a0e06", "#100a05"));
      if (d < 6) { rect("#5a8a1a"); for (let i = 0; i < 20; i++) rect(rgba(i % 2 ? "#a9e43e" : "#2d6a10", .8), 0, i * 28 + (d * 30) % 28, W, 14); return; }
      const c = claves([[6, 260, 460, 560, .42, 1.2], [60, 400, 420, 640, .36, 2.6], [66, 480, 300, 300, .9, 3], [102, 470, 290, 340, .9, 7], [108, 520, 560, 760, .26, 7.4], [118, 520, 580, 800, .24, 8]], d);
      const rot = -F * .03;
      ruleta(c[0], c[1], c[2], c[3], rot, rot * -1.7 + c[4], F * .4);
      k.destello(c[0] + c[2] * .6, c[1] - c[2] * .4 * c[3], 30, "#ffe8a0", .6);
    }, { grano: .06, vineta: [.6, "#000000"], extra: () => k.brillo(.3, 10) });
    plano(1900, 1912, d => {
      rect(lineal(0, 0, W, 0, "#220810", "#201a22"));
      for (let i = 0; i < 14; i++) pol([600 + i * 30, 0, 760 + i * 30, H], null, rgba("#9d9c9a", .6), 2);
      for (let i = 0; i < 10; i++) pol([600, i * 60, 960, i * 60 + 100], null, rgba("#9d9c9a", .6), 2);
      const x = mezcla(820, 300, d / 12);
      rect(lineal(x, 0, x + 400, 0, rgba("#5f8c1f", .9), rgba("#5f8c1f", 0)), x, 220, 400, 120);
      k.pelota(x, 280, 70, F * .6, {});
    }, { grano: .07, vineta: [.5, "#000000"] });

    // ═════════════ 1912 · manga en blanco y negro ═════════════
    plano(1912, 1956, d => {
      rect("#222324");
      k.cara("brandon", 480, 170, 40, {});
      for (let i = 0; i < 60; i++) pol([azar(i) * W, 0, azar(i) * W + 40, H], null, rgba("#000000", .25), 1.2);
      k.gris(1);
      k.filtro("contrast(1.6) brightness(.9)", 1);
      const y = mezcla(60, 280, sale(d / 20)), r = mezcla(50, 110, suave((d - 26) / 18));
      capa("lighter", .5, () => rect(lineal(0, y - 300, 0, y, rgba("#7aff3a", 0), rgba("#7aff3a", .6)), y > 0 ? 440 : 0, 0, 80, y));
      k.pelota(480, y, r, F * .3, { aura: 1.3 });
    }, { grano: .1, vineta: [.4, "#000000"] });
    plano(1956, 1998, d => {
      rect("#08070a");
      for (let i = 0; i < 70; i++) { const x = azar(i) * W, w = 1 + azar(i * 3) * 10, y = ((azar(i * 5) * H - F * (2 + azar(i) * 6)) % H + H) % H; rect(rgba(i % 3 ? "#e7e0dd" : "#787577", .5), x, y - 200, w, 300); }
      rect(radial(480, 300, 0, 300, rgba("#ffffff", .5), rgba("#ffffff", 0)));
      const q = floor(d / 6) % 7;
      if (q === 3) { oval(480, 300, 70, 70, radial(470, 290, 4, 70, "#ffffff", "#f0e4dc", "#c8b0a8"), tinta, 3); oval(480, 300, 30, 30, "#9a5a28", tinta, 2); oval(480, 300, 14, 14, "#140a06"); oval(472, 292, 5, 5, "#ffffff"); }
      else if (q === 4) k.pelota(480, 300, 70, F * .3, { colores: ["#ffd0a0", "#e04020", "#9a1a10", "#3a0806"], surco: "#e8c040" });
      else if (q === 5) k.pelota(480, 300, 70, F * .3, { colores: ["#ffffff", "#e0e0e8", "#9898a8", "#40404a"], surco: "#a0a0b0" });
      else k.pelota(480, 300, 70, F * .3, { aura: 1.4 });
    }, { grano: .1, vineta: [.5, "#000000"] });

    // ═════════════ 1998 · el atardecer, galope final de siluetas ═════════════
    plano(1998, 2010, d => {
      rect(lineal(0, 0, 0, 400, "#e99d4c", "#c45e30", "#8a4220"));
      oval(200, 120, 44, 44, "#fbf8e2"); k.destello(200, 120, 40, "#ffe0a0", .8);
      k.monte(400, [0, 30, 300, 60, 600, 20, 960, 50], "#452617");
      rect("#1b0d0c", 0, 400, W, 140);
      for (const [n, x, y, e, o] of [["pug", 300, 430, 1.6, 0], ["prota", 520, 440, 1.7, .3], ["jp", 740, 420, 1.4, .6]]) k.jinete(n, x + d * 6, y, e, galope(o), { tinte: "#1b0d0c" });
      k.cactus(80, 540, 2.2, "#1b0d0c"); k.cactus(900, 520, 1.7, "#1b0d0c");
    }, { grano: .06, vineta: [.4, "#1b0d0c"] });
    plano(2010, 2016, d => {
      rect(lineal(0, 0, 0, 300, "#9cbdc0", "#5fa7b5"));
      k.meseta(-40, 300, 360, 140, "#3d655f", "#264140"); k.meseta(640, 300, 380, 120, "#3d655f", "#264140");
      k.jinete("prota", 520 + d * 4, 460, 2.3, galope(0, .6), { capa: "cafe", labios: 1 });
      capa("multiply", .85, () => rect(lineal(0, 330, 0, H, "#7cc0c8", "#264140"), 0, 330, W, 210));
      pol([0, 330, W, 330], null, "#e8f8ff", 4);
      k.burbujas(16, 21, "#e8f8ff", 2, .7, 1);
    }, { grano: .05, vineta: [.3, "#111f1b"] });
    plano(2016, 2022, d => {
      rect(lineal(0, 0, 0, H, "#1e1a27", "#342e42", "#514b5f"));
      oval(560, 90, 34, 34, "#e8e4d0"); oval(574, 82, 30, 30, "#2a2433");
      for (let i = 0; i < 5; i++) { const x = 360 + i * 130; pol([x, 400, x + 10, 220 + azar(i) * 80, x + 40, 230, x + 50, 400], "#342e42", tinta, 2); }
      rect("#0e0c10", 0, 400, W, 140);
      k.jinete("pug", 230, 560, 2.9, galope(0, .4), { capa: "oscuro" });
    }, { grano: .06, vineta: [.45, "#000000"], extra: () => k.tono("#706b88", .2, "color") });
    plano(2022, 2034, d => {
      rect(lineal(0, 0, 0, 250, "#fff6d8", "#f4e6b8"), 0, 0, W, 252);
      k.arena(250, "#d8c685", "#bf9f66", "#67422d", 22, 60);
      for (let i = 0; i < 4; i++) k.jinete(["prota", "pug", "jp", "prota"][i], 520 + i * 110 + d * 4, 330 + i * 40, .9 + i * .12, galope(i * .3), { capa: ["cafe", "blanco", "oscuro", "bayo"][i] });
      k.persona("brandon", 230, 900, 780, [-8, -10, 5, -27, 14, -10, 9, -27], { tq: true, cabeza: .08, frente: true });
    }, { grano: .05, vineta: [.2, "#2a1611"] });
    plano(2034, 2040, d => {
      rect(lineal(0, 0, 0, H, "#b3c0c8", "#96abb7", "#526980"));
      for (let i = 0; i < 50; i++) { const x = (azar(i) * W + F * 20) % W, y = azar(i * 3) * H; pol([x, y, x - 80, y + 30], null, rgba("#ffffff", .6), 2); }
      k.jineteFrente("pug", 680, 420, 1.8, galope(.4), { capa: "blanco" });
      k.jineteFrente("prota", 380, 560, 2.6, galope(), { capa: "cafe", labios: 1 });
      for (let i = 0; i < 80; i++) oval(azar(i * 7) * W, (azar(i * 9) * H + F * 6) % H, 2, 2, "#ffffff");
    }, { grano: .05, vineta: [.25, "#393c50"], extra: () => k.tono("#9ab4d0", .3, "color") });
    plano(2040, 2052, d => {
      rect(lineal(0, 0, 0, H, "#82745f", "#6b5f4f", "#373027"));
      k.jinete("jp", 300 - d * 4, 440, 1.8, galope(.4), { capa: "oscuro", dir: -1 });
      k.jinete("prota", 640 - d * 4, 500, 2.5, galope(), { capa: "cafe", dir: -1 });
      for (let i = 0; i < 90; i++) { const x = (azar(i) * W + F * 12) % W, y = (azar(i * 3) * H + F * 40) % H; pol([x, y, x - 8, y + 40], null, rgba("#d8d0c0", .45), 1.2); }
    }, { grano: .08, vineta: [.35, "#1a1510"], extra: () => k.gris(.75) });
    plano(2052, 2058, d => {
      rect(lineal(0, 0, 0, H, "#756963", "#8e7249", "#5f5347"));
      k.filtro("blur(4px)", 1);
      const y = mezcla(260, 470, sale(d / 4));
      k.hueso([470, -40, 520, 200, 510, y - 60], "#5f5347", 120, tinta, 6);
      pol([430, y - 70, 590, y - 70, 610, y + 20, 410, y + 20], "#312d33", tinta, 5);
      pol([420, y + 6, 600, y + 6], null, "#8a8a92", 8);
      if (d > 3) for (let i = 0; i < 24; i++) { const u = (d - 3) / 3; oval(510 + (azar(i) - .5) * 400 * u, 480 - azar(i * 3) * 150 * u, 4, 4, "#c3af8b"); }
    }, { grano: .07, vineta: [.4, "#1a1510"] });
    plano(2058, 2064, d => {
      rect(lineal(0, 0, 0, 300, "#163188", "#5873a7", "#d0dbcf"), 0, 0, W, 302);
      k.nube(240, 260, 1, 121, { ancho: 300 }); k.nube(760, 250, .9, 127, { ancho: 260 });
      k.globo(800, 100, .7);
      for (const l of [0, 1]) { sitio(l ? W : 0, 300); if (l) g.scale(-1, 1); pol([0, 0, 260, 30, 260, 80, 0, 80], "#b0976b", tinta, 2); for (let i = 0; i < 50; i++) oval(azar(i) * 250, 30 + azar(i * 3) * 40, 3, 4, ["#d8434c", "#2a7fd8", "#e8d23a", "#fff"][i % 4]); fin(); }
      k.arena(300, "#d0c08a", "#b0976b", "#6d5a45", 31, 40);
      for (let i = 0; i < 5; i++) k.jineteFrente(["pug", "jp", "brandon", "pug", "jp"][i], 200 + i * 150, 380 + (i % 2) * 20, .8, galope(i * .3), { capa: ["blanco", "oscuro", "bayo", "gris", "cafe"][i] });
      k.jineteFrente("prota", 470, 520 + d * 4, 2.2 + d * .05, galope(), { capa: "cafe", labios: 1 });
    }, { grano: .05, vineta: [.35, "#0b1440"] });
    plano(2064, 2076, d => {
      rect(lineal(0, 0, 0, H, "#4d4c86", "#a38a66", "#dbcf94"));
      nubePolvo(500, .6, 41, "#dbcf94");
      const b = sin(F * .6) * 6;
      for (let i = 0; i < 8; i++) { const y = 80 + i * 40, on = sin(F * .3 + i) * 20; curva([560, y, 760, y - 20 + on, 980, y + on], k.pelo("prota"), 12); }
      k.persona("prota", 640, 1000 + b, 860, [-30, -20, -60, 10, 30, -20, -10, 20], { labios: 1, cabeza: -.05 });
      k.caballoFrente(260, 1060 + b, 6.4, galope(), { capa: "cafe" });
    }, { grano: .05, vineta: [.4, "#2a1d1b"] });
    plano(2076, 2082, d => {
      rect(lineal(0, 0, W, 0, "#dee2f0", "#b5bccf"));
      oval(480 - d * 60, 300, 520, 160, "#5a5a5a");
    }, { grano: .05, vineta: [.2, "#3c3b3b"], extra: () => k.filtro("blur(14px)", 1) });

    // ═════════════ 2082 · final: la bola sobre la nieve y los créditos ═════════════
    plano(2082, 2161, d => {
      rect(radial(480, 270, 0, 620, "#ffffff", "#e4eaf4", "#ccd5e4", "#91a1bc"));
      for (let i = 0; i < 90; i++) { const a = azar(i) * TAU, r0 = 60 + azar(i * 3) * 80; pol([480 + cos(a) * r0, 270 + sin(a) * r0 * .7, 480 + cos(a) * 700, 270 + sin(a) * 490], null, rgba(i % 3 ? "#ffffff" : "#b0bbd0", .7), 2 + azar(i * 5) * 6); }
      const u = sale(d / 8);
      const x = mezcla(560, 480, u), y = mezcla(150, 275, u);
      oval(x + 8, y + 40, 50, 12, rgba("#397928", .25));
      k.pelota(x, y, mezcla(60, 46, u), F * .05, { aura: 1.25 });
      const a = suave((d - 8) / 20);
      capa(null, a, () => {
        const c = "#9fb0cc";
        sitio(300, 300, 1, -.15); texto("Producción", 0, -60, 24, c, "#ffffff", 4, '400 {t}px BarlowP3, Georgia, serif'); texto("Cubículos Tecmilenio", 0, -20, 34, c, "#ffffff", 5, '400 {t}px BarlowP3, Georgia, serif'); fin();
        sitio(700, 160, 1, .08); texto("Tetas del Milenio · SPIN", 0, 0, 34, c, "#ffffff", 5, '400 {t}px BarlowP3, Georgia, serif'); fin();
        sitio(690, 380, 1, .12); texto("música · Kroi «SPIN»", 0, 0, 30, c, "#ffffff", 5, '400 {t}px BarlowP3, Georgia, serif'); fin();
      });
      k.fundido("#000000", (d - 72) / 7);
    }, { grano: .04, vineta: [.25, "#91a1bc"] });

    // ═════════════ el cuadro ═════════════
    let ultimo = 0;
    return f => {
      F = f; k.f = f;
      let i = ultimo;
      if (!(f >= planos[i].a && f < planos[i].b)) i = planos.findIndex(p => f >= p.a && f < p.b);
      if (i < 0) i = f < 0 ? 0 : planos.length - 1;
      ultimo = i;
      const p = planos[i], d = f - p.a, t = lim(d / (p.b - p.a));
      g.save();
      g.lineJoin = g.lineCap = "round";
      try { p.pintar(d, t); } finally { g.restore(); }
      g.save();
      try {
        const { grano, vineta, extra } = p.post;
        if (extra) extra(d, t);
        if (vineta) k.vineta(vineta[0], vineta[1]);
        k.grano(grano ?? .05);
      } finally { g.restore(); }
    };
  };
})();
