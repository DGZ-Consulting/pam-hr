import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { rutaArchivo } from "@/lib/almacen.ts";

/** Enseña las imágenes, los audios y los vídeos de las carpetas. Admite trozos para poder avanzar en un vídeo. */
export async function GET(peticion: Request, { params }: { params: Promise<{ ruta: string[] }> }) {
  let partes: string[];
  try {
    partes = (await params).ruta.map(decodeURIComponent);
  } catch {
    return new Response("No existe", { status: 404 });
  }
  const archivo = await rutaArchivo(partes);
  if (!archivo) return new Response("No existe", { status: 404 });
  const { size } = await stat(archivo.ruta);
  const cabeceras: Record<string, string> = { "Content-Type": archivo.mime, "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600" };

  const pedido = peticion.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
  let [inicio, fin] = [0, size - 1];
  if (pedido && (pedido[1] || pedido[2])) {
    if (pedido[1]) [inicio, fin] = [Number(pedido[1]), pedido[2] ? Math.min(Number(pedido[2]), size - 1) : size - 1];
    else inicio = Math.max(0, size - Number(pedido[2]));
    if (inicio > fin || inicio >= size) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    cabeceras["Content-Range"] = `bytes ${inicio}-${fin}/${size}`;
  }
  cabeceras["Content-Length"] = String(size ? fin - inicio + 1 : 0);
  const cuerpo = size ? (Readable.toWeb(createReadStream(archivo.ruta, { start: inicio, end: fin })) as ReadableStream) : null;
  return new Response(cuerpo, { status: cabeceras["Content-Range"] ? 206 : 200, headers: cabeceras });
}
