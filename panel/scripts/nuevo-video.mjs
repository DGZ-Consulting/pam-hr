// Crea la carpeta de un vídeo con su número y sus archivos: node panel/scripts/nuevo-video.mjs "Título del vídeo"
import { resolve } from "node:path";
process.env.ESTUDIO_RAIZ ??= resolve(import.meta.dirname, "../..");
const { crearVideo } = await import("../src/lib/almacen.ts");
const { validar } = await import("../src/lib/esquema.ts");

const titulo = process.argv.slice(2).join(" ").trim();
if (!titulo) {
  console.error('Falta el título: node panel/scripts/nuevo-video.mjs "Título del vídeo"');
  process.exit(1);
}
const { datos } = validar("videos", (c) => (c.nombre === "titulo" ? titulo : c.porDefecto));
console.log(`Creado: videos/${await crearVideo(datos)}/`);
