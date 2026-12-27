// Única descripción de los datos: de aquí salen los formularios, la validación y las etiquetas.
// La usan el panel y los scripts, así que no importa nada de Next.

export const TABLAS = ["videos", "escenas", "publicaciones", "ganchos", "estilos", "voces", "gastos", "canal"] as const;
export type Tabla = (typeof TABLAS)[number];

export type Tono = "gris" | "azul" | "ambar" | "verde" | "tinta";
export type Opcion = { valor: string; etiqueta: string; tono?: Tono };
export type Valor = string | number | null;
export type Datos = Record<string, Valor>;
export type Errores = Record<string, string>;

export type Campo = {
  nombre: string;
  etiqueta: string;
  tipo: "texto" | "parrafo" | "entero" | "decimal" | "fecha" | "fechahora" | "opcion" | "relacion" | "enlace";
  obligatorio?: boolean;
  opciones?: readonly Opcion[];
  apunta?: "videos" | "estilos" | "voces";
  ayuda?: string;
  filas?: number;
  medio?: boolean;
  porDefecto?: string;
};
export type DefTabla = { singular: string; femenino?: boolean; titulo: string; campos: readonly Campo[] };

export const ESTADOS_VIDEO: readonly Opcion[] = [
  { valor: "idea", etiqueta: "Idea", tono: "gris" },
  { valor: "guion", etiqueta: "Guion", tono: "azul" },
  { valor: "voz", etiqueta: "Voz", tono: "azul" },
  { valor: "visuales", etiqueta: "Visuales", tono: "ambar" },
  { valor: "montaje", etiqueta: "Montaje", tono: "ambar" },
  { valor: "listo", etiqueta: "Listo", tono: "verde" },
  { valor: "publicado", etiqueta: "Publicado", tono: "tinta" },
];
export const ESTADOS_ESCENA: readonly Opcion[] = [
  { valor: "pendiente", etiqueta: "Pendiente", tono: "gris" },
  { valor: "generada", etiqueta: "Generada", tono: "azul" },
  { valor: "revisar", etiqueta: "Revisar", tono: "ambar" },
  { valor: "aprobada", etiqueta: "Aprobada", tono: "verde" },
];
export const FORMATOS: readonly Opcion[] = [
  { valor: "vertical", etiqueta: "Vertical 9:16" },
  { valor: "horizontal", etiqueta: "Horizontal 16:9" },
];
export const REDES: readonly Opcion[] = [
  { valor: "tiktok", etiqueta: "TikTok" },
  { valor: "youtube", etiqueta: "YouTube" },
  { valor: "shorts", etiqueta: "YouTube Shorts" },
  { valor: "instagram", etiqueta: "Instagram" },
];
export const ESTADOS_PUBLICACION: readonly Opcion[] = [
  { valor: "por_preparar", etiqueta: "Por preparar", tono: "gris" },
  { valor: "lista", etiqueta: "Lista", tono: "azul" },
  { valor: "programada", etiqueta: "Programada", tono: "ambar" },
  { valor: "publicada", etiqueta: "Publicada", tono: "verde" },
];
export const PRUEBAS: readonly Opcion[] = [
  { valor: "sin_probar", etiqueta: "Sin probar", tono: "gris" },
  { valor: "funciona", etiqueta: "Funciona", tono: "verde" },
  { valor: "no_funciona", etiqueta: "No funciona", tono: "ambar" },
];
export const HERRAMIENTAS: readonly Opcion[] = [
  { valor: "higgsfield", etiqueta: "Higgsfield" },
  { valor: "elevenlabs", etiqueta: "ElevenLabs" },
  { valor: "otra", etiqueta: "Otra" },
];
export const TIPOS_GASTO: readonly Opcion[] = [
  { valor: "imagen", etiqueta: "Imagen" },
  { valor: "video", etiqueta: "Vídeo" },
  { valor: "voz", etiqueta: "Voz" },
  { valor: "musica", etiqueta: "Música" },
  { valor: "otro", etiqueta: "Otro" },
];

const notas: Campo = { nombre: "notas", etiqueta: "Notas", tipo: "parrafo", filas: 2 };

