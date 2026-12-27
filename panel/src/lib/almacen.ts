// Los datos son carpetas y archivos de texto, para que los lean igual la persona, el panel y Claude.
//   canal.json, ganchos.json, voces.json, gastos.json
//   estilos/<id>/estilo.json            y sus imágenes de referencia
//   videos/<id>/video.json, guion.md, escenas.json, publicaciones.json   y las carpetas imagenes, audio, clips y final
import { createHash, randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, resolve } from "node:path";
import { aSlug, type Datos, type Tabla } from "./esquema.ts";

/** La carpeta del proyecto: el panel se arranca desde panel/, y los scripts desde donde sea. */
export const RAIZ = resolve(/*turbopackIgnore: true*/ process.env.ESTUDIO_RAIZ ?? (basename(process.cwd()) === "panel" ? ".." : "."));
const en = (...partes: string[]) => join(/*turbopackIgnore: true*/ RAIZ, ...partes);

export const CARPETAS = ["imagenes", "audio", "clips", "final"] as const;
export type Carpeta = (typeof CARPETAS)[number];
export type Fila = Datos & { id: string };
export type Archivo = { nombre: string; tipo: "imagen" | "video" | "audio"; url: string; escena: number | null; cuando: number };
export type Video = Fila & { titulo: string; estado: string };

/** Fallo que se puede enseñar tal cual. */
export class ErrorDatos extends Error {
  campo?: string;
  constructor(mensaje: string, campo?: string) {
    super(mensaje);
    this.campo = campo;
  }
}

export const esId = (v: unknown): v is string => typeof v === "string" && /^[a-z0-9][a-z0-9-]{0,79}$/.test(v);
export const huella = (texto: string) => createHash("sha256").update(texto).digest("hex").slice(0, 16);

const TIPOS: Record<string, { tipo: Archivo["tipo"]; mime: string }> = {
  ".png": { tipo: "imagen", mime: "image/png" }, ".jpg": { tipo: "imagen", mime: "image/jpeg" }, ".jpeg": { tipo: "imagen", mime: "image/jpeg" },
  ".webp": { tipo: "imagen", mime: "image/webp" }, ".gif": { tipo: "imagen", mime: "image/gif" },
  ".mp4": { tipo: "video", mime: "video/mp4" }, ".mov": { tipo: "video", mime: "video/quicktime" }, ".webm": { tipo: "video", mime: "video/webm" },
  ".mp3": { tipo: "audio", mime: "audio/mpeg" }, ".wav": { tipo: "audio", mime: "audio/wav" }, ".m4a": { tipo: "audio", mime: "audio/mp4" },
};
export const tipoDe = (nombre: string) => TIPOS[extname(nombre).toLowerCase()];

// ---------- leer ----------

