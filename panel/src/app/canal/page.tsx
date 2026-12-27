import type { Metadata } from "next";
import { AbrirCarpeta, Copiar } from "@/componentes/botones";
import { BotonEditar, BotonNuevo, Editor } from "@/componentes/editor";
import { Apartado, Cabecera, Dato, Enlace, Fallos, Vacio } from "@/componentes/piezas";
import { leerArchivos, leerCanal, leerEstilos, leerLista, version } from "@/lib/almacen.ts";

export const metadata: Metadata = { title: "Canal y estilos" };

export default async function Canal() {
  const [canal, { filas: estilos, fallos }, voces] = await Promise.all([leerCanal(), leerEstilos(), leerLista("voces")]);
  const imagenes = await Promise.all(estilos.map((e) => leerArchivos("estilos", e.id)));
  const vacio = !canal.tema && !canal.publico && !canal.tono && !canal.reglas;
  return (
    <Editor>
      <Cabecera titulo="Canal y estilos" resumen="Lo que hace que todos tus vídeos se parezcan. Claude lo lee antes de escribir." />
      <Fallos fallos={fallos} />
      <section className="caja p-5">
        <Apartado titulo={String(canal.nombre)}><BotonEditar tabla="canal" fila={canal} vista={version(canal)}>{vacio ? "Rellenar la ficha" : "Editar"}</BotonEditar></Apartado>
        {vacio ? <p className="mt-2 text-tenue">Cuenta de qué trata, para quién es y cómo habla. Sin esto, Claude escribe guiones para cualquiera.</p> : (
          <dl className="mt-4 grid gap-x-8 gap-y-4 md:grid-cols-2">
            <Dato nombre="De qué trata">{canal.tema}</Dato>
            <Dato nombre="Para quién es">{canal.publico}</Dato>
            <Dato nombre="Cómo habla">{canal.tono}</Dato>
            <Dato nombre="Lo que siempre o nunca se hace">{canal.reglas}</Dato>
          </dl>
        )}
        {(canal.tiktok || canal.youtube) && <p className="mt-4 flex gap-4"><Enlace href={canal.tiktok}>TikTok</Enlace><Enlace href={canal.youtube}>YouTube</Enlace></p>}
      </section>
      <section className="space-y-3">
        <Apartado titulo="Estilos" resumen="El bloque que se repite en los prompts de Higgsfield, con sus imágenes de referencia."><BotonNuevo tabla="estilos" /></Apartado>
        {!estilos.length && <Vacio titulo="Todavía no hay estilos">Crea uno con el prompt que mejor te funcione y deja sus imágenes en la carpeta.</Vacio>}
        <ul className="grid gap-3 lg:grid-cols-2">
          {estilos.map((e, i) => (
            <li key={e.id} className="caja p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0"><h3 className="text-[16px] break-words">{e.nombre}</h3>{e.uso && <p className="text-tenue">{e.uso}</p>}</div>
                <BotonEditar tabla="estilos" fila={e} vista={version(e)} nombre={String(e.nombre)} />
              </div>
              {imagenes[i]!.some((a) => a.tipo === "imagen") && (
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {imagenes[i]!.filter((a) => a.tipo === "imagen").slice(0, 8).map((a) => <a key={a.url} href={a.url} target="_blank" rel="noreferrer"><img src={a.url} alt={a.nombre} loading="lazy" className="aspect-square w-full rounded-md object-cover" /></a>)}
                </div>
              )}
              <dl className="mt-3 space-y-3">
                <Dato nombre="Bloque de estilo">{e.prompt_base}</Dato>
                <Dato nombre="Qué evitar">{e.evitar}</Dato>
                <Dato nombre="Modelo preferido">{e.modelo}</Dato>
                <Dato nombre="Notas">{e.notas}</Dato>
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                {e.prompt_base && <Copiar texto={String(e.prompt_base)}>Copiar bloque</Copiar>}
                <AbrirCarpeta tipo="estilos" id={e.id} />
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="space-y-3">
        <Apartado titulo="Voces" resumen="Las de ElevenLabs que usa el canal."><BotonNuevo tabla="voces" /></Apartado>
        {!voces.length && <Vacio titulo="Todavía no hay voces">Apunta el nombre y el ID de la voz para no tener que buscarla cada vez.</Vacio>}
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {voces.map((v) => (
            <li key={v.id} className="caja p-5">
              <div className="flex items-start justify-between gap-3"><h3 className="text-[16px] break-words">{v.nombre}</h3><BotonEditar tabla="voces" fila={v} vista={version(v)} nombre={String(v.nombre)} /></div>
              <dl className="mt-2 space-y-2">
                <Dato nombre="Para qué se usa">{v.uso}</Dato>
                <Dato nombre="Ajustes">{v.ajustes}</Dato>
                <Dato nombre="ID">{v.id_elevenlabs}</Dato>
                <Dato nombre="Notas">{v.notas}</Dato>
              </dl>
              {v.id_elevenlabs && <div className="mt-3"><Copiar texto={String(v.id_elevenlabs)}>Copiar ID</Copiar></div>}
            </li>
          ))}
        </ul>
      </section>
    </Editor>
  );
}
