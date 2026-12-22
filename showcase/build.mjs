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

// CSP: script-src is the canvas origin only (no 'unsafe-inline'), so the JS must
// be a same-origin external file. Inline <script> is silently blocked -> no ready().
// style-src allows 'unsafe-inline', so CSS can stay inline.
let html = await readFile(path.join(root, "index.html"), "utf8")
html = html
  .replace("<!--STYLE-->", `<style>\n${css}\n</style>`)
  .replace("<!--SCRIPT-->", `<script src="./app.js"></script>`)

const outPath = path.join(root, "dist/index.html")
const jsPath = path.join(root, "dist/app.js")
await writeFile(outPath, html)
await writeFile(jsPath, js)
await stat(cssOut).catch(() => {})
const bytes = Buffer.byteLength(html, "utf8")
const jsBytes = Buffer.byteLength(js, "utf8")
const totalBytes = bytes + jsBytes
console.log(`dist/index.html: ${bytes} bytes + dist/app.js: ${jsBytes} bytes (total ${(totalBytes / 1024).toFixed(1)} KB), built in ${Date.now() - t0}ms`)
if (bytes > 2 * 1024 * 1024 || jsBytes > 2 * 1024 * 1024 || totalBytes > 4 * 1024 * 1024) {
  console.error("FAIL: exceeds canvas byte budget")
  process.exit(1)
}