export const ESQUEMA: Record<Tabla, DefTabla> = {
  videos: {
    singular: "vídeo",
    titulo: "titulo",
    campos: [
      { nombre: "titulo", etiqueta: "Título", tipo: "texto", obligatorio: true },
      { nombre: "idea", etiqueta: "De qué va", tipo: "parrafo", filas: 4, ayuda: "Con dos o tres frases, Claude ya puede escribir el guion." },
      { nombre: "estado", etiqueta: "Estado", tipo: "opcion", opciones: ESTADOS_VIDEO, obligatorio: true, porDefecto: "idea", medio: true },
      { nombre: "formato", etiqueta: "Formato", tipo: "opcion", opciones: FORMATOS, obligatorio: true, porDefecto: "vertical", medio: true },
      { nombre: "duracion_seg", etiqueta: "Duración (segundos)", tipo: "entero", porDefecto: "60", medio: true },
      { nombre: "gancho", etiqueta: "Gancho", tipo: "parrafo", filas: 2, ayuda: "La primera frase, la que hace que no pasen al siguiente." },
      { nombre: "estilo", etiqueta: "Estilo", tipo: "relacion", apunta: "estilos", medio: true },
      { nombre: "voz", etiqueta: "Voz", tipo: "relacion", apunta: "voces", medio: true },
      notas,
    ],
  },
  escenas: {
    singular: "escena",
    femenino: true,
    titulo: "numero",
    campos: [
      { nombre: "numero", etiqueta: "Número", tipo: "entero", obligatorio: true, medio: true },
      { nombre: "segundos", etiqueta: "Segundos", tipo: "decimal", medio: true },
      { nombre: "estado", etiqueta: "Estado", tipo: "opcion", opciones: ESTADOS_ESCENA, obligatorio: true, porDefecto: "pendiente" },
      { nombre: "locucion", etiqueta: "Qué dice la voz", tipo: "parrafo", filas: 4 },
      { nombre: "en_pantalla", etiqueta: "Qué se ve", tipo: "parrafo", filas: 3 },
      { nombre: "prompt_imagen", etiqueta: "Prompt de imagen", tipo: "parrafo", filas: 7 },
      { nombre: "prompt_video", etiqueta: "Prompt de vídeo", tipo: "parrafo", filas: 7 },
      notas,
    ],
  },
  publicaciones: {
    singular: "publicación",
    femenino: true,
    titulo: "red",
    campos: [
      { nombre: "red", etiqueta: "Red", tipo: "opcion", opciones: REDES, obligatorio: true, porDefecto: "tiktok", medio: true },
      { nombre: "estado", etiqueta: "Estado", tipo: "opcion", opciones: ESTADOS_PUBLICACION, obligatorio: true, porDefecto: "por_preparar", medio: true },
      { nombre: "fecha", etiqueta: "Fecha y hora", tipo: "fechahora" },
      { nombre: "titulo", etiqueta: "Título", tipo: "texto" },
      { nombre: "texto", etiqueta: "Texto", tipo: "parrafo", filas: 5 },
      { nombre: "etiquetas", etiqueta: "Hashtags", tipo: "texto" },
      { nombre: "enlace", etiqueta: "Enlace publicado", tipo: "enlace" },
      { nombre: "vistas", etiqueta: "Vistas", tipo: "entero", medio: true },
      { nombre: "me_gusta", etiqueta: "Me gusta", tipo: "entero", medio: true },
      { nombre: "comentarios", etiqueta: "Comentarios", tipo: "entero", medio: true },
      { nombre: "compartidos", etiqueta: "Compartidos", tipo: "entero", medio: true },
      { nombre: "medido_el", etiqueta: "Cifras del día", tipo: "fecha", medio: true },
      { nombre: "aprendido", etiqueta: "Qué hemos aprendido", tipo: "parrafo", filas: 3 },
    ],
  },
  ganchos: {
    singular: "gancho",
    titulo: "texto",
    campos: [
      { nombre: "texto", etiqueta: "Gancho", tipo: "parrafo", obligatorio: true, filas: 3 },
      { nombre: "resultado", etiqueta: "Resultado", tipo: "opcion", opciones: PRUEBAS, obligatorio: true, porDefecto: "sin_probar", medio: true },
      { nombre: "video", etiqueta: "Vídeo donde se usó", tipo: "relacion", apunta: "videos", medio: true },
      { nombre: "motivo", etiqueta: "Por qué funciona o no", tipo: "parrafo", filas: 2 },
    ],
  },
  estilos: {
    singular: "estilo",
    titulo: "nombre",
    campos: [
      { nombre: "nombre", etiqueta: "Nombre", tipo: "texto", obligatorio: true },
      { nombre: "uso", etiqueta: "Para qué se usa", tipo: "texto" },
      { nombre: "prompt_base", etiqueta: "Bloque de estilo", tipo: "parrafo", filas: 8, ayuda: "Se añade igual en todos los prompts: así los vídeos se parecen entre sí." },
      { nombre: "evitar", etiqueta: "Qué evitar", tipo: "parrafo", filas: 2 },
      { nombre: "modelo", etiqueta: "Modelo preferido", tipo: "texto" },
      notas,
    ],
  },
  voces: {
    singular: "voz",
    femenino: true,
    titulo: "nombre",
    campos: [
      { nombre: "nombre", etiqueta: "Nombre", tipo: "texto", obligatorio: true, medio: true },
      { nombre: "id_elevenlabs", etiqueta: "ID en ElevenLabs", tipo: "texto", medio: true },
      { nombre: "uso", etiqueta: "Para qué se usa", tipo: "texto" },
      { nombre: "ajustes", etiqueta: "Ajustes", tipo: "parrafo", filas: 2, ayuda: "Modelo, estabilidad, velocidad…" },
      notas,
    ],
  },
  gastos: {
    singular: "gasto",
    titulo: "herramienta",
    campos: [
      { nombre: "herramienta", etiqueta: "Herramienta", tipo: "opcion", opciones: HERRAMIENTAS, obligatorio: true, porDefecto: "higgsfield", medio: true },
      { nombre: "tipo", etiqueta: "Tipo", tipo: "opcion", opciones: TIPOS_GASTO, obligatorio: true, porDefecto: "video", medio: true },
      { nombre: "fecha", etiqueta: "Fecha", tipo: "fecha", obligatorio: true, medio: true },
      { nombre: "creditos", etiqueta: "Créditos", tipo: "decimal", obligatorio: true, medio: true },
      { nombre: "video", etiqueta: "Vídeo", tipo: "relacion", apunta: "videos" },
      { nombre: "modelo", etiqueta: "Modelo", tipo: "texto" },
      { nombre: "aprendido", etiqueta: "Qué ha funcionado y qué no", tipo: "parrafo", filas: 3 },
    ],
  },
  canal: {
    singular: "canal",
    titulo: "nombre",
    campos: [
      { nombre: "nombre", etiqueta: "Nombre del canal", tipo: "texto", obligatorio: true },
      { nombre: "tema", etiqueta: "De qué trata", tipo: "parrafo", filas: 3 },
      { nombre: "publico", etiqueta: "Para quién es", tipo: "parrafo", filas: 2 },
      { nombre: "tono", etiqueta: "Cómo habla", tipo: "parrafo", filas: 3, ayuda: "Cercano, de tú, con humor, frases cortas…" },
      { nombre: "reglas", etiqueta: "Lo que siempre o nunca se hace", tipo: "parrafo", filas: 4 },
      { nombre: "tiktok", etiqueta: "Perfil de TikTok", tipo: "enlace" },
      { nombre: "youtube", etiqueta: "Canal de YouTube", tipo: "enlace" },
    ],
  },
};

