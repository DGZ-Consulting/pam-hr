"use server";

import { execFile } from "node:child_process";
import { revalidatePath } from "next/cache";
import * as almacen from "@/lib/almacen.ts";
import { convertir, ESQUEMA, esTabla, validar, type Datos, type Errores } from "@/lib/esquema.ts";
import { hoy } from "@/lib/fechas.ts";
import { cifrasYoutube, hayClaveYoutube, idYoutube } from "@/lib/youtube.ts";

export type Respuesta = { ok: true; id?: string; aviso?: string } | { ok: false; aviso: string; errores?: Errores };
export type Clave = { tabla: string; id: string | null; video?: string; vista?: string };

async function intentar(tarea: () => Promise<Respuesta>): Promise<Respuesta> {
  try {
    const r = await tarea();
    if (r.ok) revalidatePath("/", "layout");
    return r;
  } catch (e) {
    if (e instanceof almacen.ErrorDatos) return { ok: false, aviso: e.message, errores: e.campo ? { [e.campo]: e.message } : undefined };
    console.error(e);
    return { ok: false, aviso: "No se ha podido guardar. Vuelve a intentarlo." };
  }
}
const NO_VALIDA: Respuesta = { ok: false, aviso: "Petición no válida." };

export async function guardar(clave: Clave, form: FormData): Promise<Respuesta> {
  return intentar(async () => {
    if (!esTabla(clave.tabla)) return NO_VALIDA;
    const video = clave.video ?? (form.get("_video")?.toString() || undefined);
    const { datos, errores } = validar(clave.tabla, (c) => form.get(c.nombre));
    if ((clave.tabla === "publicaciones" || clave.tabla === "escenas") && !video) errores._video = "Elige un vídeo.";
    if (Object.keys(errores).length) return { ok: false, aviso: "Revisa los campos marcados.", errores };
    return { ok: true, id: await almacen.guardarFila({ tabla: clave.tabla, id: clave.id, video, vista: clave.vista }, datos) };
  });
}

/** Cambia un solo campo: el estado desde una ficha, o la fecha al arrastrar en el calendario. */
export async function cambiar(clave: Clave, campo: string, valor: string): Promise<Respuesta> {
  return intentar(async () => {
    const def = esTabla(clave.tabla) ? ESQUEMA[clave.tabla].campos.find((c) => c.nombre === campo) : undefined;
    if (!esTabla(clave.tabla) || !def || clave.id === null || !["estado", "fecha", "resultado"].includes(campo)) return NO_VALIDA;
    let nuevo;
    try {
      nuevo = convertir(def, valor);
    } catch (e) {
      return { ok: false, aviso: (e as Error).message };
    }
    // La red y el número identifican la fila, así que viajan con el cambio.
    const propia: Datos = clave.tabla === "publicaciones" ? { red: clave.id } : clave.tabla === "escenas" ? { numero: Number(clave.id) } : {};
    await almacen.guardarFila({ tabla: clave.tabla, id: clave.id, video: clave.video }, { ...propia, [campo]: nuevo });
    return { ok: true };
  });
}

export async function borrar(clave: Clave): Promise<Respuesta> {
  return intentar(async () => {
    if (!esTabla(clave.tabla)) return NO_VALIDA;
    await almacen.borrarFila({ tabla: clave.tabla, id: clave.id, video: clave.video });
    return { ok: true };
  });
}

export async function guardarGuion(video: string, contenido: string, vista: string): Promise<Respuesta> {
  return intentar(async () => {
    await almacen.guardarGuion(video, contenido, vista);
    return { ok: true };
  });
}

/** Abre la carpeta en el Finder o en el Explorador. */
export async function abrirCarpeta(tipo: "videos" | "estilos", id: string): Promise<Respuesta> {
  const ruta = tipo === "videos" || tipo === "estilos" ? almacen.rutaCarpeta(tipo, id) : null;
  if (!ruta) return { ok: false, aviso: "La carpeta ya no existe. Recarga la página." };
  const programa = process.platform === "win32" ? "explorer.exe" : process.platform === "darwin" ? "open" : "xdg-open";
  return new Promise((resolver) =>
    execFile(programa, [ruta], (error) => {
      // El Explorador de Windows devuelve un error aunque abra bien la carpeta.
      if (error && (process.platform !== "win32" || (error as NodeJS.ErrnoException).code === "ENOENT")) resolver({ ok: false, aviso: `No se ha podido abrir. Está en ${ruta}` });
      else resolver({ ok: true });
    }),
  );
}

export async function actualizarYoutube(): Promise<Respuesta> {
  return intentar(async () => {
    if (!hayClaveYoutube()) return { ok: false, aviso: "Falta la clave de YouTube. En LEEME.md está cómo ponerla." };
    const { publicaciones } = await almacen.leerPublicaciones((await almacen.leerVideos()).videos);
    const suyas = publicaciones.flatMap((p) => {
      const yt = idYoutube(p.enlace);
      return yt ? [{ p, yt }] : [];
    });
    if (!suyas.length) return { ok: false, aviso: "Ninguna publicación tiene todavía un enlace de YouTube." };
    const cifras = await cifrasYoutube([...new Set(suyas.map((s) => s.yt))]);
    let hechas = 0;
    for (const { p, yt } of suyas) {
      const c = cifras.get(yt);
      if (!c) continue;
      await almacen.guardarFila({ tabla: "publicaciones", id: p.id, video: p.video }, { red: p.id, ...c, medido_el: hoy() });
      hechas++;
    }
    return { ok: true, aviso: `${hechas} de ${suyas.length} actualizadas` };
  });
}
