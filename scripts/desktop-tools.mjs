import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
const root = fileURLToPath(new URL("../", import.meta.url));
const tools = join(root, "desktop-tools");
const npmCli = process.env.npm_execpath;
const [mode, ...args] = process.argv.slice(2);
if (!["install", "run", "package"].includes(mode) || !npmCli) {
  console.error("Usa npm run desktop:install, desktop o desktop:dist.");
  process.exit(1);
}
function command(file, argv, cwd = root) {
  const result = spawnSync(file, argv, { cwd, stdio: "inherit", shell: false });
  if (result.error) console.error(result.error.message);
  if (result.status !== 0) process.exit(result.status ?? 1);
}
function npm(argv) { command(process.execPath, [npmCli, ...argv], tools); }
// Electron is a shipped runtime even though it is a packaging devDependency.
// Do not install, launch or package an audited high-risk desktop tree.
npm(["audit", "--package-lock-only", "--audit-level=high"]);
if (mode === "install") {
  npm(["ci"]);
} else {
  const electron = join(tools, "node_modules", "electron", "cli.js");
  const builder = join(tools, "node_modules", "electron-builder", "out", "cli", "cli.js");
  if (!existsSync(electron) || !existsSync(join(root, "dist", "index.html"))) {
    console.error("Ejecuta npm run desktop:install y npm run build primero.");
    process.exit(1);
  }
  // Stage a self-contained Electron project; web source and saves are untouched.
  for (const dir of ["dist", "desktop"]) {
    const target = join(tools, dir);
    rmSync(target, { recursive: true, force: true });
    mkdirSync(target, { recursive: true });
    cpSync(join(root, dir), target, { recursive: true });
  }
  if (mode === "run") command(process.execPath, [electron, tools]);
  else {
    command(process.execPath, [builder, ...args], tools);
    cpSync(join(tools, "release"), join(root, "release"), { recursive: true });
  }
}
