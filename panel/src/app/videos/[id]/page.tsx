import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AbrirCarpeta, Copiar, SelectorEstado } from "@/componentes/botones";
import { BotonEditar, BotonNuevo, Editor } from "@/componentes/editor";
import { Guion } from "@/componentes/guion";
import { Apartado, Dato, Enlace, Etiqueta, Fallos, Vacio } from "@/componentes/piezas";
import { CARPETAS, ErrorDatos, huella, leerArchivos, leerGuion, leerInternas, leerVideos, version, type Archivo, type Fila, type Interna } from "@/lib/almacen.ts";
import { ESTADOS_ESCENA, ESTADOS_PUBLICACION, ESTADOS_VIDEO, FORMATOS, opcion, REDES } from "@/lib/esquema.ts";
import { encargoDe, PASOS } from "@/lib/encargos.ts";
import { diaLargo, esFecha, hora } from "@/lib/fechas.ts";
import { relaciones } from "@/lib/relaciones.ts";

type Props = { params: Promise<{ id: string }> };
const buscar = async (id: string) => (await leerVideos()).videos.find((v) => v.id === id);
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await buscar((await params).id))?.titulo ?? "Vídeo" };
}

const NOMBRES = { imagenes: "Imágenes", audio: "Audio", clips: "Clips", final: "Vídeo final" };
/** Dónde se sube a mano cada red. */
const SUBIR: Record<string, string> = {
  tiktok: "https://www.tiktok.com/tiktokstudio/upload", youtube: "https://studio.youtube.com", shorts: "https://studio.youtube.com", instagram: "https://www.instagram.com",
};

function Pieza({ a }: { a: Archivo }) {
  return (
    <figure className="min-w-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {a.tipo === "imagen" && <a href={a.url} target="_blank" rel="noreferrer"><img src={a.url} alt={a.nombre} loading="lazy" className="h-56 w-full rounded-md bg-capa-2 object-contain" /></a>}
      {a.tipo === "video" && <video src={a.url} controls preload="metadata" aria-label={a.nombre} className="h-56 w-full rounded-md bg-tinta object-contain" />}
      {a.tipo === "audio" && <audio src={a.url} controls preload="metadata" aria-label={a.nombre} className="w-full" />}
      <figcaption className="mt-1 truncate text-[13px] text-tenue" title={a.nombre}>{a.nombre}</figcaption>
    </figure>
  );
}

