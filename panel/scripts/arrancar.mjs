// Arranca el panel: instala lo que falte, lo prepara si ha cambiado y abre el navegador.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const PANEL = resolve(import.meta.dirname, "..");
const DIRECCION = "http://127.0.0.1:5200";
const windows = process.platform === "win32";
const salir = (texto) => {
  console.error(`\n${texto}\n`);
  process.exit(1);
};

const [mayor, menor] = process.versions.node.split(".").map(Number);
if (mayor < 22 || (mayor === 22 && menor < 18)) salir(`Tu versión de Node es la ${process.versions.node}. Instala la LTS desde https://nodejs.org y vuelve a abrir el panel.`);

function abrirNavegador() {
  if (process.argv.includes("--sin-navegador")) return;
  const [programa, partes] = windows ? ["cmd", ["/c", "start", "", DIRECCION]] : process.platform === "darwin" ? ["open", [DIRECCION]] : ["xdg-open", [DIRECCION]];
  spawn(programa, partes, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
}
const responde = () => fetch(DIRECCION, { signal: AbortSignal.timeout(3000) }).then((r) => r.text()).then((t) => t.includes("Estudio de vídeos"), () => false);

if (await responde()) {
  console.log(`El panel ya estaba abierto: ${DIRECCION}`);
  abrirNavegador();
  process.exit(0);
}

const fecha = (ruta) => (existsSync(ruta) ? statSync(ruta).mtimeMs : 0);
function ultima(ruta) {
  if (!statSync(ruta).isDirectory()) return fecha(ruta);
  return Math.max(fecha(ruta), ...readdirSync(ruta).map((n) => ultima(join(ruta, n))));
}
const en = (...partes) => join(PANEL, ...partes);
const next = en("node_modules", "next", "dist", "bin", "next");

if (!existsSync(next) || fecha(en("pnpm-lock.yaml")) > fecha(en("node_modules", ".modules.yaml"))) {
  console.log("Instalando lo necesario. La primera vez tarda unos minutos…");
  // npx viene con Node: así no hay que instalar pnpm aparte.
  const r = spawnSync("npx --yes pnpm@12.21.0 install --frozen-lockfile", { cwd: PANEL, stdio: "inherit", shell: true });
  if (r.status !== 0) salir("No se ha podido instalar. Comprueba que hay internet y vuelve a probar.");
}
const cambios = Math.max(ultima(en("src")), ...["package.json", "pnpm-lock.yaml", "next.config.ts"].map((n) => fecha(en(n))));
if (fecha(en(".next", "BUILD_ID")) < cambios) {
  console.log("Preparando el panel…");
  const r = spawnSync(process.execPath, [next, "build"], { cwd: PANEL, stdio: "inherit" });
  if (r.status !== 0) salir("No se ha podido preparar. Abre Claude en esta carpeta y pídele: «El panel no arranca, arréglalo».");
}

const servidor = spawn(process.execPath, [next, "start", "-H", "127.0.0.1", "-p", "5200"], { cwd: PANEL, stdio: "inherit" });
servidor.on("exit", (codigo) => process.exit(codigo ?? 0));
for (const senal of ["SIGINT", "SIGTERM"]) process.on(senal, () => servidor.kill(senal));
for (let i = 0; i < 60; i++) {
  if (await responde()) {
    console.log(`\nPanel abierto: ${DIRECCION}\nDeja esta ventana abierta mientras lo uses. Para cerrarlo, cierra la ventana.\n`);
    abrirNavegador();
    break;
  }
  await new Promise((r) => setTimeout(r, 500));
}
