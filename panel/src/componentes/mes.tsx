"use client";

import { Plus } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { cambiar } from "@/app/acciones";
import type { Publicacion } from "@/lib/almacen.ts";
import { ESTADOS_PUBLICACION, opcion, REDES } from "@/lib/esquema.ts";
import { diaLargo, hora } from "@/lib/fechas.ts";
import { BotonNuevo, useEditor } from "./editor";
import { tonoDe } from "./piezas";

export type Pub = Publicacion & { vista: string };
const clave = (p: Pub) => `${p.video}/${p.id}`;
const fila = ({ vista: _v, video: _i, video_titulo: _t, ...resto }: Pub) => resto;

export function Ficha({ p, arrastrar }: { p: Pub; arrastrar: (p: Pub | null) => void }) {
  const { abrir } = useEditor();
  const editar = () => abrir({ tabla: "publicaciones", fila: fila(p), vista: p.vista, video: p.video });
  // No es un <button> porque Firefox no deja arrastrarlos.
  return (
    <div
      role="button"
      tabIndex={0}
      draggable
      onClick={editar}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); editar(); } }}
      onDragStart={(e) => { e.dataTransfer.setData("text/plain", clave(p)); e.dataTransfer.effectAllowed = "move"; arrastrar(p); }}
      onDragEnd={() => arrastrar(null)}
      className={`cursor-grab rounded-sm px-2 py-1.5 select-none hover:brightness-95 ${tonoDe(ESTADOS_PUBLICACION, p.estado)}`}
    >
      <span className="block text-[12px] font-semibold">{p.fecha ? `${hora(String(p.fecha))} ` : ""}{opcion(REDES, p.red).etiqueta}</span>
      <span className="line-clamp-2 font-semibold break-words">{p.video_titulo}</span>
      <span className="block text-[12px]">{opcion(ESTADOS_PUBLICACION, p.estado).etiqueta}</span>
    </div>
  );
}

/** El mes. Una publicación se cambia de día arrastrándola, o abriéndola y cambiando la fecha. */
export function Mes({ mes, filas, hoy, publicaciones }: { mes: string; filas: string[][]; hoy: string; publicaciones: Pub[] }) {
  const { avisar } = useEditor();
  const [, empezar] = useTransition();
  const [cogida, setCogida] = useState<Pub | null>(null);
  const [encima, setEncima] = useState("");
  const [vistas, mover] = useOptimistic(publicaciones, (todas, m: { clave: string; fecha: string }) => todas.map((p) => (clave(p) === m.clave ? { ...p, fecha: m.fecha } : p)));

  const soltar = (dia: string) => {
    const p = cogida;
    setEncima("");
    setCogida(null);
    if (!p || String(p.fecha ?? "").slice(0, 10) === dia) return;
    const fecha = `${dia}T${p.fecha ? hora(String(p.fecha)) : "18:00"}`;
    empezar(async () => {
      mover({ clave: clave(p), fecha });
      const r = await cambiar({ tabla: "publicaciones", id: p.id, video: p.video }, "fecha", fecha).catch(() => ({ ok: false as const, aviso: "El panel no responde. Comprueba que sigue abierto." }));
      avisar(r.ok ? "Fecha cambiada" : r.aviso);
    });
  };
  const sinFecha = vistas.filter((p) => !p.fecha && p.estado !== "publicada");
  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-lg border border-linea bg-linea">
        <div className="hidden grid-cols-7 gap-px md:grid" aria-hidden>
          {["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"].map((d) => <div key={d} className="bg-capa px-2 py-2 text-[13px] font-semibold text-tenue">{d}</div>)}
        </div>
        <ol className="grid gap-px md:mt-px md:grid-cols-7">
          {filas.flat().map((dia) => {
            const suyas = vistas.filter((p) => String(p.fecha ?? "").startsWith(dia)).sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
            const fuera = !dia.startsWith(mes);
            return (
              <li key={dia} aria-label={diaLargo(dia)}
                onDragOver={(e) => { if (cogida) { e.preventDefault(); setEncima(dia); } }}
                onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setEncima(""); }}
                onDrop={(e) => { e.preventDefault(); soltar(dia); }}
                className={`group min-w-0 p-1.5 md:min-h-28 ${fuera ? "bg-fondo max-md:hidden" : "bg-capa"} ${!suyas.length && dia !== hoy ? "max-md:hidden" : ""} ${encima === dia ? "ring-2 ring-acento ring-inset" : ""}`}>
                <div className="flex items-center justify-between">
                  <span className={`rounded-sm px-1.5 text-[13px] font-semibold tabular-nums ${dia === hoy ? "bg-acento text-white" : fuera ? "text-tenue" : ""}`}>
                    <span className="max-md:hidden">{Number(dia.slice(8))}</span><span className="md:hidden">{diaLargo(dia)}</span>
                  </span>
                  <BotonNuevo tabla="publicaciones" valores={{ fecha: `${dia}T18:00` }} className="boton-icono size-7! md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100">
                    <Plus size={15} aria-hidden /><span className="sr-only">Añadir publicación el {diaLargo(dia)}</span>
                  </BotonNuevo>
                </div>
                <div className="mt-1 space-y-1">{suyas.map((p) => <Ficha key={clave(p)} p={p} arrastrar={setCogida} />)}</div>
              </li>
            );
          })}
        </ol>
      </div>
      {sinFecha.length > 0 && (
        <section>
          <h2 className="text-[17px]">Sin fecha</h2>
          <p className="text-tenue">Arrástralas al día que quieras.</p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">{sinFecha.map((p) => <Ficha key={clave(p)} p={p} arrastrar={setCogida} />)}</div>
        </section>
      )}
    </div>
  );
}
