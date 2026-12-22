#!/usr/bin/env node
// Static + loader verification for dsh-shadcn-ui.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const plugin = path.join(root, 'plugin')
const errors = []
const cache = JSON.parse(fs.readFileSync(path.join(root, 'packages/component-map/data/components.json'), 'utf8'))

const pkgPath = path.join(plugin, 'package.json')
if (!fs.existsSync(pkgPath)) errors.push('plugin/package.json missing; run npm run build')
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
const bytes = fs.statSync(pkgPath).size
if (bytes >= 16384) errors.push(`manifest too large: ${bytes}`)
const themes = pkg?.dshGo?.contributes?.themes ?? []
if (themes.length !== 2) errors.push(`expected 2 themes, got ${themes.length}`)
for (const t of themes) {
  for (const mode of ['light', 'dark']) {
    const n = Object.keys(t[mode] ?? {}).length
    if (n !== 48) errors.push(`theme ${t.id} ${mode} has ${n} keys, expected 48`)
  }
}

const canvasPath = path.join(plugin, 'canvas/index.html')
if (!fs.existsSync(canvasPath)) errors.push('canvas/index.html missing')
else {
  const html = fs.readFileSync(canvasPath, 'utf8')
  const size = fs.statSync(canvasPath).size
  if (size >= 2 * 1024 * 1024) errors.push(`canvas too large: ${size}`)
  const scriptSrcs = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map((m) => m[1])
  if (scriptSrcs.length === 0) errors.push('canvas must use same-origin external script (CSP blocks inline scripts)')
  for (const src of scriptSrcs) if (/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(src) || src.startsWith('/')) errors.push(`canvas script src must be relative: ${src}`)
  if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(html)) errors.push('canvas has inline script (blocked by CSP)')
  if (/<link[^>]+rel=["']?stylesheet/i.test(html)) errors.push('canvas has external stylesheet')
  const appPath = path.join(plugin, 'canvas/app.js')
  const app = fs.existsSync(appPath) ? fs.readFileSync(appPath, 'utf8') : ''
  if (!app) errors.push('canvas/app.js missing (CSP requires same-origin external script)')
  if (/\beval\s*\(/.test(html) || /\beval\s*\(/.test(app)) errors.push('canvas contains eval(')
  if (!app.includes('dshCanvas') || !app.includes('ready(document.documentElement.scrollHeight)')) errors.push('canvas missing window.dshCanvas.ready() handshake')
  if (/(https?:)?\/\/[^"'\s<>]+\.(js|css|png|jpg|jpeg|woff2?)\b/i.test(html)) errors.push('canvas references remote asset')
}
const canvasFiles = fs.existsSync(path.join(plugin, 'canvas')) ? fs.readdirSync(path.join(plugin, 'canvas')) : []
if (canvasFiles.length > 50) errors.push(`canvas has ${canvasFiles.length} files > 50`)
const canvasTotal = canvasFiles.reduce((s, f) => s + fs.statSync(path.join(plugin, 'canvas', f)).size, 0)
if (canvasTotal > 4 * 1024 * 1024) errors.push(`canvas total ${canvasTotal} > 4 MiB`)

const dataPath = path.join(plugin, 'data/components.json')
if (!fs.existsSync(dataPath)) errors.push('plugin/data/components.json missing')
else {
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'))
  if (data.length !== 62) errors.push(`component data has ${data.length}, expected 62`)
  if (data.length !== cache.length) errors.push('component data and source map differ')
}

// Loader check
let checkOut = ''
try {
  checkOut = execFileSync('node', [
    '/root/.dsh/skills/dsh-go-plugin/kit/bin/check.mjs', plugin, '--load', '--json', '--budget', 'panel',
  ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
} catch (e) {
  checkOut = (e.stdout || '') + (e.stderr || '')
  errors.push('check.mjs exited non-zero')
}
let check = null
try { check = JSON.parse(checkOut) } catch {}
if (check) {
  if (check.load && check.load.ok === false) errors.push('check.mjs load.ok is false')
  for (const v of check.views ?? []) if (v.ok === false) errors.push(`check.mjs view not ok: ${v.where ?? ''} ${JSON.stringify(v.issues ?? []).slice(0, 300)}`)
  const list = check.errors ?? check.issues?.filter?.((i) => i.level === 'error') ?? []
  if (Array.isArray(list) && list.length) errors.push(`check.mjs errors: ${JSON.stringify(list).slice(0, 800)}`)
} else if (checkOut.trim()) {
  // The checker may print human-readable output; keep it in the report.
  console.log(checkOut.trim().split('\n').slice(0, 12).join('\n'))
}

console.log('verify summary')
console.log(`  manifest bytes : ${bytes}`)
console.log(`  themes         : ${themes.map((t) => t.id).join(', ') || '(none)'}`)
console.log(`  canvas bytes   : ${fs.existsSync(canvasPath) ? fs.statSync(canvasPath).size : 0}`)
console.log(`  components     : ${JSON.stringify(cache.length)}`)
if (errors.length) {
  console.error('\nFAIL')
  for (const e of errors) console.error(' - ' + e)
  process.exit(1)
}
console.log('\nOK all checks passed')
