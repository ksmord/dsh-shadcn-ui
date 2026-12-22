#!/usr/bin/env node
// Build dsh-shadcn-ui plugin from source of truth:
//   packages/adapter (themes.ts -> 48-token themes)
//   packages/component-map/data/components.json
//   showcase/dist/index.html (offline canvas)
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8')
const write = (p, s) => { fs.mkdirSync(path.dirname(path.join(root, p)), { recursive: true }); fs.writeFileSync(path.join(root, p), s) }
const copy = (from, to) => { fs.mkdirSync(path.dirname(path.join(root, to)), { recursive: true }); fs.copyFileSync(path.join(root, from), path.join(root, to)) }

// 1. Themes: neutral (default) + zinc/blue (accent demo)
const tmp = path.join(root, 'scripts', '.themes.tmp.ts')
write('scripts/.themes.tmp.ts', `import { toDshTheme } from '../packages/adapter/src/index.ts'\nconst themes = [await toDshTheme('neutral'), await toDshTheme('zinc', 'blue')]\nprocess.stdout.write(JSON.stringify(themes))\n`)
let themes
try {
  const out = execFileSync('npx', ['--yes', 'tsx', tmp], { cwd: root, encoding: 'utf8', env: { ...process.env, NODE_OPTIONS: '--max-old-space-size=1024' } })
  themes = JSON.parse(out)
} finally {
  fs.rmSync(tmp, { force: true })
}
if (!Array.isArray(themes) || themes.length !== 2) throw new Error('adapter did not return 2 themes')

// 2. Manifest: replace "__THEMES__" placeholder
const tpl = JSON.parse(read('plugin/package.template.json'))
tpl.dshGo.contributes.themes = themes
write('plugin/package.json', JSON.stringify(tpl, null, 2) + '\n')

// 3. Component map + canvas payload
copy('packages/component-map/data/components.json', 'plugin/data/components.json')
if (fs.existsSync(path.join(root, 'showcase/dist/index.html'))) {
  for (const f of ['index.html', 'app.js']) copy(`showcase/dist/${f}`, `plugin/canvas/${f}`)
}

const manifestBytes = fs.statSync(path.join(root, 'plugin/package.json')).size
const canvasBytes = ['index.html', 'app.js'].reduce((n, f) => n + (fs.existsSync(path.join(root, 'plugin/canvas', f)) ? fs.statSync(path.join(root, 'plugin/canvas', f)).size : 0), 0)
console.log(`plugin/package.json  ${manifestBytes} bytes (limit 16384)`)
console.log(`plugin/canvas total ${canvasBytes} bytes (limit 4194304)`)
console.log(`themes: ${themes.map((t) => t.id).join(', ')}`)
if (manifestBytes >= 16384) process.exitCode = 1
if (canvasBytes === 0 || canvasBytes >= 4 * 1024 * 1024) process.exitCode = 1
