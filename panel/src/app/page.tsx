import Link from "next/link";
import { BotonNuevo, Editor } from "@/componentes/editor";
import { Cabecera, Fallos, tonoDe, Vacio } from "@/componentes/piezas";
import { leerArchivos, leerPublicaciones, leerVideos } from "@/lib/almacen.ts";
import { ESTADOS_PUBLICACION, ESTADOS_VIDEO, FORMATOS, opcion, REDES } from "@/lib/esquema.ts";
import { diaCorto, esFecha, hora, hoy } from "@/lib/fechas.ts";
import { relaciones } from "@/lib/relaciones.ts";

export default async function Videos() {
  const { videos, fallos } = await leerVideos();
  const [{ publicaciones, fallos: otros }, rel, portadas] = await Promise.all([
    leerPublicaciones(videos),
    relaciones(videos),
    Promise.all(videos.map(async (v) => [v.id, (await leerArchivos("videos", v.id, "imagenes")).find((a) => a.tipo === "imagen")] as const)),
  ]);
  const portada = new Map(portadas);
  const conFecha = publicaciones.filter((p) => esFecha(p.fecha) && p.estado !== "publicada").sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
  const proximas = conFecha.filter((p) => String(p.fecha).slice(0, 10) >= hoy()).slice(0, 4);
  const pasadas = conFecha.filter((p) => String(p.fecha).slice(0, 10) < hoy()).length;
  const conocidos = new Set(ESTADOS_VIDEO.map((e) => e.valor));
  return (
    <Editor relaciones={rel}>
      <Cabecera titulo="Vídeos"><BotonNuevo tabla="videos" principal /></Cabecera>
      <Fallos fallos={[...fallos, ...otros]} />
      {(proximas.length > 0 || pasadas > 0) && (
        <section className="caja px-5 py-4" aria-label="Próximas publicaciones">
          <h2 className="text-[15px]">Próximas publicaciones</h2>
          {pasadas > 0 && <p className="mt-1 font-semibold text-ambar-t">{pasadas === 1 ? "Hay 1 con la fecha pasada y sin publicar." : `Hay ${pasadas} con la fecha pasada y sin publicar.`} <Link href="/calendario" className="underline underline-offset-2">Ver el calendario</Link></p>}
          <ul className="mt-2 grid gap-x-8 gap-y-1 sm:grid-cols-2">
            {proximas.map((p) => (
              <li key={p.video + p.id} className="min-w-0">
                <Link href={`/videos/${p.video}`} className="group flex items-baseline gap-2">
                  <span className="shrink-0 text-[13px] text-tenue tabular-nums">{diaCorto(String(p.fecha))}, {hora(String(p.fecha))}</span>
                  <span className="truncate font-semibold group-hover:underline">{p.video_titulo}</span>
                  <span className="ml-auto shrink-0 text-[13px] text-tenue">{opcion(REDES, p.red).etiqueta}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {!videos.length ? (
        <Vacio titulo="Todavía no hay vídeos">Crea el primero con un título y de qué va. Cada vídeo tiene su propia carpeta con el guion, las voces, las imágenes y los clips.</Vacio>
      ) : (
        <div className="-mx-4 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6" tabIndex={0} role="region" aria-label="Tablero de vídeos por estado">
          <div className="grid auto-cols-[minmax(150px,1fr)] grid-flow-col gap-3">
            {ESTADOS_VIDEO.map((e) => {
              const suyos = videos.filter((v) => (conocidos.has(v.estado) ? v.estado : "idea") === e.valor);
              if (e.valor === "publicado") suyos.reverse();
              return (
                <section key={e.valor} aria-label={e.etiqueta} className="min-w-0 rounded-lg bg-capa-2 p-2">
                  <h2 className="flex items-center justify-between gap-2 px-1 py-1 text-[13px]">
                    <span className={`rounded-sm px-2 py-0.5 ${tonoDe(ESTADOS_VIDEO, e.valor)}`}>{e.etiqueta}</span>
                    <span className="text-tenue tabular-nums">{suyos.length}</span>
                  </h2>
                  <ul className="mt-2 space-y-2">
                    {suyos.map((v) => {
                      const foto = portada.get(v.id);
                      const pubs = publicaciones.filter((p) => p.video === v.id);
                      return (
                        <li key={v.id}>
                          <Link href={`/videos/${v.id}`} className="group block overflow-hidden rounded-md border border-linea bg-capa hover:border-borde">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            {foto && <img src={foto.url} alt="" loading="lazy" className="aspect-video w-full object-cover" />}
                            <span className="block p-2.5">
                              <span className="block font-semibold break-words group-hover:underline">{v.titulo}</span>
                              <span className="block text-[13px] text-tenue">{v.duracion_seg ? `${v.duracion_seg} s, ` : ""}{opcion(FORMATOS, v.formato).etiqueta.toLowerCase()}</span>
                              {pubs.length > 0 && (
                                <span className="mt-1.5 flex flex-wrap gap-1">
                                  {pubs.map((p) => <span key={p.id} title={opcion(ESTADOS_PUBLICACION, p.estado).etiqueta} className={`rounded-sm px-1.5 text-[12px] font-semibold ${tonoDe(ESTADOS_PUBLICACION, p.estado)}`}>{opcion(REDES, p.red).etiqueta}</span>)}
                                </span>
                              )}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>
      )}
    </Editor>
  );
}
