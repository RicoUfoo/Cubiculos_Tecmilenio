// Verifica que el soporte de mando siga conectado en todas las páginas del juego.
// Úsalo antes de hacer commit o después de un merge:   node static/check-mando.mjs
// Sale con código 1 si falta algo (así se puede enganchar a un hook o a CI).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const dir = dirname(fileURLToPath(import.meta.url));
const leer = f => readFileSync(join(dir, f), "utf8");

// página -> { archivos donde deben estar los ganchos, ganchos que debe definir }
const paginas = {
  "mapa.html":            { ganchos: ["mapa.js"], necesita: ["mandoOrigen", "mandoEstado", "mandoObjetivos"] },
  "plano-espiritual.html": { ganchos: ["plano-espiritual.html"], necesita: ["mandoOrigen", "mandoEstado"] },
  "barberia-jp.html":     { ganchos: ["barberia-jp.html"], necesita: ["mandoOrigen", "mandoEstado"] },
  "duelo-baile.html":     { ganchos: ["duelo-baile.html"], necesita: ["mandoModoBaile", "mandoEstado"] },
};

let fallos = 0;
const mal = t => { fallos++; console.error("✗ " + t); };
const bien = t => console.log("✓ " + t);

for (const [pagina, { ganchos, necesita }] of Object.entries(paginas)) {
  if (/<script[^>]+src="mando\.js(\?[^"]*)?"/.test(leer(pagina))) bien(`${pagina} carga mando.js`);
  else mal(`${pagina} NO carga mando.js (falta <script src="mando.js">)`);
  const codigo = ganchos.map(leer).join("\n");
  for (const g of necesita) {
    if (new RegExp(`window\\.${g}\\s*=`).test(codigo)) bien(`${pagina}: window.${g} definido`);
    else mal(`${pagina}: falta window.${g}`);
  }
}
// mapa.js: el ping pong necesita su marca para que el mando mueva la pala con teclas sostenidas
if (/ee-pp-lienzo/.test(leer("mapa.js"))) bien("mapa.js: ping pong marcado con ee-pp-lienzo");
else mal("mapa.js: el canvas del ping pong perdió la clase ee-pp-lienzo (la pala no se movería con mando)");

if (fallos) { console.error(`\n${fallos} problema(s): el mando está roto en alguna página.`); process.exit(1); }
console.log("\nTodo conectado.");
