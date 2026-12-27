import type { Relaciones } from "@/componentes/editor";
import { leerEstilos, leerLista, leerVideos, type Video } from "./almacen.ts";

/** Lo que se puede elegir en los desplegables de los formularios. */
export async function relaciones(videos?: Video[]): Promise<Relaciones> {
  const [vs, estilos, voces] = await Promise.all([videos ?? leerVideos().then((r) => r.videos), leerEstilos(), leerLista("voces").catch(() => [])]);
  return {
    videos: vs.map((v) => ({ id: v.id, texto: `${v.id.split("-")[0]} · ${v.titulo}` })).reverse(),
    estilos: estilos.filas.map((e) => ({ id: e.id, texto: String(e.nombre ?? e.id) })),
    voces: voces.map((v) => ({ id: v.id, texto: String(v.nombre ?? v.id) })),
  };
}
