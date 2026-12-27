// Las fechas se guardan tal como se leen en el reloj de este ordenador: 2027-01-31T18:00.
const dos = (n: number) => String(n).padStart(2, "0");
export const hoy = (d = new Date()) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
const utc = (dia: string) => new Date(dia + "T00:00:00Z");
const con = (opciones: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat("es", { ...opciones, timeZone: "UTC" });
  return (dia: string) => f.format(utc(dia.slice(0, 10)));
};
export const diaCorto = con({ weekday: "short", day: "numeric", month: "short" });
export const diaLargo = con({ weekday: "long", day: "numeric", month: "long" });
export const mesLargo = (mes: string) => con({ month: "long", year: "numeric" })(mes + "-01");
export const hora = (fecha: string) => fecha.slice(11, 16);
export const esFecha = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v) && !Number.isNaN(utc(v.slice(0, 10)).getTime());
export const mover = (dia: string, dias: number) => new Date(utc(dia).getTime() + dias * 864e5).toISOString().slice(0, 10);
export const moverMes = (mes: string, n: number) => {
  const d = utc(mes + "-01");
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 7);
};
/** Las semanas de un mes, de lunes a domingo. */
export function semanas(mes: string): string[][] {
  const primero = mes + "-01";
  let dia = mover(primero, -((utc(primero).getUTCDay() + 6) % 7));
  const filas: string[][] = [];
  do {
    filas.push(Array.from({ length: 7 }, (_, i) => mover(dia, i)));
    dia = mover(dia, 7);
  } while (dia.slice(0, 7) === mes);
  return filas;
}
