import "server-only";
import { ErrorDatos } from "./almacen.ts";

/** Las cifras públicas se leen con una clave de API, sin entrar en la cuenta de nadie. */
export const hayClaveYoutube = () => !!process.env.YOUTUBE_API_KEY?.trim();

export function idYoutube(enlace: unknown): string | null {
  if (typeof enlace !== "string" || !URL.canParse(enlace)) return null;
  const u = new URL(enlace);
  const host = u.hostname.replace(/^(www|m)\./, "");
  const id = host === "youtu.be" ? u.pathname.slice(1) : host === "youtube.com" ? (u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|live)\/([^/]+)/)?.[1]) : null;
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

export type Cifras = { vistas: number | null; me_gusta: number | null; comentarios: number | null };
export async function cifrasYoutube(ids: string[]): Promise<Map<string, Cifras>> {
  const salida = new Map<string, Cifras>();
  const numero = (v?: string) => (v === undefined ? null : Number(v));
  for (let i = 0; i < ids.length; i += 50) {
    const url = new URL("https://www.googleapis.com/youtube/v3/videos");
    url.search = new URLSearchParams({ part: "statistics", id: ids.slice(i, i + 50).join(",") }).toString();
    const r = await fetch(url, { headers: { "X-Goog-Api-Key": process.env.YOUTUBE_API_KEY!.trim() }, cache: "no-store" }).catch(() => null);
    if (!r) throw new ErrorDatos("No hay conexión con YouTube. Prueba dentro de un rato.");
    if (r.status === 400 || r.status === 403) throw new ErrorDatos("YouTube no acepta la clave. Revisa YOUTUBE_API_KEY en panel/.env.local.");
    if (!r.ok) throw new ErrorDatos("YouTube no responde ahora. Prueba dentro de un rato.");
    const { items = [] } = (await r.json()) as { items?: { id: string; statistics?: Record<string, string> }[] };
    for (const { id, statistics: s = {} } of items) salida.set(id, { vistas: numero(s.viewCount), me_gusta: numero(s.likeCount), comentarios: numero(s.commentCount) });
  }
  return salida;
}
