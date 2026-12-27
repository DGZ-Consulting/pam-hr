import type { Video } from "./almacen.ts";

/** Qué toca en cada estado y qué pedirle a Claude. El texto se copia y se pega en Claude Code, abierto en esta carpeta. */
export const PASOS: Record<string, { paso: string; encargo?: (id: string) => string }> = {
  idea: {
    paso: "Escribir el guion.",
    encargo: (id) => `Escribe el guion del vídeo videos/${id}. Lee antes CLAUDE.md, canal.json, ganchos.json y su video.json. Proponme tres ganchos, y cuando elija uno guarda el guion en guion.md y las escenas en escenas.json.`,
  },
  guion: {
    paso: "Revisar el guion y grabar la voz.",
    encargo: (id) => `Vamos con la voz de videos/${id}. Prepara el texto de cada escena para ElevenLabs con la voz elegida. Dime antes cuántos créditos cuesta y espera mi sí.`,
  },
  voz: {
    paso: "Generar las imágenes y los clips.",
    encargo: (id) => `Escribe los prompts de imagen y de vídeo de cada escena de videos/${id}, con el bloque de su estilo, y guárdalos en escenas.json. No generes nada en Higgsfield hasta decirme los créditos y que yo diga que sí.`,
  },
  visuales: {
    paso: "Aprobar cada escena y completar las que falten.",
    encargo: (id) => `Revisa videos/${id}: qué escenas no tienen imagen o clip, cuáles están por revisar y qué falta para poder montar.`,
  },
  montaje: {
    paso: "Montar el vídeo y dejarlo en la carpeta «final».",
    encargo: (id) => `Escribe los textos de publicación de videos/${id} para cada red y guárdalos en publicaciones.json: título, texto y hashtags.`,
  },
  listo: {
    paso: "Publicarlo en la fecha del calendario.",
    encargo: (id) => `Prepara la publicación de videos/${id}. Revisa textos y fechas, y no publiques nada sin que yo lo confirme.`,
  },
  publicado: {
    paso: "Apuntar las cifras y lo aprendido.",
    encargo: (id) => `Mira las cifras de videos/${id} en publicaciones.json, compáralas con las de los demás vídeos y dime qué repetir y qué cambiar en el siguiente guion.`,
  },
};
export const encargoDe = (v: Video) => PASOS[v.estado]?.encargo?.(v.id);
