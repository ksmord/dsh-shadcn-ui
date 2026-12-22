import { build } from "esbuild"
import { readFile, writeFile, stat } from "node:fs/promises"
import { execFile } from "node:child_process"
import { promisify } from "node:util"
import path from "node:path"
import { fileURLToPath } from "node:url"

const execFileP = promisify(execFile)
const root = path.dirname(fileURLToPath(import.meta.url))
const dev = process.argv.includes("--dev")
const t0 = Date.now()

const result = await build({
  entryPoints: [path.join(root, "src/main.tsx")],
  bundle: true,
  minify: !dev,
  format: "iife",
  target: ["es2019"],
  jsx: "automatic",
  alias: { "@": path.join(root, "src") },
  define: { "process.env.NODE_ENV": dev ? '"development"' : '"production"' },
  write: false,
  logLevel: "warning",
})
const js = result.outputFiles[0].text

// Tailwind v4 CLI 编译 CSS
const cssOut = path.join(root, "dist/_tmp.css")
await execFileP(
  process.execPath,
  [
    path.join(root, "node_modules/@tailwindcss/cli/dist/index.mjs"),
    "-i", path.join(root, "src/index.css"),
    "-o", cssOut,
    ...(dev ? [] : ["--minify"]),
  ],
  { cwd: root, env: { ...process.env, NODE_OPTIONS: "--max-old-space-size=1536" } }
)
const css = await readFile(cssOut, "utf8")

let html = await readFile(path.join(root, "index.html"), "utf8")
html = html
  .replace("<!--STYLE-->", `<style>\n${css}\n</style>`)
  .replace("<!--SCRIPT-->", `<script>\n${js}\n</script>`)

const outPath = path.join(root, "dist/index.html")
await writeFile(outPath, html)
await stat(cssOut).catch(() => {})
const bytes = Buffer.byteLength(html, "utf8")
console.log(`dist/index.html: ${bytes} bytes (${(bytes / 1024).toFixed(1)} KB), built in ${Date.now() - t0}ms`)
if (bytes > 2 * 1024 * 1024) {
  console.error("FAIL: exceeds 2MiB limit")
  process.exit(1)
}
