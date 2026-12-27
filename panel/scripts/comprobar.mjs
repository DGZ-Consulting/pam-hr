// Revisa que todos los archivos del canal estén bien escritos: node panel/scripts/comprobar.mjs
import { resolve } from "node:path";
process.env.ESTUDIO_RAIZ ??= resolve(import.meta.dirname, "../..");
const A = await import("../src/lib/almacen.ts");
const { ESQUEMA, validar } = await import("../src/lib/esquema.ts");

const fallos = [];
const existen = { videos: new Set(), estilos: new Set(), voces: new Set() };
function revisar(tabla, fila, donde) {
  const { errores } = validar(tabla, (c) => fila[c.nombre]);
  for (const c of ESQUEMA[tabla].campos)
    if (c.apunta && fila[c.nombre] && !existen[c.apunta].has(fila[c.nombre])) errores[c.nombre] = `«${fila[c.nombre]}» no existe en ${c.apunta}.`;
  for (const [campo, aviso] of Object.entries(errores)) fallos.push(`${donde} → ${campo}: ${aviso}`);
  const conocidos = new Set(["id", ...ESQUEMA[tabla].campos.map((c) => c.nombre)]);
  for (const k of Object.keys(fila)) if (!conocidos.has(k)) fallos.push(`${donde} → ${k}: el panel no conoce este campo.`);
}
const intentar = async (tarea, vacio) => tarea().catch((e) => (fallos.push(e.message), vacio));

const { videos, fallos: f1 } = await A.leerVideos();
const { filas: estilos, fallos: f2 } = await A.leerEstilos();
fallos.push(...f1, ...f2);
const [voces, gastos, ganchos] = await Promise.all(["voces", "gastos", "ganchos"].map((n) => intentar(() => A.leerLista(n), [])));
const canal = await intentar(A.leerCanal, null);
for (const v of videos) existen.videos.add(v.id);
for (const e of estilos) existen.estilos.add(e.id);
for (const v of voces) existen.voces.add(v.id);

if (canal) revisar("canal", canal, "canal.json");
for (const e of estilos) revisar("estilos", e, `estilos/${e.id}/estilo.json`);
for (const [tabla, filas] of [["voces", voces], ["gastos", gastos], ["ganchos", ganchos]]) {
  const vistos = new Set();
  for (const f of filas) {
    if (!A.esId(f.id) || f.id.startsWith("sin-id-") || vistos.has(f.id)) fallos.push(`${tabla}.json → «${f.id}»: cada fila necesita un id propio, en minúsculas y con guiones.`);
    vistos.add(f.id);
    revisar(tabla, f, `${tabla}.json, ${f.id}`);
  }
}
let escenas = 0;
let publicaciones = 0;
for (const v of videos) {
  revisar("videos", v, `videos/${v.id}/video.json`);
  for (const [tabla, que] of [["escenas", "la escena"], ["publicaciones", "la red"]]) {
    const vistas = new Set();
    for (const f of await intentar(() => A.leerInternas(v.id, tabla), [])) {
      if (tabla === "escenas") escenas++;
      else publicaciones++;
      const { id, ...fila } = f;
      if (vistas.has(id)) fallos.push(`videos/${v.id}/${tabla}.json → ${que} ${id} está repetida.`);
      vistas.add(id);
      revisar(tabla, fila, `videos/${v.id}/${tabla}.json, ${id}`);
    }
  }
}
if (fallos.length) {
  console.error(`Hay ${fallos.length} ${fallos.length === 1 ? "cosa" : "cosas"} por arreglar:\n- ${fallos.join("\n- ")}`);
  process.exit(1);
}
console.log(`Todo bien: ${videos.length} vídeos, ${escenas} escenas, ${publicaciones} publicaciones, ${ganchos.length} ganchos, ${estilos.length} estilos, ${voces.length} voces y ${gastos.length} gastos.`);
