import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BotonNuevo, Editor } from "@/componentes/editor";
import { Mes } from "@/componentes/mes";
import { Cabecera, Fallos } from "@/componentes/piezas";
import { leerPublicaciones, leerVideos, version, type Fila } from "@/lib/almacen.ts";
import { hoy, mesLargo, moverMes, semanas } from "@/lib/fechas.ts";
import { relaciones } from "@/lib/relaciones.ts";

export const metadata: Metadata = { title: "Calendario" };

export default async function Calendario({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const pedido = (await searchParams).mes;
  const mes = typeof pedido === "string" && /^20\d{2}-(0[1-9]|1[0-2])$/.test(pedido) ? pedido : hoy().slice(0, 7);
  const { videos, fallos } = await leerVideos();
  const [{ publicaciones, fallos: otros }, rel] = await Promise.all([leerPublicaciones(videos), relaciones(videos)]);
  const conVista = publicaciones.map((p) => {
    const { video: _v, video_titulo: _t, ...fila } = p;
    return { ...p, vista: version(fila as Fila) };
  });
  const nombre = mesLargo(mes);
  return (
    <Editor relaciones={rel}>
      <Cabecera titulo={nombre[0]!.toUpperCase() + nombre.slice(1)}>
        <Link href={`/calendario?mes=${moverMes(mes, -1)}`} className="boton" aria-label="Mes anterior"><ChevronLeft size={16} aria-hidden /></Link>
        <Link href="/calendario" className="boton">Hoy</Link>
        <Link href={`/calendario?mes=${moverMes(mes, 1)}`} className="boton" aria-label="Mes siguiente"><ChevronRight size={16} aria-hidden /></Link>
        {publicaciones.length > 0 && <a href="/calendario.ics" className="boton" title="Para importarlo en Google Calendar, Apple o Outlook"><Download size={15} aria-hidden /> Exportar</a>}
        {videos.length > 0 && <BotonNuevo tabla="publicaciones" principal />}
      </Cabecera>
      <Fallos fallos={[...fallos, ...otros]} />
      {!videos.length && <p className="text-tenue">Crea primero un vídeo en <Link href="/" className="font-semibold text-acento underline underline-offset-2">Vídeos</Link> y después ponle fecha aquí.</p>}
      <Mes mes={mes} filas={semanas(mes)} hoy={hoy()} publicaciones={conVista} />
    </Editor>
  );
}
