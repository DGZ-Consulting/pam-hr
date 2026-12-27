import { opcion, type Opcion, type Tono } from "@/lib/esquema.ts";

const TONO: Record<Tono, string> = {
  gris: "bg-gris text-gris-t", azul: "bg-azul text-azul-t", ambar: "bg-ambar text-ambar-t", verde: "bg-verde text-verde-t", tinta: "bg-tinta text-white",
};
export const tonoDe = (opciones: readonly Opcion[], valor: unknown) => TONO[opcion(opciones, valor).tono ?? "gris"];

export const Cabecera = ({ titulo, resumen, children }: { titulo: string; resumen?: string; children?: React.ReactNode }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
    <div className="min-w-0">
      <h1 className="text-[26px]">{titulo}</h1>
      {resumen && <p className="mt-0.5 text-tenue">{resumen}</p>}
    </div>
    {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
  </div>
);
export const Apartado = ({ titulo, resumen, children }: { titulo: string; resumen?: string; children?: React.ReactNode }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
    <div className="min-w-0">
      <h2 className="text-[19px]">{titulo}</h2>
      {resumen && <p className="text-tenue">{resumen}</p>}
    </div>
    {children}
  </div>
);
export const Vacio = ({ titulo, children }: { titulo: string; children?: React.ReactNode }) => (
  <div className="rounded-lg border border-dashed border-borde px-5 py-10 text-center">
    <p className="text-[15px] font-bold">{titulo}</p>
    {children && <div className="mx-auto mt-1 max-w-md text-tenue">{children}</div>}
  </div>
);
export const Etiqueta = ({ opciones, valor }: { opciones: readonly Opcion[]; valor: unknown }) => (
  <span className={`inline-block rounded-sm px-2 py-0.5 text-[13px] font-semibold whitespace-nowrap ${tonoDe(opciones, valor)}`}>{opcion(opciones, valor).etiqueta}</span>
);
export const Fallos = ({ fallos }: { fallos: string[] }) =>
  fallos.length > 0 && (
    <div role="alert" className="rounded-lg bg-peligro-suave px-4 py-3">
      <p className="font-bold text-peligro">Hay archivos que no se pueden leer</p>
      <ul className="mt-1 list-disc pl-5">{fallos.map((f) => <li key={f}>{f}</li>)}</ul>
    </div>
  );
export const Dato = ({ nombre, children }: { nombre: string; children: React.ReactNode }) =>
  children ? (
    <div>
      <dt className="text-[13px] font-semibold text-tenue">{nombre}</dt>
      <dd className="break-words whitespace-pre-line">{children}</dd>
    </div>
  ) : null;
export const Enlace = ({ href, children }: { href: unknown; children: React.ReactNode }) =>
  typeof href === "string" && /^https?:\/\//.test(href) ? (
    <a href={href} target="_blank" rel="noreferrer noopener" className="font-semibold text-acento underline underline-offset-2">{children}</a>
  ) : null;
