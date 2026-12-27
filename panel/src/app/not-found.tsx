import Link from "next/link";

export default function NoExiste() {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <h1 className="text-[24px]">Esta página no existe</h1>
      <p className="mt-2 text-tenue">Puede que el vídeo se haya borrado. Lo borrado está en la carpeta .papelera.</p>
      <Link href="/" className="boton boton-principal mt-5">Ir a los vídeos</Link>
    </div>
  );
}
