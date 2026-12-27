"use client";

import { Check, Copy, FolderOpen, RefreshCw } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { abrirCarpeta, actualizarYoutube, cambiar, type Clave } from "@/app/acciones";
import type { Opcion } from "@/lib/esquema.ts";
import { useEditor } from "./editor";

export function Copiar({ texto, children, principal }: { texto: string; children: string; principal?: boolean }) {
  const [estado, setEstado] = useState<"" | "bien" | "mal">("");
  useEffect(() => {
    if (!estado) return;
    const t = setTimeout(() => setEstado(""), 2000);
    return () => clearTimeout(t);
  }, [estado]);
  return (
    <button type="button" className={`boton ${principal ? "boton-principal" : ""}`} onClick={() => navigator.clipboard.writeText(texto).then(() => setEstado("bien"), () => setEstado("mal"))}>
      {estado === "bien" ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
      <span aria-live="polite">{estado === "bien" ? "Copiado" : estado === "mal" ? "No se pudo copiar" : children}</span>
    </button>
  );
}

export function AbrirCarpeta({ tipo, id }: { tipo: "videos" | "estilos"; id: string }) {
  const { avisar } = useEditor();
  const [ocupado, empezar] = useTransition();
  return (
    <button type="button" className="boton" disabled={ocupado} onClick={() => empezar(async () => { const r = await abrirCarpeta(tipo, id); if (!r.ok) avisar(r.aviso); })}>
      <FolderOpen size={15} aria-hidden /> Abrir carpeta
    </button>
  );
}

export function SelectorEstado({ clave, valor, opciones, campo = "estado", nombre }: { clave: Clave; valor: string; opciones: readonly Opcion[]; campo?: string; nombre: string }) {
  const { avisar } = useEditor();
  const [ocupado, empezar] = useTransition();
  return (
    <select aria-label={`Estado de ${nombre}`} value={valor} disabled={ocupado} className="campo w-auto! py-1! font-semibold"
      onChange={(e) => { const nuevo = e.target.value; empezar(async () => { const r = await cambiar(clave, campo, nuevo); avisar(r.ok ? "Guardado" : r.aviso); }); }}>
      {!opciones.some((o) => o.valor === valor) && <option value={valor}>{valor}</option>}
      {opciones.map((o) => <option key={o.valor} value={o.valor}>{o.etiqueta}</option>)}
    </select>
  );
}

export function ActualizarYoutube() {
  const { avisar } = useEditor();
  const [ocupado, empezar] = useTransition();
  return (
    <button type="button" className="boton" disabled={ocupado} onClick={() => empezar(async () => { const r = await actualizarYoutube(); avisar(r.aviso ?? "Guardado"); })}>
      <RefreshCw size={15} aria-hidden /> {ocupado ? "Leyendo…" : "Actualizar YouTube"}
    </button>
  );
}