export const esTabla = (v: unknown): v is Tabla => typeof v === "string" && (TABLAS as readonly string[]).includes(v);
export const opcion = (opciones: readonly Opcion[], valor: unknown): Opcion =>
  opciones.find((o) => o.valor === valor) ?? { valor: String(valor), etiqueta: String(valor ?? "Sin estado"), tono: "gris" };

const diaReal = (dia: string) => {
  const d = new Date(dia + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === dia;
};

/** Revisa un valor, venga de un formulario o de un archivo. Lanza un Error con el aviso para la persona. */
export function convertir(campo: Campo, bruto: unknown): Valor {
  if (bruto != null && typeof bruto !== "string" && typeof bruto !== "number") throw new Error("Tiene que ser un texto o un número.");
  const texto = String(bruto ?? "").replace(/\r\n/g, "\n").trim();
  if (!texto) {
    if (campo.obligatorio) throw new Error(`Falta: ${campo.etiqueta.toLowerCase()}.`);
    return null;
  }
  switch (campo.tipo) {
    case "entero":
    case "decimal": {
      const n = Number(texto.replace(",", "."));
      if (!Number.isFinite(n) || n < 0) throw new Error("Escribe un número igual o mayor que cero.");
      if (campo.tipo === "entero" && !Number.isInteger(n)) throw new Error("Escribe un número entero.");
      return n;
    }
    case "fecha":
      if (!/^\d{4}-\d{2}-\d{2}$/.test(texto) || !diaReal(texto)) throw new Error("La fecha no es válida: 2027-01-31.");
      return texto;
    case "fechahora":
      if (!/^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/.test(texto) || !diaReal(texto.slice(0, 10))) throw new Error("La fecha no es válida: 2027-01-31T18:00.");
      return texto;
    case "opcion":
      if (!campo.opciones!.some((o) => o.valor === texto)) throw new Error(`Elige una opción: ${campo.opciones!.map((o) => o.valor).join(", ")}.`);
      return texto;
    case "enlace": {
      const url = URL.canParse(texto) ? new URL(texto) : null;
      if (!url || !["https:", "http:"].includes(url.protocol)) throw new Error("Pega un enlace completo, que empiece por https://");
      return texto;
    }
    default:
      return texto;
  }
}

export function validar(tabla: Tabla, leer: (campo: Campo) => unknown): { datos: Datos; errores: Errores } {
  const datos: Datos = {};
  const errores: Errores = {};
  for (const campo of ESQUEMA[tabla].campos)
    try {
      datos[campo.nombre] = convertir(campo, leer(campo));
    } catch (e) {
      errores[campo.nombre] = (e as Error).message;
    }
  return { datos, errores };
}

export const aSlug = (texto: string) =>
  texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 50).replace(/^-|-$/g, "");