async function texto(ruta: string): Promise<string | null> {
  try {
    return (await readFile(ruta, "utf8")).replace(/^\uFEFF/, "");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}
function json(crudo: string, nombre: string): unknown {
  try {
    return JSON.parse(crudo);
  } catch {
    throw new ErrorDatos(`El archivo ${nombre} tiene un error de escritura. Pídele a Claude: «Arregla ${nombre}».`);
  }
}
async function objeto(...partes: string[]): Promise<Datos | null> {
  const crudo = await texto(en(...partes));
  if (crudo === null) return null;
  const v = json(crudo, partes.join("/"));
  if (!v || typeof v !== "object" || Array.isArray(v)) throw new ErrorDatos(`El archivo ${partes.join("/")} no tiene el formato correcto. Pídele a Claude que lo arregle.`);
  return v as Datos;
}
async function lista(...partes: string[]): Promise<Datos[]> {
  const crudo = await texto(en(...partes));
  if (crudo === null) return [];
  const v = json(crudo, partes.join("/"));
  if (!Array.isArray(v) || v.some((f) => !f || typeof f !== "object")) throw new ErrorDatos(`El archivo ${partes.join("/")} tiene que ser una lista. Pídele a Claude que lo arregle.`);
  return v as Datos[];
}
async function carpetas(nombre: string) {
  const dentro = await readdir(en(nombre), { withFileTypes: true }).catch(() => []);
  return dentro.filter((d) => d.isDirectory() && esId(d.name)).map((d) => d.name).sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
}
/** Lee todas las fichas de una carpeta. Una rota no impide ver las demás. */
async function fichas(nombre: "videos" | "estilos", archivo: string): Promise<{ filas: Fila[]; fallos: string[] }> {
  const filas: Fila[] = [];
  const fallos: string[] = [];
  for (const id of await carpetas(nombre))
    try {
      const datos = await objeto(nombre, id, archivo);
      if (datos) filas.push({ ...datos, id });
      else fallos.push(`En ${nombre}/${id} falta ${archivo}.`);
    } catch (e) {
      if (!(e instanceof ErrorDatos)) throw e;
      fallos.push(e.message);
    }
  return { filas, fallos };
}

export const leerCanal = async (): Promise<Fila> => ({ nombre: "Mi canal", ...(await objeto("canal.json")), id: "canal" });
export const leerVideos = async () => {
  const { filas, fallos } = await fichas("videos", "video.json");
  return { videos: filas.map((f) => ({ ...f, titulo: String(f.titulo ?? f.id), estado: String(f.estado ?? "idea") })) as Video[], fallos };
};
export const leerEstilos = () => fichas("estilos", "estilo.json");
const conId = (filas: Datos[]) => filas.map((f, i) => ({ ...f, id: String(f.id ?? `sin-id-${i + 1}`) })) as Fila[];
export type Lista = "ganchos" | "voces" | "gastos";
export const leerLista = async (nombre: Lista) => conId(await lista(`${nombre}.json`));
export const leerGuion = async (video: string) => (await texto(en("videos", video, "guion.md"))) ?? "";
/** Lo que va dentro de un vídeo se identifica por su número de escena o por su red: así nadie tiene que inventarse un id. */
export type Interna = "escenas" | "publicaciones";
const CLAVE = { escenas: "numero", publicaciones: "red" } as const;
const ordenar = (filas: Fila[], clave: string) => filas.sort((a, b) => String(a[clave]).localeCompare(String(b[clave]), "es", { numeric: true }));
export const leerInternas = async (video: string, tabla: Interna): Promise<Fila[]> =>
  ordenar((await lista("videos", video, `${tabla}.json`)).map((f) => ({ ...f, id: String(f[CLAVE[tabla]]) }) as Fila), CLAVE[tabla]);
export type Publicacion = Fila & { video: string; video_titulo: string };
/** Las publicaciones de todos los vídeos, para el calendario y los resultados. */
export async function leerPublicaciones(videos: Video[]): Promise<{ publicaciones: Publicacion[]; fallos: string[] }> {
  const fallos: string[] = [];
  const todas = await Promise.all(
    videos.map(async (v) => {
      try {
        return (await leerInternas(v.id, "publicaciones")).map((p) => ({ ...p, video: v.id, video_titulo: v.titulo }));
      } catch (e) {
        if (!(e instanceof ErrorDatos)) throw e;
        fallos.push(e.message);
        return [];
      }
    }),
  );
  return { publicaciones: todas.flat() as Publicacion[], fallos };
}

export async function leerArchivos(tipo: "videos" | "estilos", id: string, carpeta?: Carpeta): Promise<Archivo[]> {
  const partes = [tipo, id, ...(carpeta ? [carpeta] : [])];
  const dentro = await readdir(en(...partes), { withFileTypes: true }).catch(() => []);
  const buenos = dentro.filter((d) => d.isFile() && !d.name.startsWith(".") && tipoDe(d.name));
  const todos = await Promise.all(
    buenos.map(async (d) => {
      const cuando = Math.round((await stat(en(...partes, d.name))).mtimeMs);
      const n = d.name.match(/^e(\d{1,3})(?!\d)/i)?.[1];
      return { nombre: d.name, tipo: tipoDe(d.name)!.tipo, url: `/archivo/${[...partes, d.name].map(encodeURIComponent).join("/")}?v=${cuando}`, escena: n ? Number(n) : null, cuando };
    }),
  );
  return todos.sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { numeric: true }));
}

