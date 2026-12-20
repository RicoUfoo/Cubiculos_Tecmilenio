/* SPIN · utilidades de dibujo, paisajes y filtros de imagen de la apertura.
   Todo se dibuja en un lienzo lógico de 960 × 540; los tiempos van en
   fotogramas de 24000/1001 (el mismo reloj que la canción). */
(() => {
  "use strict";
  const W = 960, H = 540, { sin, cos, PI, min, max, abs, floor, sqrt, atan2 } = Math, TAU = PI * 2;
  const lim = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const mezcla = (a, b, t) => a + (b - a) * t;
  const azar = i => { const x = sin(i * 127.1 + 311.7) * 43758.5453; return x - floor(x); };
  const suave = t => (t = lim(t), t * t * (3 - 2 * t));
  const sale = t => (t = lim(t), 1 - (1 - t) ** 3);
  const entra = t => (t = lim(t), t ** 3);
  const tinta = "#130e29";
  function rgba(hex, a) {
    const n = parseInt(hex.slice(1, 7), 16);
    return "rgba(" + (n >> 16) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")";
  }

  window.SpinKit = g => {
    const k = { g, W, H, TAU, lim, mezcla, azar, suave, sale, entra, tinta, rgba, f: 0 };

    // ───────────── primitivas ─────────────
    const sitio = k.sitio = (x, y, s = 1, r = 0, sy = s) => {
      g.save(); g.translate(x, y); if (r) g.rotate(r); if (s !== 1 || sy !== 1) g.scale(s, sy);
    };
    const fin = k.fin = () => g.restore();
    const pinta = k.pinta = (c, b, n = 1) => {
      if (c) { g.fillStyle = c; g.fill(); }
      if (b) { g.strokeStyle = b; g.lineWidth = n; g.stroke(); }
    };
    const pol = k.pol = (p, c, b, n) => {
      g.beginPath(); g.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      if (c) g.closePath();
      pinta(c, b, n);
    };
    const oval = k.oval = (x, y, rx, ry, c, b, n, r = 0) => {
      g.beginPath(); g.ellipse(x, y, abs(rx) + 1e-3, abs(ry) + 1e-3, r, 0, TAU); pinta(c, b, n);
    };
    const rutas = new Map();
    const ruta = k.ruta = (d, c, b, n) => {
      let p = rutas.get(d);
      if (!p) { if (rutas.size > 900) rutas.clear(); p = new Path2D(d); rutas.set(d, p); }
      if (c) { g.fillStyle = c; g.fill(p); }
      if (b) { g.strokeStyle = b; g.lineWidth = n || 1; g.stroke(p); }
    };
    const rect = k.rect = (c, x = 0, y = 0, w = W, h = H) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const paradas = (l, cs) => cs.forEach((c, i) => Array.isArray(c) ? l.addColorStop(c[0], c[1]) : l.addColorStop(i / (cs.length - 1), c));
    const lineal = k.lineal = (x0, y0, x1, y1, ...cs) => { const l = g.createLinearGradient(x0, y0, x1, y1); paradas(l, cs); return l; };
    const radial = k.radial = (x, y, r0, r1, ...cs) => { const l = g.createRadialGradient(x, y, r0, x, y, r1); paradas(l, cs); return l; };
    const capa = k.capa = (modo, a, fn) => {
      g.save(); if (modo) g.globalCompositeOperation = modo; g.globalAlpha *= a; fn(); g.restore();
    };
    k.recorte = (fn, dibujo) => { g.save(); g.beginPath(); fn(); g.clip(); dibujo(); g.restore(); };
    // Trazo suave que pasa por los puntos (para crines, colas, cuerdas y estelas).
    const curva = k.curva = (p, c, n, cierra = false, relleno) => {
      g.beginPath(); g.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length - 2; i += 2) {
        const mx = (p[i] + p[i + 2]) / 2, my = (p[i + 1] + p[i + 3]) / 2;
        g.quadraticCurveTo(p[i], p[i + 1], mx, my);
      }
      g.lineTo(p[p.length - 2], p[p.length - 1]);
      if (cierra) g.closePath();
      if (relleno) { g.fillStyle = relleno; g.fill(); }
      if (c) { g.strokeStyle = c; g.lineWidth = n; g.lineCap = g.lineJoin = "round"; g.stroke(); }
    };
    const estrella = k.estrella = (x, y, r, c, n = 5, a = 0, dentro = .45, b, bn = 1) => {
      const p = [];
      for (let i = 0; i < n * 2; i++) {
        const t = PI * i / n + a - PI / 2, d = r * (i % 2 ? dentro : 1);
        p.push(x + d * cos(t), y + d * sin(t));
      }
      pol(p, c, b, bn);
    };
    k.destellito = (x, y, r, c = "#fff", a = 0) => {
      estrella(x, y, r, c, 4, a, .12);
      oval(x, y, r * .35, r * .35, rgba(c.length === 4 ? "#ffffff" : c, .8));
    };
    k.texto = (s, x, y, tam, c, b, n = 0, fuente = '400 {t}px ArchivoP3, "Arial Black", Impact, sans-serif', alinea = "center") => {
      g.font = fuente.replace("{t}", tam); g.textAlign = alinea; g.textBaseline = "middle";
      if (b && n) { g.strokeStyle = b; g.lineWidth = n; g.lineJoin = "round"; g.strokeText(s, x, y); }
      if (c) { g.fillStyle = c; g.fillText(s, x, y); }
    };

    // ───────────── cielo, nubes y suelo ─────────────
    k.cielo = (hz, ...cs) => rect(lineal(0, 0, 0, hz, ...cs), 0, 0, W, hz + 2);
    // Cúmulo de anime: contorno azul, cuerpo en sombra y luz arriba a la izquierda.
    k.nube = (x, y, s, sem = 0, c = {}) => {
      const luz = c.luz || "#fbfdff", sombra = c.sombra || "#b8d4f0", borde = c.borde || "#88a8dc";
      const n = c.n || 7 + floor(azar(sem) * 4), ancho = c.ancho || 200, alto = c.alto || 1, bolas = [];
      for (let i = 0; i < n; i++) {
        const u = n === 1 ? 0 : i / (n - 1) - .5, r = (30 + 34 * azar(sem + i * 3.1)) * (1 - abs(u) * 1.05);
        bolas.push([u * ancho + (azar(sem + i) - .5) * 24, -r * .5 - (1 - abs(u) * 2) * 46 * alto * (.4 + azar(sem + i * 7)), r]);
      }
      sitio(x, y, s);
      g.save(); g.beginPath(); g.rect(-900, -900, 1800, 900); g.clip();
      const dibuja = (dx, dy, e, extra, col) => {
        g.beginPath();
        for (const [bx, by, r] of bolas) { const R = r * e + extra; g.moveTo(bx + dx + R, by + dy); g.arc(bx + dx, by + dy, R, 0, TAU); }
        g.fillStyle = col; g.fill();
      };
      if (borde) dibuja(0, 0, 1, 3.5, borde);
      dibuja(0, 0, 1, 0, sombra);
      dibuja(-6, -8, .84, 0, luz);
      if (c.brillo) dibuja(-12, -16, .5, 0, c.brillo);
      g.restore(); fin();
    };
    // Estela de cirro: franja blanca afilada, como las rayas del cielo del anime.
    k.estela = (x, y, largo, grueso, ang, c = "#e8f6ff") => {
      sitio(x, y, 1, ang);
      ruta("M0 0 C" + largo * .3 + " " + -grueso + " " + largo * .7 + " " + -grueso + " " + largo + " 0 C" + largo * .7 + " " + grueso * .4 + " " + largo * .3 + " " + grueso * .4 + " 0 0Z", c);
      fin();
    };
    k.arena = (hz, c1 = "#f1e2a8", c2 = "#d4b56d", c3 = "#a07c3a", sem = 0, motas = 160) => {
      rect(lineal(0, hz, 0, H, c1, c2, c3), 0, hz, W, H - hz);
      for (let i = 0; i < motas; i++) {
        const v = azar(i + sem), y = hz + (H - hz) * v * v, e = .4 + (y - hz) / (H - hz) * 2.6;
        oval(azar(i * 3 + sem) * W, y, 3 * e, e * .8, i % 3 ? rgba(c3, .35) : rgba("#fff8dc", .45));
      }
    };
    k.mar = (y, h, c1 = "#2a5f9c", c2 = "#7fd0e0", espuma = "#f4fbff") => {
      rect(lineal(0, y, 0, y + h, c1, c2), 0, y, W, h);
      for (let i = 0; i < 26; i++) {
        const yy = y + h * azar(i * 5), x = (azar(i) * W + k.f * (1 + azar(i * 2)) * .6) % (W + 80) - 40;
        pol([x, yy, x + 20 + azar(i * 9) * 50, yy], null, rgba(espuma, .7), 1.2);
      }
      pol([0, y + h, W, y + h], null, espuma, 3);
    };
    k.monte = (y, pts, c, b) => {
      const p = [0, H, 0, y];
      for (let i = 0; i < pts.length; i += 2) p.push(pts[i], y - pts[i + 1]);
      p.push(W, y, W, H);
      pol(p, c, b, 2);
    };
    // Meseta del desierto (las rocas del oeste que se ven detrás de los jinetes).
    k.meseta = (x, y, w, h, c, sombra) => {
      pol([x, y, x + w * .08, y - h, x + w * .9, y - h * 1.02, x + w, y], c);
      pol([x + w * .55, y - h, x + w * .9, y - h * 1.02, x + w, y, x + w * .62, y], sombra);
      pol([x + w * .05, y - h * .7, x + w * .95, y - h * .72], null, rgba("#ffffff", .18), 2);
    };
    k.globo = (x, y, s, c1 = "#7fc63a", c2 = "#d9f39a", banda = "#4f8f2a") => {
      sitio(x, y, s);
      ruta("M0 -60 C34 -60 40 -24 26 0 L10 22 H-10 L-26 0 C-40 -24 -34 -60 0 -60Z", c1, tinta, 1.6);
      ruta("M0 -60 C14 -60 16 -24 11 0 L5 22 H-5 L-11 0 C-16 -24 -14 -60 0 -60Z", c2);
      ruta("M-28 -6 Q0 2 28 -6", null, banda, 4);
      ruta("M-24 -34 C-26 -50 -12 -58 0 -60", null, rgba("#ffffff", .6), 3);
      pol([-9, 22, -6, 32, 6, 32, 9, 22], null, "#5a3b22", 1);
      pol([-6, 32, 6, 32, 6, 40, -6, 40], "#8a5a2b", tinta, 1);
      fin();
    };
    k.globoRayas = (x, y, s, c1 = "#d8314a", c2 = "#f6efe2") => {
      sitio(x, y, s);
      ruta("M0 -60 C34 -60 40 -24 26 0 L10 22 H-10 L-26 0 C-40 -24 -34 -60 0 -60Z", c2, tinta, 1.4);
      for (const e of [-.66, 0, .66]) {
        g.save(); g.scale(1, 1);
        ruta("M" + e * 26 + " -60 C" + (e * 40 + 8) + " -40 " + (e * 34 + 6) + " -8 " + e * 14 + " 22 L" + (e * 14 - 6) + " 22 C" + (e * 34 - 4) + " -8 " + (e * 40 - 6) + " -40 " + e * 26 + " -60Z", c1);
        g.restore();
      }
      pol([-6, 32, 6, 32, 6, 40, -6, 40], "#6a4422", tinta, 1);
      fin();
    };
    // Fuego artificial: varillas que se abren desde el centro y chispas que caen.
    k.fuegos = (x, y, r, t, c = "#ffd2f4", n = 34, sem = 0) => {
      if (t <= 0 || t >= 1) return;
      const e = sale(t), a = 1 - entra(t);
      capa("lighter", a, () => {
        oval(x, y, r * .5 * (1 - t), r * .5 * (1 - t), radial(x, y, 0, r * .5, "#ffffff", rgba(c, 0)));
        for (let i = 0; i < n; i++) {
          const ang = i / n * TAU + azar(i + sem) * .2, d = r * e * (.6 + .4 * azar(i * 3 + sem)), cx = x + cos(ang) * d, cy = y + sin(ang) * d + t * t * r * .3;
          pol([x + cos(ang) * d * .55, y + sin(ang) * d * .55 + t * t * r * .2, cx, cy], null, c, 2);
          k.destellito(cx, cy, 4 + 4 * azar(i), "#ffffff", i);
        }
      });
    };
    k.cactus = (x, y, s, c, borde) => {
      sitio(x, y, s);
      ruta("M-8 0 V-120 Q-8 -132 0 -132 Q8 -132 8 -120 V0Z M-8 -60 H-26 Q-34 -60 -34 -70 V-96 Q-34 -104 -28 -104 Q-22 -104 -22 -96 V-74 H-8Z M8 -44 H24 Q32 -44 32 -54 V-84 Q32 -92 26 -92 Q20 -92 20 -84 V-58 H8Z", c, borde, 2);
      fin();
    };
    function girasolPlano(q, kk) {
      for (let capaP = 0; capaP < 2; capaP++) for (let i = 0; i < 22; i++) {
        kk.sitio(0, 0, 1, i / 22 * TAU + capaP * .14);
        kk.ruta("M0 -26 C8 -40 6 -58 0 -66 C-6 -58 -8 -40 0 -26Z", capaP ? "#ffd21f" : "#e9a312", "#6b4a06", 1.2);
        kk.ruta("M0 -30 C3 -42 2 -54 0 -60", null, rgba("#fff6b0", .6), 1.2);
        kk.fin();
      }
      kk.oval(0, 0, 30, 30, kk.radial(-6, -6, 2, 32, "#6b3d14", "#3a1d08", "#1c0c03"), tinta, 1.5);
      for (let i = 0; i < 60; i++) {
        const a = i * 2.39996, d = sqrt(i / 60) * 26;
        kk.oval(cos(a) * d, sin(a) * d, 1.6, 1.6, i % 2 ? "#a36a1e" : "#24110a");
      }
    }
    k.girasol = (x, y, s, giro = 0) => {
      const sp = k.sprite("girasol", 140, 140, (kk, q) => { q.translate(70, 70); girasolPlano(q, kk); }, 3);
      sitio(x, y, s, giro); g.drawImage(sp, -70, -70, 140, 140); fin();
    };
    k.mariposa = (x, y, s, aleteo, c = "#d8c49a", b = "#4a3a22") => {
      sitio(x, y, s);
      const e = .25 + .75 * abs(cos(aleteo));
      for (const l of [-1, 1]) {
        g.save(); g.scale(l * e, 1);
        ruta("M0 0 C10 -30 40 -44 46 -30 C50 -16 30 -6 0 0Z M0 0 C18 4 34 14 28 28 C20 36 6 22 0 0Z", c, b, 1.4);
        ruta("M6 -6 C18 -24 34 -32 40 -28", null, rgba(b, .6), 1);
        g.restore();
      }
      pol([0, -10, 0, 16], null, b, 3);
      fin();
    };

    // ───────────── luz ─────────────
    k.destello = (x, y, r, c = "#fff3c4", a = 1) => {
      capa("lighter", a, () => {
        oval(x, y, r * 3, r * 3, radial(x, y, 0, r * 3, rgba(c, .55), rgba(c, .12), rgba(c, 0)));
        oval(x, y, r, r, radial(x, y, 0, r, "#ffffff", rgba(c, .9), rgba(c, 0)));
        oval(x, y, r * 9, r * .16, radial(x, y, 0, r * 9, rgba(c, .7), rgba(c, 0)));
        for (let i = 0; i < 8; i++) {
          const ang = i / 8 * TAU + k.f * .004, L = r * (2.4 + 1.6 * (i % 2));
          pol([x, y, x + cos(ang - .02) * L, y + sin(ang - .02) * L, x + cos(ang + .02) * L, y + sin(ang + .02) * L], rgba(c, .35));
        }
        // fantasmas de lente sobre la diagonal
        for (let i = 1; i < 4; i++) {
          const u = i * .32, px = mezcla(x, W - x, u), py = mezcla(y, H - y, u);
          oval(px, py, r * (.3 + i * .12), r * (.3 + i * .12), rgba(i % 2 ? "#9fe8ff" : "#ffb48a", .12));
        }
      });
    };
    k.rayosDios = (x, y, ang, abre, largo, n, c, a = .25, sem = 0) => {
      capa("screen", a, () => {
        for (let i = 0; i < n; i++) {
          const t = ang + (i / (n - 1) - .5) * abre + sin(k.f * .02 + i) * .01, w = .012 + azar(i + sem) * .03;
          pol([x, y, x + cos(t - w) * largo, y + sin(t - w) * largo, x + cos(t + w) * largo, y + sin(t + w) * largo], lineal(x, y, x + cos(t) * largo, y + sin(t) * largo, rgba(c, .9), rgba(c, 0)));
        }
      });
    };
    // Líneas de velocidad radiales (como en el manga).
    k.velocidad = (cx, cy, r0, c, n = 60, a = 1, sem = 0) => {
      capa(null, a, () => {
        for (let i = 0; i < n; i++) {
          const t = azar(i + sem + floor(k.f / 2) * 13) * TAU, w = .004 + azar(i * 7 + sem) * .012, r = r0 * (1 + azar(i * 3) * .6);
          pol([cx + cos(t) * r, cy + sin(t) * r, cx + cos(t - w) * 1200, cy + sin(t - w) * 1200, cx + cos(t + w) * 1200, cy + sin(t + w) * 1200], c);
        }
      });
    };
    k.burbujas = (n, sem, c = "#ffffff", sube = 2, a = .8, tam = 1) => {
      for (let i = 0; i < n; i++) {
        const r = (3 + azar(i * 4 + sem) * 12) * tam, x = azar(i + sem) * W + sin(k.f * .1 + i) * 6;
        const y = (azar(i * 2 + sem) * (H + 60) - k.f * sube * (.5 + azar(i * 3))) % (H + 60);
        const yy = y < -30 ? y + H + 60 : y;
        oval(x, yy, r, r, rgba(c, a * .12), rgba(c, a), 1.3);
        oval(x - r * .35, yy - r * .35, r * .25, r * .2, rgba("#ffffff", a));
      }
    };

    // ───────────── filtros (post-proceso del cuadro completo) ─────────────
    const copia = document.createElement("canvas"), cc = copia.getContext("2d");
    const canal = document.createElement("canvas"), ca = canal.getContext("2d");
    const conFiltro = "filter" in g;
    k.conFiltro = conFiltro;
    function medir(cv) { if (cv.width !== g.canvas.width || cv.height !== g.canvas.height) { cv.width = g.canvas.width; cv.height = g.canvas.height; } }
    function copiar() {
      medir(copia);
      cc.setTransform(1, 0, 0, 1, 0, 0); cc.globalCompositeOperation = "copy"; cc.filter = "none"; cc.globalAlpha = 1;
      cc.drawImage(g.canvas, 0, 0);
    }
    // Vuelve a pintar el cuadro sobre sí mismo con un filtro CSS (desenfoque, contraste, tono...).
    k.filtro = (css, a = 1, modo = "source-over", dx = 0, dy = 0, esc = 1) => {
      if (!conFiltro && css !== "none") return;
      copiar();
      const e = g.canvas.width / W;
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.globalCompositeOperation = modo; g.filter = css;
      if (esc !== 1) { g.translate(g.canvas.width / 2, g.canvas.height / 2); g.scale(esc, esc); g.translate(-g.canvas.width / 2, -g.canvas.height / 2); }
      g.drawImage(copia, dx * e, dy * e);
      g.restore();
    };
    k.brillo = (a = .35, r = 10) => k.filtro("blur(" + r + "px) brightness(1.15)", a, "screen");
    k.gris = (a = 1) => capa("saturation", a, () => rect("#808080"));
    k.tono = (c, a = 1, modo = "color") => capa(modo, a, () => rect(c));
    // Aberración cromática: separa rojo y azul en direcciones opuestas.
    k.separar = (dx, dy = 0) => {
      copiar(); medir(canal);
      const e = g.canvas.width / W;
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.filter = "none";
      g.fillStyle = "#000"; g.fillRect(0, 0, g.canvas.width, g.canvas.height);
      g.globalCompositeOperation = "lighter";
      for (const [c, s] of [["#ff0000", -1], ["#00ff00", 0], ["#0000ff", 1]]) {
        ca.setTransform(1, 0, 0, 1, 0, 0);
        ca.globalCompositeOperation = "copy"; ca.drawImage(copia, 0, 0);
        ca.globalCompositeOperation = "multiply"; ca.fillStyle = c; ca.fillRect(0, 0, canal.width, canal.height);
        g.drawImage(canal, s * dx * e, s * dy * e);
      }
      g.restore();
    };
    // Franjas desplazadas en horizontal (glitch de cinta).
    k.cortes = (n, amp, sem = 0) => {
      copiar();
      const e = g.canvas.width / W;
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      for (let i = 0; i < n; i++) {
        const y = azar(i + sem) * H, h = 3 + azar(i * 5 + sem) * 26, dx = (azar(i * 9 + sem) - .5) * 2 * amp;
        g.drawImage(copia, 0, y * e, copia.width, h * e, dx * e, y * e, copia.width, h * e);
      }
      g.restore();
    };
    // Grano de película: tres texturas de ruido (gris con alfa) que se alternan cada fotograma.
    // Se mezclan en modo normal: da el mismo grano que "overlay" y cuesta mucho menos.
    let patrones = null;
    function hacerRuido(s) {
      const c = document.createElement("canvas"); c.width = c.height = 192;
      const q = c.getContext("2d"), im = q.createImageData(192, 192);
      for (let i = 0; i < im.data.length; i += 4) {
        const v = azar(i * .37 + s * 91.7);
        im.data[i] = im.data[i + 1] = im.data[i + 2] = v > .5 ? 255 : 0; im.data[i + 3] = abs(v - .5) * 2 * 255;
      }
      q.putImageData(im, 0, 0);
      return g.createPattern(c, "repeat");
    }
    k.grano = (a = .08) => {
      if (!patrones) patrones = [0, 1, 2].map(hacerRuido);
      const i = floor(k.f) % 3;
      g.save(); g.globalAlpha = min(1, a * .85);
      g.translate(-azar(floor(k.f)) * 190, -azar(floor(k.f) + 7) * 190);
      g.fillStyle = patrones[i]; g.fillRect(0, 0, W + 200, H + 200);
      g.restore();
    };
    // Sprites: dibujos fijos que se pintan una vez en un lienzo aparte y luego solo se copian.
    const sprites = new Map();
    k.sprite = (clave, w, h, dibuja, res = 2) => {
      let c = sprites.get(clave);
      if (!c) {
        c = document.createElement("canvas"); c.width = w * res; c.height = h * res;
        const q = c.getContext("2d"); q.scale(res, res); q.lineJoin = q.lineCap = "round";
        const k2 = window.SpinKit(q); k2.f = 0;
        dibuja(k2, q);
        sprites.set(clave, c);
      }
      return c;
    };
    k.vineta = (fuerza, c = "#000000", dentro = .3, forma = 1) => {
      if (fuerza <= 0) return;
      sitio(W / 2, H / 2, 1, 0, forma);
      rect(radial(0, 0, H * dentro, W * .62, rgba(c, 0), rgba(c, fuerza * .55), rgba(c, fuerza)), -W, -H, W * 2, H * 2);
      fin();
    };
    // Trama de puntos (el tramado de color de las ilustraciones de JoJo).
    const tramas = new Map();
    k.trama = (c = "#170a39", a = .3, paso = 8, r = 1.2) => {
      const clave = c + paso + r;
      if (!tramas.has(clave)) {
        const p = document.createElement("canvas"); p.width = p.height = paso;
        const q = p.getContext("2d"); q.fillStyle = c;
        q.beginPath(); q.arc(paso / 4, paso / 4, r, 0, TAU); q.arc(paso * .75, paso * .75, r, 0, TAU); q.fill();
        tramas.set(clave, g.createPattern(p, "repeat"));
      }
      capa("multiply", a, () => rect(tramas.get(clave)));
    };
    // Película vieja: rayas verticales, polvo y parpadeo.
    k.pelicula = (a = 1) => {
      const q = floor(k.f);
      capa(null, a, () => {
        for (let i = 0; i < 3; i++) if (azar(q * 3 + i) > .45) {
          const x = azar(q * 7 + i) * W;
          pol([x, 0, x + (azar(q + i) - .5) * 6, H], null, rgba(azar(i + q) > .5 ? "#ffffff" : "#000000", .35), .8 + azar(q * 5 + i));
        }
        for (let i = 0; i < 26; i++) oval(azar(q * 11 + i) * W, azar(q * 13 + i) * H, .8 + azar(i * q) * 2.4, .8 + azar(i + q) * 1.5, rgba(i % 3 ? "#ffffff" : "#000000", .5));
      });
    };
    k.fundido = (c, a) => { if (a > 0) capa(null, lim(a), () => rect(c)); };
    return k;
  };
})();
