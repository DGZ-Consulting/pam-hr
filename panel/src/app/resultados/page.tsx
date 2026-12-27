import type { Metadata } from "next";
import Link from "next/link";
import { ActualizarYoutube, Copiar } from "@/componentes/botones";
import { BotonEditar, Editor } from "@/componentes/editor";
import { Cabecera, Enlace, Fallos, Vacio } from "@/componentes/piezas";
import { leerPublicaciones, leerVideos, version, type Fila } from "@/lib/almacen.ts";
import { opcion, REDES } from "@/lib/esquema.ts";
import { diaCorto, esFecha } from "@/lib/fechas.ts";
import { hayClaveYoutube } from "@/lib/youtube.ts";

export const metadata: Metadata = { title: "Resultados" };
const n = (v: unknown) => (typeof v === "number" ? v.toLocaleString("es") : "–");
const ENCARGO = "Lee las publicaciones con cifras de todos los vídeos (videos/*/publicaciones.json), sus guiones y ganchos.json. Dime qué tienen en común los que más vistas tienen en cada red y qué los que menos, sin sacar conclusiones si hay pocos datos. Actualiza el resultado de los ganchos que ya se hayan probado y proponme tres ideas para los siguientes vídeos.";

export default async function Resultados() {
  const { videos, fallos } = await leerVideos();
  const { publicaciones, fallos: otros } = await leerPublicaciones(videos);
  const hechas = publicaciones.filter((p) => p.estado === "publicada").sort((a, b) => Number(b.vistas ?? -1) - Number(a.vistas ?? -1));
  return (
    <Editor>
      <Cabecera titulo="Resultados" resumen="Qué ha funcionado, para repetirlo.">
        {hayClaveYoutube() && <ActualizarYoutube />}
        {hechas.some((p) => p.vistas != null) && <Copiar texto={ENCARGO} principal>Copiar encargo para Claude</Copiar>}
      </Cabecera>
      <Fallos fallos={[...fallos, ...otros]} />
      {!hechas.length ? <Vacio titulo="Todavía no hay nada publicado">Cuando marques una publicación como «Publicada», aparecerá aquí para apuntar sus cifras.</Vacio> : (
        <div className="caja overflow-x-auto" tabIndex={0} role="region" aria-label="Cifras por publicación">
          <table className="w-full text-left">
            <thead className="text-[13px] text-tenue">
              <tr className="border-b border-linea [&>th]:px-4 [&>th]:py-2.5 [&>th]:font-semibold"><th>Vídeo</th><th>Red</th><th className="text-right">Vistas</th><th className="text-right">Me gusta</th><th className="text-right">Comentarios</th><th className="text-right">Compartidos</th><th>Cifras del</th><th><span className="sr-only">Editar</span></th></tr>
            </thead>
            <tbody className="divide-y divide-linea">
              {hechas.map((p) => {
                const { video, video_titulo, ...fila } = p;
                return (
                  <tr key={video + p.id} className="[&>td]:px-4 [&>td]:py-2.5">
                    <td className="min-w-56"><Link href={`/videos/${video}`} className="font-semibold hover:underline">{video_titulo}</Link>{p.aprendido && <p className="max-w-[52ch] text-tenue">{p.aprendido}</p>}</td>
                    <td className="whitespace-nowrap">{p.enlace ? <Enlace href={p.enlace}>{opcion(REDES, p.red).etiqueta}</Enlace> : opcion(REDES, p.red).etiqueta}</td>
                    <td className="text-right font-bold tabular-nums">{n(p.vistas)}</td>
                    <td className="text-right tabular-nums">{n(p.me_gusta)}</td>
                    <td className="text-right tabular-nums">{n(p.comentarios)}</td>
                    <td className="text-right tabular-nums">{n(p.compartidos)}</td>
                    <td className="whitespace-nowrap text-tenue">{esFecha(p.medido_el) ? diaCorto(p.medido_el) : "Sin apuntar"}</td>
                    <td><BotonEditar tabla="publicaciones" fila={fila as Fila} vista={version(fila as Fila)} video={video} nombre={`las cifras de ${video_titulo}`} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Editor>
  );
}
