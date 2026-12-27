import type { Metadata } from "next";
import Link from "next/link";
import { Copiar, SelectorEstado } from "@/componentes/botones";
import { BotonEditar, BotonNuevo, Editor } from "@/componentes/editor";
import { Cabecera, Vacio } from "@/componentes/piezas";
import { leerLista, leerVideos, version } from "@/lib/almacen.ts";
import { PRUEBAS } from "@/lib/esquema.ts";
import { relaciones } from "@/lib/relaciones.ts";

export const metadata: Metadata = { title: "Ganchos" };

export default async function Ganchos() {
  const [ganchos, { videos }] = await Promise.all([leerLista("ganchos"), leerVideos()]);
  const titulos = new Map(videos.map((v) => [v.id, v.titulo]));
  const orden = ["funciona", "sin_probar", "no_funciona"];
  ganchos.sort((a, b) => orden.indexOf(String(a.resultado)) - orden.indexOf(String(b.resultado)));
  return (
    <Editor relaciones={await relaciones(videos)}>
      <Cabecera titulo="Ganchos" resumen="Las primeras frases que hacen que alguien se quede. Claude las lee antes de escribir."><BotonNuevo tabla="ganchos" principal /></Cabecera>
      {!ganchos.length ? <Vacio titulo="Todavía no hay ganchos">Guarda los que te gusten, tuyos o como inspiración, y marca los que funcionan.</Vacio> : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {ganchos.map((g) => (
            <li key={g.id} className="caja flex flex-col p-5">
              <p className="text-[16px] font-semibold break-words whitespace-pre-line">{g.texto}</p>
              {g.motivo && <p className="mt-2 whitespace-pre-line text-tenue">{g.motivo}</p>}
              {g.video && titulos.has(String(g.video)) && <p className="mt-2"><Link href={`/videos/${g.video}`} className="font-semibold text-acento underline underline-offset-2">{titulos.get(String(g.video))}</Link></p>}
              <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                <SelectorEstado clave={{ tabla: "ganchos", id: g.id }} campo="resultado" valor={String(g.resultado ?? "sin_probar")} opciones={PRUEBAS} nombre="este gancho" />
                <Copiar texto={String(g.texto ?? "")}>Copiar</Copiar>
                <span className="ml-auto"><BotonEditar tabla="ganchos" fila={g} vista={version(g)} /></span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Editor>
  );
}