/** Ruta en el disco de un archivo que se puede enseñar, o null. Solo admite nombres que están en la carpeta. */
export async function rutaArchivo(partes: string[]): Promise<{ ruta: string; mime: string } | null> {
  const [tipo, id, ...resto] = partes;
  if ((tipo !== "videos" && tipo !== "estilos") || !esId(id)) return null;
  const nombre = resto.at(-1);
  const carpeta = resto.length === 2 ? resto[0] : undefined;
  if (!nombre || resto.length > 2 || (tipo === "videos") !== (carpeta !== undefined)) return null;
  if (carpeta && !(CARPETAS as readonly string[]).includes(carpeta)) return null;
  const esta = (await leerArchivos(tipo, id, carpeta as Carpeta | undefined)).some((a) => a.nombre === nombre);
  return esta ? { ruta: en(tipo, id, ...resto), mime: tipoDe(nombre)!.mime } : null;
}

export const rutaCarpeta = (tipo: "videos" | "estilos", id: string) => {
  const ruta = en(tipo, id);
  return esId(id) && existsSync(ruta) ? ruta : null;
};

// ---------- escribir ----------

async function escribir(contenido: string, ...partes: string[]) {
  const destino = en(...partes);
  await mkdir(dirname(destino), { recursive: true });
  // Primero a un archivo aparte: si algo se corta, el bueno sigue entero.
  const temporal = `${destino}.${randomUUID()}.tmp`;
  await writeFile(temporal, contenido);
  for (let intento = 1; ; intento++)
    try {
      return await rename(temporal, destino);
    } catch (e) {
      // En Windows, un antivirus o un editor puede tener el archivo cogido un instante.
      if (intento === 5) {
        await rm(temporal, { force: true });
        throw e;
      }
      await new Promise((r) => setTimeout(r, 60 * intento));
    }
}
const guardarJson = (valor: unknown, ...partes: string[]) => escribir(JSON.stringify(valor, null, 2) + "\n", ...partes);

// Los cambios van de uno en uno. En globalThis para que sobreviva a las recargas de desarrollo.
const global = globalThis as { colaEstudio?: Promise<unknown> };
function enCola<T>(tarea: () => Promise<T>): Promise<T> {
  const turno = (global.colaEstudio ?? Promise.resolve()).catch(() => {}).then(tarea);
  global.colaEstudio = turno;
  return turno;
}

const sinId = ({ id: _id, ...datos }: Fila): Datos => datos;
const NO_EXISTE = "Ya no existe. Recarga la página.";
const CAMBIADO = "Claude u otra ventana ha cambiado esto mientras lo editabas. Copia lo que has escrito, cierra y vuelve a abrirlo.";
/** Para saber si algo ha cambiado desde que se abrió el formulario. */
export const version = (fila: Datos) => huella(JSON.stringify(Object.entries(fila).filter(([, v]) => v != null).sort(([a], [b]) => a.localeCompare(b))));
const igual = (fila: Datos, vista: string | null) => {
  if (vista && version(fila) !== vista) throw new ErrorDatos(CAMBIADO);
};

export async function crearVideo(datos: Datos): Promise<string> {
  return enCola(async () => {
    const usados = (await readdir(en("videos")).catch(() => [])).map((n) => Number(n.match(/^(\d+)-/)?.[1] ?? 0));
    const id = `${String(Math.max(0, ...usados) + 1).padStart(3, "0")}-${aSlug(String(datos.titulo)) || "video"}`;
    for (const c of CARPETAS) await mkdir(en("videos", id, c), { recursive: true });
    await escribir("", "videos", id, "guion.md");
    await guardarJson([], "videos", id, "escenas.json");
    await guardarJson([], "videos", id, "publicaciones.json");
    await guardarJson(datos, "videos", id, "video.json");
    return id;
  });
}

type Donde = { tabla: Tabla; id: string | null; video?: string; vista?: string | null };

