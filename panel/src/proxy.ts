import { NextResponse, type NextRequest } from "next/server";

/** El panel no pide contraseña porque solo atiende a este ordenador. */
export function proxy(peticion: NextRequest) {
  if (/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(peticion.headers.get("host") ?? "")) return NextResponse.next();
  return new NextResponse("Este panel solo se abre desde su propio ordenador.", { status: 403 });
}
