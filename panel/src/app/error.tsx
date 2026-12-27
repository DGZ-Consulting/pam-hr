"use client";

export default function Fallo({ error }: { error: Error & { digest?: string } }) {
  return (
    <div className="mx-auto max-w-lg py-20 text-center">
      <h1 className="text-[24px]">No se ha podido abrir esta pantalla</h1>
      <p className="mt-2 text-tenue">Suele ser un archivo mal escrito. Pídele a Claude: «Pasa la comprobación y arregla lo que falle».</p>
      <button type="button" className="boton boton-principal mt-5" onClick={() => window.location.reload()}>Volver a probar</button>
      {error.digest && <p className="mt-4 text-[13px] text-tenue">Código: {error.digest}</p>}
    </div>
  );
}
