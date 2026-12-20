/* SPIN · caballos, jinetes, manos, sombreros y la bola de acero.
   Los personajes salen del juego: el cuerpo es el `actor` de la apertura y la
   cara es la del avatar (dibujarAvatar), así que respetan la ropa elegida. */
(() => {
  "use strict";
  const { sin, cos, PI, max, min, abs, floor } = Math, TAU = PI * 2;

  // pelaje, sombra, brillo, crin
  const CAPAS = {
    cafe: ["#8a5230", "#5a301a", "#b97a48", "#2a160c"],
    oscuro: ["#3a2a2c", "#1c1318", "#5d4548", "#0d0809"],
    blanco: ["#e9e6df", "#a9a5b6", "#ffffff", "#c9c3b8"],
    gris: ["#a7aab0", "#6d6f7c", "#d7dae0", "#3c3d48"],
    bayo: ["#c9944f", "#8b5e2a", "#efc07a", "#4a2c12"],
    pinto: ["#e9e6df", "#a9a5b6", "#ffffff", "#2a2026"],
  };

  window.SpinJinetes = (k, { cabeza, actor, elenco }) => {
    const { g, sitio, fin, pol, oval, ruta, rgba, lineal, radial, curva, tinta, azar } = k;
    k.CAPAS = CAPAS;
    const tela = n => n === "jp" ? "#24232f" : (elenco[n] && elenco[n].pantalon) || "#2a2a3a";
    const ropa = n => (elenco[n] && elenco[n].ropa) || "#555";
    const piel = n => n === "pug" ? "#ffb679" : n === "jp" ? "#ffebbc" : (elenco[n] && elenco[n].piel) || "#e8b58a";
    const pelo = n => (elenco[n] && elenco[n].pelo) || "#2a1d14";
    k.tela = tela; k.ropa = ropa; k.piel = piel; k.pelo = pelo;

    function hueso(p, c, n, borde, bn = 2.6) {
      g.lineCap = g.lineJoin = "round";
      if (borde) pol(p, null, borde, n + bn);
      pol(p, null, c, n);
    }
    k.hueso = hueso;

    // ───────────── sombreros (en unidades de cabeza: radio ≈ 9.25) ─────────────
    // El del protagonista: ala ancha, copa baja y la placa de rejilla al frente.
    k.sombreroGyro = (o = {}) => {
      const b = o.tinte || tinta, c1 = o.tinte || "#e0d3ab", c2 = o.tinte || "#9f8a5f", lado = o.tq ? 1.6 : 0;
      oval(lado * .3, -5.2, 17.5, 4.8, c2, b, .7, o.ala || -.04);
      oval(lado * .3, -6.2, 17, 4, c1, null, 0, o.ala || -.04);
      ruta("M-8.2 -6.8 C-8.8 -12.5 -7.2 -16.4 -3.8 -16.6 L4 -16.6 C7.4 -16.4 8.8 -12.5 8.2 -6.8Z", c1, b, .7);
      if (o.tinte) return;
      ruta("M-7.4 -16 C-5 -14.8 5 -14.8 7.4 -16", null, "#b8a57a", .6);
      ruta("M-8.4 -9.6 L8.4 -9.6 L8.2 -7 L-8.2 -7Z", "#3b2d3f");
      if (o.dir === "up") return;
      ruta("M-6.4 -14.4 H4.4 Q6.6 -14.4 6.6 -12.2 V-10.2 H-6.4Z", "#b3aebb", b, .45);
      for (let x = -5.2; x < 5.6; x += 1.6) pol([x, -13.8, x, -10.6], null, "#2a2433", .55);
      oval(-7.4, -11.6, 1.2, 1.2, "#7bd43c", b, .3);
    };
    // La gorra de PugBerto en este opening: tela blanca con estrellas azules.
    k.gorroEstrellas = (o = {}) => {
      if (o.tinte) { ruta("M-10 -4 Q-9 -13 0 -13 Q9 -13 10 -4 Q1 -6 -10 -4Z", o.tinte); return; }
      ruta("M-10.4 -4 Q-9.6 -13 0 -13 Q9.6 -13 10.4 -4 Q1 -6.2 -10.4 -4Z", "#fff9e7", tinta, .52);
      ruta("M-10.4 -4 Q-1 -7.2 10.4 -4 L10.2 -2.7 Q0 -5 -10.2 -2.7Z", "#6798cc", tinta, .36);
      for (let i = -2; i <= 2; i++) {
        sitio(3.55 * i, -8 + .55 * i * i, 1, i * .21);
        k.estrella(0, 0, 1.7, "#204387", 5, 0, .42);
        fin();
      }
      if (o.dir !== "up") ruta("M-1.9 -7 C-3 -2.2 3 -2.2 1.9 -7 L1 -7 C1.8 -3.6 -1.8 -3.6 -1 -7 Z", "#ffd159", tinta, .26);
    };
    // Labios verdes con dientes de oro (la sonrisa del protagonista en todo el opening).
    k.labiosVerdes = (abre = 1) => {
      ruta("M-3.9 4.1 Q-.5 5.4 3.9 3.7 Q.7 " + (6.6 + 3.2 * abre) + " -3.9 4.1Z", "#9fc619", tinta, .29);
      if (abre > .2) {
        ruta("M-3 4.6 Q-.5 5.5 3 4.3 L2 5.75 Q0 6.6 -2 5.9Z", "#ffcd48", tinta, .18);
        ruta("M-1.3 5 L-.9 5.99 M0 5.1 L.2 6 M1.4 4.8 L1.2 5.9", null, "#8e3610", .16);
      }
      ruta("M-3.4 4.2 L-2.6 4.3 -2.3 3.4 -2.1 4.3 -1.2 4.4 -2.1 4.6 -2.3 5.4 -2.5 4.6Z", "#ffffffcc");
    };
    function accesorio(nombre, o) {
      if (o.sinSombrero) return;
      if (nombre === "prota") k.sombreroGyro(o);
      else if (nombre === "pug") k.gorroEstrellas(o);
    }
    k.accesorio = accesorio;

    // Persona de cuerpo completo: el actor del juego más su sombrero de este opening.
    k.persona = (nombre, x, pies, alto, pose = "firme", o = {}) => {
      actor(nombre, x, pies, alto, pose, o);
      const e = alto / 100;
      g.save();
      g.translate(x, pies); g.scale(e, e); if (o.flip) g.scale(-1, 1);
      g.translate(0, -35 + (o.baja || 0) + (o.paso ? 2 * abs(sin(o.paso)) : 0));
      g.rotate(o.giro || 0); g.translate(0, -45); g.scale(1.86, 1.86); g.rotate(o.cabeza || 0);
      accesorio(nombre, o);
      if (nombre === "prota" && o.labios && !o.tinte && o.dir !== "up") k.labiosVerdes(o.labios);
      g.restore();
    };
    // Cara grande: para primeros planos.
    k.cara = (nombre, x, y, s, o = {}) => {
      sitio(x, y, s, o.giro || 0);
      if (o.flip) g.scale(-1, 1);
      cabeza(nombre, { dir: o.dir, tq: o.tq, tinte: o.tinte }, o.linea || tinta);
      if (nombre === "prota" && !o.tinte && o.dir !== "up" && o.labios !== 0) k.labiosVerdes(o.labios ?? 1);
      if (o.sombraAla) { g.save(); g.beginPath(); g.arc(0, 0, 9.4, 0, TAU); g.clip(); ruta("M-13 -12 H13 V-.6 Q0 1.6 -12 -1.5Z", rgba("#2a0f30", o.sombraAla)); g.restore(); }
      accesorio(nombre, o);
      if (o.ojos) for (const s2 of o.tq ? [1] : [-1, 1]) {
        oval(s2 * 3.5 + (o.tq ? 1.2 : 0), .6, 1.3, .9, o.ojos);
        oval(s2 * 3.5 + (o.tq ? 1.2 : 0), .6, .45, .45, "#140c1c");
      }
      fin();
    };

    // ───────────── caballo de perfil ─────────────
    // (x, y) = línea de los cascos; mira a la derecha (dir -1: a la izquierda).
    k.caballo = (x, y, s, fase, o = {}) => {
      const capa = CAPAS[o.capa || "cafe"];
      const [pel, som, luz, crin] = o.tinte ? [o.tinte, o.tinte, o.tinte, o.tinte] : capa;
      const borde = o.tinte || o.linea || tinta, n = o.grosor || 1.8;
      const p = fase * TAU, bote = -abs(sin(p)) * 3.5;
      sitio(x, y, s); if (o.dir < 0) g.scale(-1, 1);
      g.translate(0, -48 + bote); g.rotate(sin(p + .6) * .045 + (o.cabeceo || 0));
      function pata(px, py, a, del, c, ancho = 1) {
        const sw = sin(a), sube = max(0, cos(a));
        const th = del ? .12 + .72 * sw : -.12 + .7 * sw;
        const kn = del ? -sube * 1.7 : sube * 1.25;
        const x1 = px + sin(th) * 21, y1 = py + cos(th) * 19;
        const x2 = x1 + sin(th + kn) * 24, y2 = y1 + cos(th + kn) * 24;
        hueso([px, py - 8, x1, y1], c, 13 * ancho, borde, n * 1.6);
        hueso([x1, y1, x2, y2], c, 6.5 * ancho, borde, n * 1.6);
        sitio(x2, y2, 1, -(th + kn));
        pol([-4.2, -1, 4.2, -1, 5, 5, -5, 5], o.tinte || "#1b1416", borde, n * .6);
        fin();
      }
      const fl = p, lejos = o.tinte ? pel : som;
      pata(-26, 4, fl, false, lejos); pata(26, 6, fl + 2.9, true, lejos);
      // cola
      const ola = sin(p * 1 + 1.5);
      curva([-34, -8, -48, -14 + ola * 4, -60, -6 + ola * 8, -70, 4 + ola * 6], borde, 9 + n);
      curva([-34, -8, -48, -14 + ola * 4, -60, -6 + ola * 8, -70, 4 + ola * 6], crin, 9);
      curva([-38, -8, -52, -10 + ola * 5, -64, 2 + ola * 7], crin, 5);
      // cuerpo y cuello
      const cuerpo = "M-36 -4 C-40 -16 -26 -21 -10 -18 C4 -15 18 -21 28 -17 C40 -12 42 4 34 12 C24 18 -18 19 -30 12 C-38 7 -39 2 -36 -4Z";
      const cuello = "M18 -14 C24 -32 34 -46 46 -53 L57 -44 C50 -33 45 -16 40 6 L24 6Z";
      const testa = "M43 -56 C50 -61 57 -57 69 -41 C75 -33 73 -27 66 -28 C60 -29 54 -36 47 -40Z";
      ruta(cuerpo, pel, borde, n); ruta(cuello, pel, borde, n); ruta(testa, pel, borde, n);
      ruta(cuerpo, pel); ruta(cuello, pel);
      if (!o.tinte) {
        g.save(); g.clip(new Path2D(cuerpo));
        oval(-2, 16, 46, 14, som); oval(-6, -20, 36, 6, rgba(luz, .7));
        if (o.capa === "pinto") for (let i = 0; i < 9; i++) oval(-30 + azar(i) * 60, -10 + azar(i * 3) * 20, 4 + azar(i * 5) * 7, 3 + azar(i * 2) * 5, "#5a4a52");
        g.restore();
        ruta("M30 -12 C36 -2 38 6 34 12", null, som, 3);
        oval(55, -45, 1.6, 1.4, tinta); oval(54.5, -45.6, .5, .5, "#fff");
        oval(68, -33, 1.3, .9, tinta);
        ruta("M50 -50 C56 -46 64 -38 70 -32", null, rgba(luz, .6), 1.6);
      }
      // orejas y crin
      pol([45, -54, 46, -64, 51, -56], pel, borde, n * .7);
      const c2 = [];
      for (let i = 0; i <= 7; i++) {
        const u = i / 7, bx = 46 - u * 26, by = -55 + u * 40, ag = (i % 2 ? 7 : 3) + sin(p * 2 + i) * 2;
        c2.push(bx - ag * .9, by - ag * .4);
      }
      curva([47, -56, ...c2, 20, -14], borde, 7 + n);
      curva([47, -56, ...c2, 20, -14], crin, 7);
      // montura
      if (o.silla !== false && !o.tinte) {
        ruta("M-14 -18 Q-2 -24 12 -17 L10 -6 Q-2 -3 -12 -7Z", o.manta || "#2f4f8f", borde, 1.2);
        ruta("M-8 -19 Q0 -23 8 -18 L7 -14 Q0 -16 -7 -14Z", "#5a2e1a", borde, 1);
      }
      if (o.encima) o.encima(bote);
      pata(-26, 4, fl + .7, false, pel); pata(26, 6, fl + 3.6, true, pel);
      fin();
    };

    // Jinete de perfil sobre su caballo.
    k.jinete = (nombre, x, y, s, fase, o = {}) => {
      const alto = o.alto || 62, kk = alto / 100, giro = o.giro ?? .2;
      const pose = o.pose || [-14, -12, 12, -10, 20, -14, 26, -8];
      k.caballo(x, y, s, fase, {
        ...o,
        encima() {
          const cad = [-2, -19];
          g.save();
          g.beginPath(); g.rect(-80, -260, 160, 246); g.clip();
          k.persona(nombre, cad[0], cad[1] + 35 * kk, alto, pose, {
            giro, tq: o.tq ?? true, cabeza: o.cabeza || 0, tinte: o.tinte, dir: o.vistaJinete, labios: o.labios, baja: 0,
          });
          g.restore();
          if (!o.tinte) {
            // riendas hasta el bocado
            const mx = pose[6] * kk, my = pose[7] * kk, cx = cad[0] + mx * cos(giro) - my * sin(giro), cy = cad[1] + mx * sin(giro) + my * cos(giro);
            pol([cx, cy, 64, -33], null, "#3a2416", 1);
          }
          // pierna del lado de la cámara
          const c = o.tinte || tela(nombre);
          hueso([-2, -18, 9, -6, 5, 8], c, 9, o.tinte || tinta, 2.4);
          pol([0, 6, 10, 6, 13, 11, 1, 12], o.tinte || "#2a1a14", o.tinte || tinta, 1);
          if (o.extra) o.extra();
        },
      });
    };

    // ───────────── caballo de frente (viene hacia la cámara) ─────────────
    k.caballoFrente = (x, y, s, fase, o = {}) => {
      const [pel, som, luz, crin] = o.tinte ? [o.tinte, o.tinte, o.tinte, o.tinte] : CAPAS[o.capa || "cafe"];
      const borde = o.tinte || tinta, n = o.grosor || 2;
      const p = fase * TAU, bote = -abs(sin(p)) * 4;
      sitio(x, y, s);
      g.translate(0, bote);
      // traseras, abiertas y en sombra
      for (const l of [-1, 1]) {
        const lev = max(0, sin(p + (l > 0 ? 1.1 : 0)));
        hueso([l * 16, -46, l * 19, -24 + lev * 6, l * 18, -6 + lev * 10], som, 8, borde, n);
      }
      oval(0, -58, 28, 19, som, borde, n);
      if (o.encima) o.encima(bote);
      // cuello, pecho y cabeza
      ruta("M-15 -78 C-20 -66 -24 -52 -20 -40 Q0 -30 20 -40 C24 -52 20 -66 15 -78Z", pel, borde, n);
      if (!o.tinte) ruta("M-20 -52 Q0 -42 20 -52 L20 -40 Q0 -30 -20 -40Z", som);
      const cab = sin(p) * 1.5;
      sitio(0, -62 + cab, .92);
      ruta("M-12 -22 C-14 -10 -10 14 -8 26 Q0 32 8 26 C10 14 14 -10 12 -22 Q0 -30 -12 -22Z", pel, borde, n);
      if (!o.tinte) {
        ruta("M-3 -18 L0 -8 L3 -18Z", "#f4efe6");
        oval(-7.5, 22, 2, 2.6, tinta); oval(7.5, 22, 2, 2.6, tinta);
        oval(-11, -8, 2, 2.4, tinta); oval(11, -8, 2, 2.4, tinta);
        oval(-11.4, -8.8, .7, .7, "#fff"); oval(10.6, -8.8, .7, .7, "#fff");
        ruta("M-12 -6 L-14 6 M12 -6 L14 6", null, "#6b3a1e", 1.5);
        pol([-12, 4, -16, 10, -12, 18], null, "#3a2416", 1.5); pol([12, 4, 16, 10, 12, 18], null, "#3a2416", 1.5);
      }
      for (const l of [-1, 1]) pol([l * 7, -22, l * 11, -34, l * 13, -21], pel, borde, n * .8);
      for (let i = 0; i < 5; i++) pol([-6 + i * 3, -24, -8 + i * 3 + sin(p * 2 + i) * 2, -33, -3 + i * 3, -23], crin);
      fin();
      // delanteras alternadas: la que sube se dobla hacia la cámara
      for (const l of [-1, 1]) {
        const lev = max(0, sin(p + (l > 0 ? PI : 0)));
        const kx = l * (12 + lev * 3), ky = -24 - lev * 12, hx = l * 11, hy = -2 - lev * 22;
        hueso([l * 13, -42, kx, ky, hx, hy], pel, 9, borde, n);
        oval(hx, hy + 2, 5.4, 3.2 + lev * 1.8, o.tinte || "#1b1416", borde, n * .5);
      }
      if (o.botas) o.botas();
      fin();
    };
    k.jineteFrente = (nombre, x, y, s, fase, o = {}) => {
      const alto = o.alto || 72, kk = alto / 100;
      k.caballoFrente(x, y, s, fase, {
        ...o,
        encima() {
          k.persona(nombre, 0, -90 + 35 * kk, alto, o.pose || [-18, -12, -8, -2, 18, -12, 8, -2], {
            giro: o.giro || 0, cabeza: o.cabeza || 0, tinte: o.tinte, labios: o.labios, sombraAla: o.sombraAla,
          });
        },
        botas() {
          const c = o.tinte || tela(nombre);
          for (const l of [-1, 1]) {
            hueso([l * 18, -88, l * 25, -72, l * 23, -56], c, 8, o.tinte || tinta, 2.2);
            oval(l * 23, -54, 4.5, 3, o.tinte || "#2a1a14", o.tinte || tinta, 1);
          }
        },
      });
    };

    // ───────────── caballo de espaldas (se aleja de la cámara) ─────────────
    k.caballoAtras = (x, y, s, fase, o = {}) => {
      const [pel, som, luz, crin] = o.tinte ? [o.tinte, o.tinte, o.tinte, o.tinte] : CAPAS[o.capa || "cafe"];
      const borde = o.tinte || tinta, n = o.grosor || 2;
      const p = fase * TAU, bote = -abs(sin(p)) * 4;
      sitio(x, y, s); g.translate(0, bote);
      for (const l of [-1, 1]) {
        const lev = max(0, sin(p + (l > 0 ? 2 : .4)));
        hueso([l * 9, -40, l * 10, -18 - lev * 8, l * 9, -4 - lev * 14], som, 6, borde, n);
      }
      // cuello y orejas asomando por delante
      ruta("M-9 -70 L-7 -96 Q0 -100 7 -96 L9 -70Z", som, borde, n);
      pol([-6, -95, -8, -104, -3, -97], som, borde, n * .7); pol([6, -95, 8, -104, 3, -97], som, borde, n * .7);
      if (o.encima) o.encima(bote);
      // grupa: dos medias lunas
      ruta("M-26 -60 C-28 -78 -8 -82 0 -72 C8 -82 28 -78 26 -60 C26 -46 16 -38 0 -40 C-16 -38 -26 -46 -26 -60Z", pel, borde, n);
      if (!o.tinte) { oval(-12, -68, 7, 4, rgba(luz, .7), null, 0, -.5); oval(12, -68, 7, 4, rgba(luz, .7), null, 0, .5); }
      const ola = sin(p + 1);
      curva([0, -66, ola * 3, -56, ola * 7, -46, ola * 4, -34], borde, 9 + n);
      curva([0, -66, ola * 3, -56, ola * 7, -46, ola * 4, -34], crin, 9);
      for (const l of [-1, 1]) {
        const lev = max(0, sin(p + (l > 0 ? PI : 0)));
        hueso([l * 15, -48, l * 16, -26 + lev * 2, l * 14, -2 - lev * 16], pel, 9, borde, n);
        oval(l * 14, -lev * 16, 5, 3, o.tinte || "#1b1416", borde, n * .5);
      }
      if (o.botas) o.botas();
      fin();
    };
    k.jineteAtras = (nombre, x, y, s, fase, o = {}) => {
      const alto = o.alto || 70, kk = alto / 100;
      k.caballoAtras(x, y, s, fase, {
        ...o,
        encima() {
          k.persona(nombre, 0, -76 + 35 * kk, alto, o.pose || [-20, -12, -12, 4, 20, -12, 12, 4], {
            dir: "up", giro: o.giro || 0, tinte: o.tinte, cabeza: o.cabeza || 0,
          });
        },
        botas() {
          const c = o.tinte || tela(nombre);
          for (const l of [-1, 1]) {
            hueso([l * 18, -72, l * 27, -60, l * 25, -48], c, 8, o.tinte || tinta, 2.2);
            oval(l * 25, -46, 4.5, 3, o.tinte || "#2a1a14", o.tinte || tinta, 1);
          }
        },
      });
    };

    // Jinete lejano, en tres trazos (para el pelotón del horizonte).
    k.mini = (x, y, s, fase, cRopa, cCaballo = "#6b4528", cPiel = "#f0c9a0", vista = 0) => {
      const p = fase * TAU, b = -abs(sin(p)) * 1.2;
      sitio(x, y + b * s, s);
      const sombra = "#2b1a12";
      for (const l of [-1, 1]) pol([l * 3, -10, l * 3.4 + sin(p + l) * 1.4, 0], null, sombra, 2.2);
      oval(0, -14, vista ? 6.5 : 5, 5.5, cCaballo);
      pol([0, -26, 0, -12], null, cCaballo, 4.4);
      oval(0, -27, 2, 3.2, cCaballo);
      pol([-3.5, -18, -3, -27, 3, -27, 3.5, -18], cRopa);
      oval(0, -30, 2.4, 2.4, cPiel);
      pol([-3, -31, 3, -31], null, rgba(cRopa, .9), 1.4);
      fin();
    };

    // ───────────── la bola de acero ─────────────
    k.pelota = (x, y, r, giro = 0, o = {}) => {
      sitio(x, y, r / 50);
      if (o.aura) oval(0, 0, 50 * o.aura, 50 * o.aura, radial(0, 0, 40, 50 * o.aura, rgba(o.auraColor || "#b8ff4a", .55), rgba(o.auraColor || "#b8ff4a", 0)));
      const c = o.colores || ["#efffa8", "#a9e43e", "#4f9a1f", "#103a0b"];
      oval(0, 0, 50, 50, radial(-16, -20, 3, 60, ...c), null);
      g.save(); g.beginPath(); g.arc(0, 0, 50, 0, TAU); g.clip(); g.rotate(giro);
      const surco = o.surco || "#1d5a12", d = "M-16 -20 L10 -24 24 -4 10 18 -16 14 -26 -4Z M-16 -20 L-30 -42 M10 -24 L18 -48 M24 -4 L50 -8 M10 18 L22 46 M-16 14 L-28 42 M-26 -4 L-52 -2 M-30 -42 L18 -48 M50 -8 L22 46 M-28 42 L-52 -2";
      g.translate(1.6, 1.6); ruta(d, null, rgba("#e8ffb0", .55), 2.2);
      g.translate(-3.2, -3.2); ruta(d, null, surco, 4.2);
      g.restore();
      oval(0, 0, 50, 50, radial(10, 14, 20, 56, rgba("#000000", 0), rgba("#000000", 0), rgba("#04140a", .55)));
      oval(-18, -24, 12, 6.5, rgba("#ffffff", .85), null, 0, -.6);
      oval(-30, -6, 3, 6, rgba("#ffffff", .5), null, 0, .3);
      oval(0, 0, 50, 50, null, o.borde || "#081c06", o.grosor ?? 3);
      fin();
    };

    // ───────────── manos ─────────────
    // Mano abierta (o cerrando el puño sobre la bola) en unidades de ≈ 100 px.
    k.mano = (x, y, s, rot, colPiel, o = {}) => {
      sitio(x, y, s, rot); if (o.flip) g.scale(-1, 1);
      const b = o.linea || tinta, cierra = o.cierra || 0;
      if (o.manga) { pol([-26, 20, 30, 20, 40, 120, -40, 120], o.manga, b, 2.4); pol([-26, 26, 30, 26], null, o.puno || rgba("#000000", .3), 6); }
      ruta("M-30 0 C-32 -30 -26 -44 -14 -46 L22 -46 C32 -44 34 -24 30 0 C26 24 14 34 0 34 C-18 34 -28 22 -30 0Z", colPiel, b, 2.6);
      const largos = [44, 52, 50, 40];
      for (let i = 0; i < 4; i++) {
        const bx = -21 + i * 14, L = largos[i] * (1 - cierra * .55), ang = (i - 1.5) * .07 - cierra * .2;
        const tx = bx + sin(ang) * L, ty = -42 - cos(ang) * L;
        hueso([bx, -40, tx, ty], colPiel, 12, b, 2.6);
        if (cierra > .5) oval(tx, ty + 2, 4, 3, rgba("#ffffff", .5), b, 1);
        else oval(tx, ty + 3, 3.4, 4, rgba("#ffe4d8", .8), b, .8);
        pol([bx - 4, -60 + cierra * 8, bx + 4, -60 + cierra * 8], null, rgba(b, .5), 1);
      }
      hueso([-26, -4, -44 + cierra * 14, -22, -52 + cierra * 22, -38 + cierra * 10], colPiel, 14, b, 2.6);
      ruta("M-18 10 Q0 22 20 6", null, rgba("#7a3a2a", .5), 1.6);
      ruta("M-14 -8 Q4 0 22 -12", null, rgba("#7a3a2a", .4), 1.4);
      fin();
    };

    // Boca en primerísimo plano: labios verdes y dientes de oro, con la piel del avatar.
    k.bocaGyro = (x, y, s, abre = 1, o = {}) => {
      const pi = piel("prota"), pe = pelo("prota");
      sitio(x, y, s);
      ruta("M-160 -200 L160 -200 L170 40 C150 120 80 170 0 176 C-80 170 -150 120 -170 40Z", pi, tinta, 4);
      ruta("M-170 40 C-150 120 -80 170 0 176 C80 170 150 120 170 40 L170 110 L-170 110Z", rgba("#6a2b36", .18));
      // pelo cayendo a los lados
      for (const l of [-1, 1]) for (let i = 0; i < 5; i++) {
        const xx = l * (150 + i * 14), on = sin(k.f * .2 + i) * 6;
        curva([xx, -200, xx + l * 6 + on, -60, xx - l * 8 + on, 60, xx + l * 4, 170], tinta, 16);
        curva([xx, -200, xx + l * 6 + on, -60, xx - l * 8 + on, 60, xx + l * 4, 170], i % 2 ? pe : k.mezclaColor(pe, "#ffffff", .25), 11);
      }
      // nariz
      ruta("M-34 -120 C-40 -96 -30 -84 -14 -86 C-6 -78 6 -78 14 -86 C30 -84 40 -96 34 -120", null, tinta, 4);
      oval(-14, -96, 8, 4, rgba("#5a2030", .7)); oval(14, -96, 8, 4, rgba("#5a2030", .7));
      ruta("M-60 -150 Q-50 -110 -40 -100", null, rgba("#6a2b36", .4), 3);
      // labios
      const ab = 30 + 38 * abre;
      ruta("M-112 -20 C-70 -46 -20 -40 0 -32 C20 -40 70 -46 112 -20 C80 " + (ab + 10) + " -80 " + (ab + 10) + " -112 -20Z", "#9fc619", tinta, 4);
      ruta("M-96 -16 C-50 -26 50 -26 96 -16 C60 " + (ab - 6) + " -60 " + (ab - 6) + " -96 -16Z", "#1e0d12");
      if (abre > .1) {
        // dientes de oro con letras grabadas
        sitio(0, -6);
        g.save(); g.beginPath(); g.moveTo(-90, -12); g.bezierCurveTo(-50, -22, 50, -22, 90, -12); g.lineTo(80, ab * .45); g.lineTo(-80, ab * .45); g.closePath(); g.clip();
        rect2(-92, -24, 184, 40 + ab * .3, lineal(0, -20, 0, 30, "#fff3a0", "#e2b52c", "#8a5a10"));
        for (let i = -5; i <= 5; i++) pol([i * 16, -24, i * 16 - 2, 30], null, "#6e420c", 2.4);
        pol([-92, 10, 92, 10], null, "#6e420c", 2.4);
        k.texto("GO!GO!", 0, -2, 12, "#7a4a0a", null, 0, '700 {t}px "Arial Black", sans-serif');
        g.restore();
        fin();
      }
      ruta("M-70 -30 C-40 -40 -10 -34 0 -30", null, rgba("#efffb0", .8), 5);
      ruta("M-112 -20 Q-118 -26 -124 -24", null, tinta, 4);
      ruta("M112 -20 Q118 -26 124 -24", null, tinta, 4);
      // barbilla con la barbita
      ruta("M-24 120 Q0 132 24 120 L16 150 Q0 158 -16 150Z", pe, tinta, 3);
      fin();
    };
    function rect2(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
    k.mezclaColor = (a, b, t) => {
      const A = parseInt(a.slice(1, 7), 16), B = parseInt(b.slice(1, 7), 16);
      const r = (A >> 16) + ((B >> 16) - (A >> 16)) * t, gg = (A >> 8 & 255) + ((B >> 8 & 255) - (A >> 8 & 255)) * t, bb = (A & 255) + ((B & 255) - (A & 255)) * t;
      return "#" + [r, gg, bb].map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
    };

    // Lazo con pesas (la cuerda que gira el protagonista a caballo).
    k.cuerda = (x0, y0, x1, y1, comba, c = "#d8c49a", pesa = true) => {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + comba;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x1, y1);
      g.strokeStyle = tinta; g.lineWidth = 5; g.stroke(); g.strokeStyle = c; g.lineWidth = 3; g.stroke();
      if (pesa) { sitio(x1, y1, 1, Math.atan2(y1 - my, x1 - mx)); pol([-6, -7, 8, -7, 8, 7, -6, 7], "#c9c2b0", tinta, 2); pol([-2, -7, -2, 7], null, "#6a6052", 2); fin(); }
    };

    // Bota pisando (planos del agua y de la mandolina).
    k.pierna = (x, y, s, rot, c, cBota, o = {}) => {
      sitio(x, y, s, rot);
      ruta("M-22 -400 L22 -400 L20 -60 C20 -40 16 -20 18 0 L-20 0 C-18 -30 -22 -80 -22 -120Z", c, tinta, 3);
      ruta("M-24 -110 L24 -110 L26 0 C40 4 70 10 76 24 L74 34 L-26 34 L-24 0Z", cBota, tinta, 3);
      ruta("M-18 -100 L-4 -10", null, rgba("#ffffff", .3), 6);
      pol([-26, 34, 76, 34], null, tinta, 5);
      fin();
    };
    return k;
  };
})();