export default async function PaginaVideo({ params }: Props) {
  const v = await buscar((await params).id);
  if (!v) notFound();
  const fallos: string[] = [];
  const internas = (t: Interna) => leerInternas(v.id, t).catch((e) => {
    if (!(e instanceof ErrorDatos)) throw e;
    fallos.push(e.message);
    return [] as Fila[];
  });
  const [guion, escenas, publicaciones, rel, ...listas] = await Promise.all([
    leerGuion(v.id), internas("escenas"), internas("publicaciones"), relaciones(), ...CARPETAS.map((c) => leerArchivos("videos", v.id, c)),
  ]);
  const archivos = Object.fromEntries(CARPETAS.map((c, i) => [c, listas[i]!])) as Record<(typeof CARPETAS)[number], Archivo[]>;
  const deEscenas = [...archivos.imagenes, ...archivos.audio, ...archivos.clips];
  const numeros = new Set(escenas.map((e) => Number(e.numero)));
  const sueltos = deEscenas.filter((a) => a.escena === null || !numeros.has(a.escena));
  const total = escenas.reduce((n, e) => n + Number(e.segundos ?? 0), 0);
  const encargo = encargoDe(v);
  const nombreRel = (tabla: "estilos" | "voces", id: unknown) => rel[tabla]?.find((r) => r.id === id)?.texto ?? (id ? `${id} (no existe)` : null);
  const libres = REDES.filter((r) => !publicaciones.some((p) => p.id === r.valor));

  return (
    <Editor relaciones={rel}>
      <div>
        <Link href="/" className="font-semibold text-acento underline-offset-2 hover:underline">Vídeos</Link>
        <div className="mt-1 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <h1 className="min-w-0 max-w-[30ch] text-[28px] break-words">{v.titulo}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <SelectorEstado clave={{ tabla: "videos", id: v.id }} valor={v.estado} opciones={ESTADOS_VIDEO} nombre="este vídeo" />
            <AbrirCarpeta tipo="videos" id={v.id} />
            <BotonEditar tabla="videos" fila={v} vista={version(v)} volverA="/">Editar</BotonEditar>
          </div>
        </div>
      </div>
      <Fallos fallos={fallos} />
      {PASOS[v.estado] && (
        <section className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg bg-verde px-5 py-4" aria-label="Siguiente paso">
          <p className="text-[15px]"><strong>Siguiente paso.</strong> {PASOS[v.estado]!.paso}</p>
          {encargo && <Copiar texto={encargo} principal>Copiar encargo para Claude</Copiar>}
        </section>
      )}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Guion video={v.id} texto={guion} vista={huella(guion)} duracion={typeof v.duracion_seg === "number" ? v.duracion_seg : null} />
        <dl className="caja space-y-3 p-5">
          <Dato nombre="De qué va">{v.idea}</Dato>
          <Dato nombre="Gancho">{v.gancho}</Dato>
          <Dato nombre="Formato">{opcion(FORMATOS, v.formato).etiqueta}</Dato>
          <Dato nombre="Estilo">{nombreRel("estilos", v.estilo)}</Dato>
          <Dato nombre="Voz">{nombreRel("voces", v.voz)}</Dato>
          <Dato nombre="Notas">{v.notas}</Dato>
          <Dato nombre="Carpeta">{`videos/${v.id}`}</Dato>
        </dl>
      </div>

      <section className="space-y-3">
        <Apartado titulo="Escenas" resumen={escenas.length ? `${escenas.length} ${escenas.length === 1 ? "escena" : "escenas"}, ${total} segundos${v.duracion_seg ? ` de ${v.duracion_seg}` : ""}` : undefined}>
          <BotonNuevo tabla="escenas" video={v.id} valores={{ numero: Math.max(0, ...escenas.map((e) => Number(e.numero) || 0)) + 1 }} />
        </Apartado>
        {!escenas.length && <Vacio titulo="Sin escenas">Claude las crea al escribir el guion. También puedes añadirlas a mano.</Vacio>}
        <ol className="space-y-3">
          {escenas.map((e) => {
            const suyos = deEscenas.filter((a) => a.escena === Number(e.numero));
            const [prompt_imagen, prompt_video, locucion] = [e.prompt_imagen, e.prompt_video, e.locucion].map((t) => (t ? String(t) : ""));
            return (
              <li key={e.id} id={`e${e.id}`} className="caja p-5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <h3 className="text-[16px]">Escena {e.numero}</h3>
                  {e.segundos != null && <span className="text-tenue">{e.segundos} s</span>}
                  <div className="ml-auto flex items-center gap-1.5">
                    <SelectorEstado clave={{ tabla: "escenas", id: e.id, video: v.id }} valor={String(e.estado ?? "pendiente")} opciones={ESTADOS_ESCENA} nombre={`la escena ${e.numero}`} />
                    <BotonEditar tabla="escenas" fila={e} vista={version(e)} video={v.id} nombre={`la escena ${e.numero}`} />
                  </div>
                </div>
                <dl className="mt-3 grid gap-x-8 gap-y-3 md:grid-cols-2">
                  <Dato nombre="Qué dice la voz">{locucion}</Dato>
                  <Dato nombre="Qué se ve">{e.en_pantalla}</Dato>
                </dl>
                {e.notas && <p className="mt-3 whitespace-pre-line text-tenue">{e.notas}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  {locucion && <Copiar texto={locucion}>Copiar texto de voz</Copiar>}
                  {prompt_imagen && <Copiar texto={prompt_imagen}>Copiar prompt de imagen</Copiar>}
                  {prompt_video && <Copiar texto={prompt_video}>Copiar prompt de vídeo</Copiar>}
                </div>
                {suyos.length > 0 && <div className="mt-4 grid grid-cols-2 items-end gap-3 sm:grid-cols-3 lg:grid-cols-5">{suyos.map((a) => <Pieza key={a.url} a={a} />)}</div>}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="space-y-3">
        <Apartado titulo="Publicaciones" resumen="Una por red, con su fecha y su texto.">
          {libres.length > 0 && <BotonNuevo tabla="publicaciones" video={v.id} valores={{ red: libres[0]!.valor }} />}
        </Apartado>
        {!publicaciones.length && <Vacio titulo="Sin publicaciones">Añade la primera red y aparecerá en el calendario.</Vacio>}
        <ul className="grid gap-3 lg:grid-cols-2">
          {publicaciones.map((p) => {
            const texto = [p.texto, p.etiquetas].filter(Boolean).join("\n\n");
            return (
              <li key={p.id} className="caja p-5">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-[16px]">{opcion(REDES, p.red).etiqueta}</h3>
                  <Etiqueta opciones={ESTADOS_PUBLICACION} valor={p.estado} />
                  <span className="ml-auto"><BotonEditar tabla="publicaciones" fila={p} vista={version(p)} video={v.id} nombre={`la publicación de ${opcion(REDES, p.red).etiqueta}`} /></span>
                </div>
                <p className="mt-1 text-tenue">{esFecha(p.fecha) ? `${diaLargo(p.fecha)}, ${hora(p.fecha)}` : "Sin fecha"}</p>
                {p.titulo && <p className="mt-3 font-semibold break-words">{p.titulo}</p>}
                {texto && <p className="mt-2 break-words whitespace-pre-line">{texto}</p>}
                {p.vistas != null && <p className="mt-3 font-semibold tabular-nums">{Number(p.vistas).toLocaleString("es")} vistas</p>}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {p.titulo && <Copiar texto={String(p.titulo)}>Copiar título</Copiar>}
                  {texto && <Copiar texto={texto}>Copiar texto</Copiar>}
                  {p.enlace ? <Enlace href={p.enlace}>Ver publicado</Enlace> : <Enlace href={SUBIR[String(p.red)]}>Ir a {opcion(REDES, p.red).etiqueta}</Enlace>}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="space-y-3">
        <Apartado titulo="Archivos" resumen="Los que empiezan por e01, e02… aparecen en su escena." />
        {(["final"] as const).map((c) => (archivos[c].length ? (
          <div key={c} className="caja p-5"><h3>{NOMBRES[c]}</h3><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{archivos[c].map((a) => <Pieza key={a.url} a={a} />)}</div></div>
        ) : null))}
        {sueltos.length > 0 && <div className="caja p-5"><h3>Sin escena</h3><div className="mt-3 grid grid-cols-2 items-end gap-3 sm:grid-cols-3 lg:grid-cols-5">{sueltos.map((a) => <Pieza key={a.url} a={a} />)}</div></div>}
        {!archivos.final.length && !sueltos.length && <Vacio titulo={deEscenas.length ? "Todo está en su escena" : "La carpeta está vacía"}>Guarda aquí lo que descargues de Higgsfield y ElevenLabs: imagenes, audio, clips y final.</Vacio>}
      </section>
    </Editor>
  );
}
