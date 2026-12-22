#!/usr/bin/env node
// Build showcase/dist/index.html.
// /storage is noexec and cannot hold node_modules symlinks on this phone, so the
// build runs in a shadow directory on the root filesystem and copies dist back.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = path.join(root, 'showcase')
const shadow = process.env.SHADCN_CANVAS_BUILD || path.join(os.homedir(), 'shadcn-build')
if (!fs.existsSync(shadow)) fs.cpSync(src, shadow, { recursive: true })
for (const name of ['build.mjs', 'package.json', 'index.html', 'src']) {
  fs.cpSync(path.join(src, name), path.join(shadow, name), { recursive: true, force: true })
}
if (!fs.existsSync(path.join(shadow, 'node_modules'))) {
  execFileSync('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], { cwd: shadow, stdio: 'inherit' })
}
execFileSync(process.execPath, [path.join(shadow, 'build.mjs')], { cwd: shadow, stdio: 'inherit' })
fs.mkdirSync(path.join(src, 'dist'), { recursive: true })
for (const f of ['index.html', 'app.js']) fs.copyFileSync(path.join(shadow, 'dist', f), path.join(src, 'dist', f))
console.log('copied to', path.join(src, 'dist'))
