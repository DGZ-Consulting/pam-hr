import type { Metadata } from "next";
import localFont from "next/font/local";
import { NavLateral, NavMovil } from "@/componentes/nav";
import { Refrescar } from "@/componentes/refrescar";
import { leerCanal } from "@/lib/almacen.ts";
import "./globals.css";

const texto = localFont({ src: "../fuentes/manrope-latin-variable.woff2", variable: "--fuente-texto", weight: "200 800" });
export const metadata: Metadata = { title: { default: "Estudio de vídeos", template: "%s · Estudio de vídeos" }, robots: { index: false } };
// Todo sale de los archivos en el momento: nada se guarda de una visita a otra.
export const dynamic = "force-dynamic";

export default async function Raiz({ children }: { children: React.ReactNode }) {
  const canal = await leerCanal().catch(() => ({ nombre: "Mi canal" }));
  const nombre = String(canal.nombre ?? "Mi canal");
  return (
    <html lang="es" className={texto.variable}>
      <body className="font-sans antialiased">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-30 focus:bg-tinta focus:p-2 focus:text-white">Ir al contenido</a>
        <Refrescar />
        <div className="lg:grid lg:grid-cols-[212px_minmax(0,1fr)]">
          <aside className="sticky top-0 hidden h-dvh flex-col gap-6 border-r border-linea bg-capa px-3 py-5 lg:flex">
            <p className="px-2.5 text-[17px] leading-tight font-bold break-words">{nombre}</p>
            <NavLateral />
            <p className="mt-auto px-2.5 text-[13px] text-tenue">Todo se guarda en este ordenador.</p>
          </aside>
          <div className="min-w-0">
            <header className="flex min-h-12 items-center border-b border-linea bg-capa px-4 font-bold sm:px-6 lg:hidden">{nombre}</header>
            <main id="contenido" className="mx-auto w-full max-w-[1320px] space-y-6 px-4 pt-5 pb-28 sm:px-6 lg:pt-7 lg:pb-12">{children}</main>
          </div>
        </div>
        <NavMovil />
      </body>
    </html>
  );
}
