import { leerPublicaciones, leerVideos } from "@/lib/almacen.ts";
import { ESTADOS_PUBLICACION, opcion, REDES } from "@/lib/esquema.ts";
import { esFecha } from "@/lib/fechas.ts";

export const dynamic = "force-dynamic";
const limpio = (t: string) => t.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
/** Las líneas de este formato no pueden pasar de 75 bytes. */
const doblar = (linea: string) => {
  const trozos: string[] = [];
  let actual = "";
  for (const letra of linea) {
    if (Buffer.byteLength(actual + letra) > 73) {
      trozos.push(actual);
      actual = "";
    }
    actual += letra;
  }
  return [...trozos, actual].join("\r\n ");
};

/** El calendario en el formato que importan Google Calendar, Apple y Outlook. */
export async function GET() {
  const { publicaciones } = await leerPublicaciones((await leerVideos()).videos);
  const ahora = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  const eventos = publicaciones.filter((p) => esFecha(p.fecha)).flatMap((p) => [
    "BEGIN:VEVENT",
    `UID:${p.video}-${p.id}@estudio`,
    `DTSTAMP:${ahora}`,
    `DTSTART:${String(p.fecha).replace(/[-:]/g, "")}00`,
    "DURATION:PT30M",
    `SUMMARY:${limpio(`${opcion(REDES, p.red).etiqueta}: ${p.video_titulo}`)}`,
    `DESCRIPTION:${limpio([opcion(ESTADOS_PUBLICACION, p.estado).etiqueta, p.texto, p.etiquetas].filter(Boolean).join("\n"))}`,
    "END:VEVENT",
  ]);
  const cuerpo = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Estudio de videos//ES", ...eventos, "END:VCALENDAR", ""].map(doblar).join("\r\n");
  return new Response(cuerpo, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="calendario.ics"' } });
}
