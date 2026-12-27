"use client";

import { useEffect, useState, useTransition } from "react";
import { guardarGuion } from "@/app/acciones";
import { useEditor } from "./editor";

/** Unas 2,5 palabras por segundo es un ritmo normal de locución. */
const segundos = (texto: string) => Math.round((texto.match(/[\p{L}\p{N}]+/gu)?.length ?? 0) / 2.5);

export function Guion({ video, texto, vista, duracion }: { video: string; texto: string; vista: string; duracion: number | null }) {
  const { avisar } = useEditor();
  const [editando, setEditando] = useState<{ texto: string; vista: string } | null>(null);
  const [aviso, setAviso] = useState("");
  const [ocupado, empezar] = useTransition();
  const cambiado = !!editando && editando.texto !== texto;
  useEffect(() => {
    if (!cambiado) return;
    const frenar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", frenar);
    return () => window.removeEventListener("beforeunload", frenar);
  }, [cambiado]);
  const abrir = () => { setAviso(""); setEditando({ texto, vista }); };
  const visto = editando?.texto ?? texto;
  const largo = segundos(visto);
  const guardar = () =>
    empezar(async () => {
      const r = await guardarGuion(video, editando!.texto, editando!.vista).catch(() => ({ ok: false as const, aviso: "El panel no responde. Comprueba que sigue abierto." }));
      if (!r.ok) return setAviso(r.aviso);
      setEditando(null);
      avisar("Guardado");
    });
  return (
    <div className="caja p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[19px]">Guion</h2>
        <div className="flex items-center gap-3">
          {largo > 0 && <span className={`text-[13px] ${duracion && largo > duracion * 1.1 ? "font-semibold text-ambar-t" : "text-tenue"}`}>Leído dura unos {largo} s{duracion ? ` de ${duracion}` : ""}</span>}
          {!editando && <button type="button" className="boton" onClick={abrir}>{texto.trim() ? "Editar" : "Escribir"}</button>}
        </div>
      </div>
      {editando ? (
        <>
          <textarea aria-label="Guion" className="campo mt-4 min-h-80 text-[15px]! leading-relaxed" value={editando.texto} onChange={(e) => setEditando({ ...editando, texto: e.target.value })} autoFocus />
          {aviso && <p role="alert" className="mt-2 font-semibold text-peligro">{aviso}</p>}
          <div className="mt-3 flex gap-2">
            <button type="button" className="boton boton-principal" onClick={guardar} disabled={ocupado}>{ocupado ? "Un momento…" : "Guardar"}</button>
            <button type="button" className="boton" disabled={ocupado} onClick={() => { if (!cambiado || window.confirm("Hay cambios sin guardar. ¿Cerrar y perderlos?")) setEditando(null); }}>Cancelar</button>
          </div>
        </>
      ) : texto.trim() ? (
        <div className="mt-4 max-w-[68ch] text-[15px] leading-relaxed break-words whitespace-pre-line">{texto.trim()}</div>
      ) : (
        <p className="mt-3 text-tenue">Todavía no hay guion. Copia el encargo de arriba y pégalo en Claude, o escríbelo aquí.</p>
      )}
    </div>
  );
}
