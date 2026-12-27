"use client";

import { Check, Pencil, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { createContext, use, useEffect, useId, useRef, useState, useTransition } from "react";
import { borrar, guardar } from "@/app/acciones";
import { ESQUEMA, type Campo, type Datos, type Errores, type Tabla } from "@/lib/esquema.ts";

export type Elegible = { id: string; texto: string };
export type Relaciones = Partial<Record<"videos" | "estilos" | "voces", Elegible[]>>;
type Abierto = { tabla: Tabla; fila?: Datos & { id: string }; vista?: string; valores?: Datos; video?: string; volverA?: string };

const Contexto = createContext<{ abrir: (a: Abierto) => void; avisar: (texto: string) => void }>({ abrir: () => {}, avisar: () => {} });
export const useEditor = () => use(Contexto);

/** Envuelve una pantalla: un solo panel lateral para crear, editar y borrar cualquier cosa. */
export function Editor({ relaciones = {}, children }: { relaciones?: Relaciones; children: React.ReactNode }) {
  const [abierto, abrir] = useState<Abierto | null>(null);
  const [hecho, avisar] = useState("");
  useEffect(() => {
    if (!hecho) return;
    const t = setTimeout(() => avisar(""), hecho.length > 30 ? 6000 : 2500);
    return () => clearTimeout(t);
  }, [hecho]);
  return (
    <Contexto value={{ abrir, avisar }}>
      {children}
      {abierto && <Cajon {...abierto} relaciones={relaciones} cerrar={(texto = "") => { abrir(null); avisar(texto); }} />}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-20 z-20 flex justify-center px-4 lg:bottom-6">
        {hecho && <span className="flex items-center gap-2 rounded-md bg-tinta px-4 py-2.5 font-semibold text-white"><Check size={16} aria-hidden /> {hecho}</span>}
      </div>
    </Contexto>
  );
}

const unNuevo = (t: Tabla) => `${ESQUEMA[t].femenino ? "Nueva" : "Nuevo"} ${ESQUEMA[t].singular}`;

export function BotonNuevo({ principal, children, className, ...abierto }: Omit<Abierto, "fila" | "vista"> & { principal?: boolean; children?: React.ReactNode; className?: string }) {
  const { abrir } = useEditor();
  return (
    <button type="button" onClick={() => abrir(abierto)} className={className ?? `boton ${principal ? "boton-principal" : ""}`}>
      {children ?? <><Plus size={16} aria-hidden /> {unNuevo(abierto.tabla)}</>}
    </button>
  );
}
export function BotonEditar({ children, className, nombre, ...abierto }: Abierto & { children?: React.ReactNode; className?: string; nombre?: string }) {
  const { abrir } = useEditor();
  return (
    <button type="button" onClick={() => abrir(abierto)} className={className ?? (children ? "boton" : "boton-icono")} aria-label={children ? undefined : `Editar ${nombre ?? ESQUEMA[abierto.tabla].singular}`} title={children ? undefined : "Editar"}>
      {children ?? <Pencil size={15} aria-hidden />}
    </button>
  );
}

function Cajon({ tabla, fila, vista, valores, video, volverA, relaciones, cerrar }: Abierto & { relaciones: Relaciones; cerrar: (hecho?: string) => void }) {
  const def = ESQUEMA[tabla];
  const router = useRouter();
  const idBase = useId();
  const dialogo = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const tocado = useRef(false);
  const [errores, setErrores] = useState<Errores>({});
  const [aviso, setAviso] = useState("");
  const [borrando, setBorrando] = useState(false);
  const [ocupado, empezar] = useTransition();
  const clave = { tabla, id: fila?.id ?? null, video, vista };
  const pideVideo = tabla === "publicaciones" && !video;

  useEffect(() => {
    if (!dialogo.current?.open) dialogo.current?.showModal();
  }, []);
  useEffect(() => {
    if (Object.keys(errores).length) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [errores]);

  const intentarCerrar = () => {
    if (ocupado || (tocado.current && !window.confirm("Hay cambios sin guardar. ¿Cerrar y perderlos?"))) return;
    cerrar();
  };
  const conPanel = (tarea: () => Promise<void>) =>
    empezar(async () => {
      try {
        await tarea();
      } catch {
        setAviso("El panel no responde. Comprueba que sigue abierto y vuelve a intentarlo.");
      }
    });
  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    conPanel(async () => {
      const r = await guardar(clave, datos);
      if (!r.ok) {
        setErrores(r.errores ?? {});
        return setAviso(r.aviso);
      }
      if (tabla === "videos" && !fila) router.push(`/videos/${r.id}`);
      cerrar("Guardado");
    });
  }
  const confirmarBorrado = () =>
    conPanel(async () => {
      const r = await borrar(clave);
      if (!r.ok) {
        setBorrando(false);
        return setAviso(r.aviso);
      }
      if (volverA) router.replace(volverA);
      cerrar("Borrado");
    });
  const inicial = (c: Campo) => String((fila ? fila[c.nombre] : (valores?.[c.nombre] ?? c.porDefecto)) ?? "");
  const conPapelera = tabla === "videos" || tabla === "estilos";

  const campo = (c: Campo) => {
    const id = `${idBase}-${c.nombre}`;
    const comunes = { id, name: c.nombre, defaultValue: inicial(c), "aria-invalid": !!errores[c.nombre], "aria-describedby": errores[c.nombre] ? `${id}-e` : c.ayuda ? `${id}-a` : undefined, className: "campo", required: c.obligatorio };
    const elegibles = c.opciones?.map((o) => ({ id: o.valor, texto: o.etiqueta })) ?? relaciones[c.apunta!] ?? [];
    return (
      <div key={c.nombre} className={c.medio ? "col-span-2 min-w-0 min-[420px]:col-span-1" : "col-span-2 min-w-0"}>
        <label htmlFor={id} className="mb-1 block font-semibold">{c.etiqueta}{c.obligatorio && <span className="text-peligro" aria-hidden> *</span>}</label>
        {c.tipo === "parrafo" ? <textarea {...comunes} rows={c.filas ?? 3} />
        : c.tipo === "opcion" || c.tipo === "relacion" ? (
          <select {...comunes}>
            {c.tipo === "relacion" && <option value="">{c.obligatorio ? "Elige…" : "Ninguno"}</option>}
            {elegibles.map((o) => <option key={o.id} value={o.id}>{o.texto}</option>)}
          </select>
        ) : (
          <input {...comunes} autoComplete="off" type={c.tipo === "fecha" ? "date" : c.tipo === "fechahora" ? "datetime-local" : c.tipo === "enlace" ? "url" : "text"} inputMode={c.tipo === "entero" ? "numeric" : c.tipo === "decimal" ? "decimal" : undefined} />
        )}
        {errores[c.nombre] ? <p id={`${id}-e`} className="mt-1 text-[13px] font-semibold text-peligro">{errores[c.nombre]}</p> : c.ayuda && <p id={`${id}-a`} className="mt-1 text-[13px] text-tenue">{c.ayuda}</p>}
      </div>
    );
  };

  return (
    <dialog ref={dialogo} className="cajon" aria-labelledby={`${idBase}-t`}
      onCancel={(e) => { e.preventDefault(); if (borrando) setBorrando(false); else intentarCerrar(); }}
      onMouseDown={(e) => e.target === e.currentTarget && intentarCerrar()}>
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-linea px-5 py-3">
          <h2 id={`${idBase}-t`} className="text-[18px]">{fila ? `Editar ${def.singular}` : unNuevo(tabla)}</h2>
          <button type="button" className="boton-icono" onClick={intentarCerrar} aria-label="Cerrar"><X size={18} aria-hidden /></button>
        </header>
        <form ref={form} id={`${idBase}-f`} noValidate onSubmit={enviar} onChange={() => (tocado.current = true)}
          onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && !ocupado) e.currentTarget.requestSubmit(); }}
          className="grid flex-1 grid-cols-2 content-start gap-x-3 gap-y-4 overflow-y-auto overscroll-contain px-5 py-5">
          {pideVideo && campo({ nombre: "_video", etiqueta: "Vídeo", tipo: "relacion", apunta: "videos", obligatorio: true })}
          {def.campos.map(campo)}
        </form>
        {aviso && !borrando && <p role="alert" className="bg-peligro-suave px-5 py-2.5 font-semibold text-peligro">{aviso}</p>}
        {borrando ? (
          <footer className="bg-peligro-suave px-5 py-4" role="alertdialog" aria-label="Confirmar borrado">
            <p className="text-[15px] font-bold">¿Borrar {def.femenino ? "esta" : "este"} {def.singular}?</p>
            <p className="mt-1">{conPapelera ? "La carpeta entera pasa a .papelera, por si quieres recuperarla." : "No se puede deshacer."}</p>
            <div className="mt-3 flex gap-2">
              <button type="button" className="boton boton-peligro" onClick={confirmarBorrado} disabled={ocupado}>{ocupado ? "Borrando…" : "Borrar"}</button>
              <button type="button" className="boton" onClick={() => setBorrando(false)} disabled={ocupado} autoFocus>Cancelar</button>
            </div>
          </footer>
        ) : (
          <footer className="flex items-center gap-2 border-t border-linea px-5 py-3">
            <button type="submit" form={`${idBase}-f`} className="boton boton-principal" disabled={ocupado}>{ocupado ? "Un momento…" : "Guardar"}</button>
            <button type="button" className="boton" onClick={intentarCerrar} disabled={ocupado}>Cancelar</button>
            {fila && tabla !== "canal" && <button type="button" className="ml-auto min-h-9 rounded-md px-2 font-semibold text-peligro hover:bg-peligro-suave" onClick={() => setBorrando(true)} disabled={ocupado}>Borrar</button>}
          </footer>
        )}
      </div>
    </dialog>
  );
}
