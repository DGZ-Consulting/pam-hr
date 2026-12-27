import type { Metadata } from "next";
import Link from "next/link";
import { BotonEditar, BotonNuevo, Editor } from "@/componentes/editor";
import { Cabecera, Vacio } from "@/componentes/piezas";
import { leerLista, leerVideos, version } from "@/lib/almacen.ts";
import { HERRAMIENTAS, opcion, TIPOS_GASTO } from "@/lib/esquema.ts";
import { diaCorto, esFecha, hoy, mesLargo } from "@/lib/fechas.ts";
import { relaciones } from "@/lib/relaciones.ts";

export const metadata: Metadata = { title: "Créditos" };
const n = (v: number) => v.toLocaleString("es", { maximumFractionDigits: 2 });

export default async function Creditos() {
  const [gastos, { videos }] = await Promise.all([leerLista("gastos"), leerVideos()]);
  gastos.sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  const titulos = new Map(videos.map((v) => [v.id, v.titulo]));
  const mes = hoy().slice(0, 7);
  // Los créditos de cada herramienta valen distinto: no se suman entre sí.
  const sumas = HERRAMIENTAS.map((h) => {
    const suyos = gastos.filter((g) => g.herramienta === h.valor);
    const suma = (filas: typeof suyos) => filas.reduce((t, g) => t + (Number(g.creditos) || 0), 0);
    return { ...h, cuantos: suyos.length, total: suma(suyos), delMes: suma(suyos.filter((g) => String(g.fecha).startsWith(mes))) };
  }).filter((h) => h.cuantos);
  return (
    <Editor relaciones={await relaciones(videos)}>
      <Cabecera titulo="Créditos" resumen="Lo que cuesta cada generación y lo que se aprende de ella."><BotonNuevo tabla="gastos" valores={{ fecha: hoy() }} principal /></Cabecera>
      {!gastos.length ? <Vacio titulo="Todavía no hay gastos">Claude los apunta cuando genera algo. También puedes añadirlos a mano.</Vacio> : (
        <>
          <dl className="grid gap-3 sm:grid-cols-3">
            {sumas.map((s) => <div key={s.valor} className="caja p-5"><dt className="font-semibold">{s.etiqueta}, {mesLargo(mes)}</dt><dd className="text-[26px] font-bold tabular-nums">{n(s.delMes)}</dd><dd className="text-tenue">{n(s.total)} en total</dd></div>)}
          </dl>
          <div className="caja overflow-x-auto" tabIndex={0} role="region" aria-label="Lista de gastos">
            <table className="w-full text-left">
              <thead className="text-[13px] text-tenue"><tr className="border-b border-linea [&>th]:px-4 [&>th]:py-2.5 [&>th]:font-semibold"><th>Fecha</th><th>Herramienta</th><th>Tipo</th><th className="text-right">Créditos</th><th>Vídeo</th><th>Qué ha funcionado y qué no</th><th><span className="sr-only">Editar</span></th></tr></thead>
              <tbody className="divide-y divide-linea">
                {gastos.map((g) => (
                  <tr key={g.id} className="align-top [&>td]:px-4 [&>td]:py-2.5">
                    <td className="whitespace-nowrap">{esFecha(g.fecha) ? diaCorto(g.fecha) : g.fecha}</td>
                    <td>{opcion(HERRAMIENTAS, g.herramienta).etiqueta}{g.modelo && <span className="block text-tenue">{g.modelo}</span>}</td>
                    <td>{opcion(TIPOS_GASTO, g.tipo).etiqueta}</td>
                    <td className="text-right font-bold tabular-nums">{n(Number(g.creditos) || 0)}</td>
                    <td className="min-w-40">{titulos.has(String(g.video)) && <Link href={`/videos/${g.video}`} className="hover:underline">{titulos.get(String(g.video))}</Link>}</td>
                    <td className="min-w-56 whitespace-pre-line">{g.aprendido}</td>
                    <td><BotonEditar tabla="gastos" fila={g} vista={version(g)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Editor>
  );
}
