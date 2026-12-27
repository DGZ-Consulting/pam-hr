"use client";

import { CalendarDays, ChartNoAxesColumn, Clapperboard, Coins, Magnet, Palette } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ENLACES = [
  { href: "/", texto: "Vídeos", Icono: Clapperboard },
  { href: "/calendario", texto: "Calendario", Icono: CalendarDays },
  { href: "/ganchos", texto: "Ganchos", Icono: Magnet },
  { href: "/canal", texto: "Canal y estilos", corto: "Canal", Icono: Palette },
  { href: "/resultados", texto: "Resultados", Icono: ChartNoAxesColumn },
  { href: "/creditos", texto: "Créditos", Icono: Coins },
];
const activo = (ruta: string, href: string) => (href === "/" ? ruta === "/" || ruta.startsWith("/videos/") : ruta === href);

export function NavLateral() {
  const ruta = usePathname();
  return (
    <nav aria-label="Principal">
      <ul className="space-y-0.5">
        {ENLACES.map(({ href, texto, Icono }) => (
          <li key={href}>
            <Link href={href} aria-current={activo(ruta, href) ? "page" : undefined} className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 font-semibold ${activo(ruta, href) ? "bg-capa-2" : "text-tenue hover:bg-fondo hover:text-tinta"}`}>
              <Icono size={16} aria-hidden /> {texto}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function NavMovil() {
  const ruta = usePathname();
  return (
    <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-10 border-t border-linea bg-capa pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="grid grid-cols-6">
        {ENLACES.map(({ href, texto, corto, Icono }) => (
          <li key={href} className="min-w-0">
            <Link href={href} aria-current={activo(ruta, href) ? "page" : undefined} className={`flex h-14 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${activo(ruta, href) ? "text-acento" : "text-tenue"}`}>
              <Icono size={19} aria-hidden /> {corto ?? texto}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
