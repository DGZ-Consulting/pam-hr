"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Claude escribe en los mismos archivos: la pantalla se pone al día sola mientras está a la vista. */
export function Refrescar() {
  const router = useRouter();
  useEffect(() => {
    // Si el panel se ha cerrado, refrescar cambiaría la página por un error y se perdería lo que se esté escribiendo.
    const mirar = async () => {
      if (document.visibilityState !== "visible") return;
      const sigue = await fetch("/icon.svg", { method: "HEAD", cache: "no-store" }).then((r) => r.ok, () => false);
      if (sigue) router.refresh();
    };
    const t = setInterval(mirar, 8000);
    window.addEventListener("focus", mirar);
    return () => {
      clearInterval(t);
      window.removeEventListener("focus", mirar);
    };
  }, [router]);
  return null;
}