export async function guardarFila({ tabla, id, video, vista = null }: Donde, datos: Datos): Promise<string> {
  if (tabla === "videos" && id === null) return crearVideo(datos);
  return enCola(async () => {
    if (tabla === "canal") {
      igual(await leerCanal(), vista);
      await guardarJson({ ...(await objeto("canal.json")), ...datos }, "canal.json");
      return "canal";
    }
    if (tabla === "videos" || tabla === "estilos") {
      const archivo = tabla === "videos" ? "video.json" : "estilo.json";
      if (id === null) {
        const base = aSlug(String(datos.nombre)) || "estilo";
        const usados = await carpetas("estilos");
        let nuevo = base;
        for (let n = 2; usados.includes(nuevo); n++) nuevo = `${base}-${n}`;
        await guardarJson(datos, "estilos", nuevo, archivo);
        return nuevo;
      }
      const antes = esId(id) ? await objeto(tabla, id, archivo) : null;
      if (!antes) throw new ErrorDatos(NO_EXISTE);
      igual({ ...antes, id }, vista);
      await guardarJson({ ...antes, ...datos }, tabla, id, archivo); // lo que Claude haya añadido de más se conserva
      return id;
    }
    if (tabla === "escenas" || tabla === "publicaciones") {
      if (!video || !esId(video) || !existsSync(en("videos", video))) throw new ErrorDatos(NO_EXISTE);
      const clave = CLAVE[tabla];
      const filas = await leerInternas(video, tabla);
      const antes = filas.find((f) => f.id === id);
      if (id !== null && !antes) throw new ErrorDatos(NO_EXISTE);
      if (antes) igual(antes, vista);
      if (filas.some((f) => f !== antes && f.id === String(datos[clave])))
        throw new ErrorDatos(tabla === "escenas" ? "Ya hay una escena con ese número." : "Este vídeo ya tiene una publicación en esa red.", clave);
      const nuevas = ordenar([...filas.filter((f) => f !== antes), { ...antes, ...datos } as Fila], clave);
      await guardarJson(nuevas.map(sinId), "videos", video, `${tabla}.json`);
      return String(datos[clave]);
    }
    const archivo = `${tabla}.json`;
    const filas = await leerLista(tabla);
    const antes = filas.find((f) => f.id === id);
    if (id !== null && !antes) throw new ErrorDatos(NO_EXISTE);
    if (antes) igual(antes, vista);
    let nuevo = id;
    if (nuevo === null) {
      const base = (tabla === "voces" && aSlug(String(datos.nombre))) || `${tabla.slice(0, 1)}-${randomUUID().slice(0, 8)}`;
      nuevo = base;
      for (let n = 2; filas.some((f) => f.id === nuevo); n++) nuevo = `${base}-${n}`;
    }
    const fila = { ...antes, id: nuevo, ...datos } as Fila;
    await guardarJson(antes ? filas.map((f) => (f === antes ? fila : f)) : [...filas, fila], archivo);
    return nuevo;
  });
}

export const guardarGuion = (video: string, contenido: string, vista: string) =>
  enCola(async () => {
    if (!esId(video) || !existsSync(en("videos", video))) throw new ErrorDatos(NO_EXISTE);
    if (huella(await leerGuion(video)) !== vista) throw new ErrorDatos(CAMBIADO);
    await escribir(contenido.replace(/\r\n/g, "\n").trimEnd() + "\n", "videos", video, "guion.md");
  });

/** Los vídeos y los estilos no se borran del disco: van a .papelera con todos sus archivos. */
export const borrarFila = ({ tabla, id, video }: Donde) =>
  enCola(async () => {
    if (id === null || tabla === "canal") throw new ErrorDatos(NO_EXISTE);
    if (tabla === "videos" || tabla === "estilos") {
      const origen = rutaCarpeta(tabla, id);
      if (!origen) throw new ErrorDatos(NO_EXISTE);
      await mkdir(en(".papelera"), { recursive: true });
      const momento = new Date().toISOString().slice(0, 19).replace(/[T:]/g, "-");
      return rename(origen, en(".papelera", `${momento}-${tabla}-${id}`));
    }
    if (tabla === "escenas" || tabla === "publicaciones") {
      if (!video || !esId(video)) throw new ErrorDatos(NO_EXISTE);
      const filas = await leerInternas(video, tabla);
      return guardarJson(filas.filter((f) => f.id !== id).map(sinId), "videos", video, `${tabla}.json`);
    }
    const filas = await leerLista(tabla);
    return guardarJson(filas.filter((f) => f.id !== id), `${tabla}.json`);
  });
