// dsh-shadcn-ui: dsh-go 手机原生插件 —— Shadcn UI 组件目录、设计令牌与离线画布。
import { readFileSync } from 'node:fs'

export const name = 'dsh-shadcn-ui'

const INSTALL_COMMAND = 'dsh plugin --profile web add /storage/emulated/0/M/shadcn/plugin'
const CATALOG_TITLE = 'Shadcn UI 组件库'
const STATUS_LABEL = { native: '原生', composed: '组合', app: '应用', canvas: '画布' }
const CATEGORY_ORDER = ['基础', '布局', '表单', '数据展示', '反馈', '导航', '浮层', '聊天']

// The 48 tokens of a dsh-go theme, in manifest order (24 rows per table).
const TOKEN_KEYS = [
  'backdropTop', 'backdropBottom', 'glowPrimary', 'glowSecondary', 'surface', 'onSurface',
  'onSurfaceVariant', 'outline', 'outlineVariant', 'primary', 'onPrimary', 'primaryContainer',
  'onPrimaryContainer', 'userBubble', 'onUserBubble', 'assistantBubble', 'onAssistantBubble',
  'codeWellBg', 'codeWellHeader', 'codeWellFg', 'codeWellBorder', 'link', 'heading', 'rule',
  'userBubbleBorder', 'assistantBorder', 'composerFill', 'composerBorder', 'sendButton',
  'onSendButton', 'inlineCodeBg', 'inlineCodeFg', 'patternInk', 'cardFill', 'chromeFill',
  'sheetFill', 'hairline', 'textTertiary', 'success', 'warning', 'danger', 'info',
  'syntaxKeyword', 'syntaxString', 'syntaxNumber', 'syntaxComment', 'syntaxFunction', 'syntaxType',
]

function readComponents() {
  try {
    const data = JSON.parse(readFileSync(new URL('../data/components.json', import.meta.url), 'utf8'))
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

function readThemes() {
  try {
    const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
    const themes = pkg?.dshGo?.contributes?.themes
    return Array.isArray(themes) ? themes : []
  } catch {
    return []
  }
}

function textOf(value) {
  if (typeof value === 'string') return value
  if (value && typeof value === 'object') return value.zh || value.en || ''
  return ''
}

function chunk(list, size) {
  const out = []
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size))
  return out
}

function groupComponents(components) {
  const map = new Map()
  for (const c of components) {
    const key = c?.category || '其他'
    if (!map.has(key)) map.set(key, [])
    map.get(key).push(c)
  }
  const ordered = [
    ...CATEGORY_ORDER.filter((k) => map.has(k)),
    ...[...map.keys()].filter((k) => !CATEGORY_ORDER.includes(k)),
  ]
  return ordered.map((label) => ({ label, items: map.get(label) }))
}

function catalogView() {
  const components = readComponents()
  const groups = groupComponents(components)
  const children = [
    { type: 'callout', text: `来自 shadcn/ui · ${components.length} 个组件 · 点行复制安装命令` },
  ]
  if (groups.length > 0) {
    children.push({
      type: 'tabs',
      items: groups.map((group) => ({
        label: `${group.label} · ${group.items.length}`,
        children: chunk(group.items, 12).map((batch) => ({
          type: 'list',
          items: batch.map((c) => ({
            title: c?.title || c?.name || '',
            subtitle: Array.isArray(c?.dsh) ? c.dsh.join(' + ') : '',
            trailing: STATUS_LABEL[c?.status] || c?.status || '',
            action: { id: 'copy-add', args: { name: c?.name || 'button' } },
          })),
        })),
      })),
    })
  }
  children.push({
    type: 'actions',
    items: [
      { label: '打开画布', action: 'open-gallery', icon: 'gallery' },
      { label: '设计令牌', action: 'open-tokens', icon: 'palette' },
    ],
  })
  return { type: 'stack', v: 2, title: CATALOG_TITLE, accent: 'app', children }
}

function cssVarName(key) {
  return '--' + key.replace(/([A-Z])/g, '-$1').toLowerCase()
}

function buildCssText() {
  const themes = readThemes()
  const theme =
    themes.find((t) => t?.id === 'shadcn-neutral') ||
    themes.find((t) => String(t?.id || '').includes('neutral')) ||
    themes[0]
  if (!theme) return ''
  const lines = []
  lines.push(`/* ${textOf(theme.label) || theme.id} · light */`)
  lines.push(':root {')
  for (const key of TOKEN_KEYS) lines.push(`  ${cssVarName(key)}: ${theme.light?.[key] ?? ''};`)
  lines.push('}')
  lines.push(`/* ${textOf(theme.label) || theme.id} · dark */`)
  lines.push('.dark {')
  for (const key of TOKEN_KEYS) lines.push(`  ${cssVarName(key)}: ${theme.dark?.[key] ?? ''};`)
  lines.push('}')
  return lines.join('\n').slice(0, 8000)
}

function tokensView() {
  const themes = readThemes()
  const children = [
    {
      type: 'callout',
      text: themes.length > 0
        ? `${themes.length} 套主题 · 每套 48 个令牌 · Light / Dark 对照`
        : '主题数据尚未加载',
      tone: themes.length > 0 ? 'info' : 'warn',
    },
  ]
  for (const theme of themes) {
    const label = textOf(theme?.label) || theme?.id || '主题'
    const rows = TOKEN_KEYS.map((key) => [key, theme.light?.[key] ?? '', theme.dark?.[key] ?? ''])
    children.push({ type: 'text', text: `${label} · Light / Dark` })
    for (const batch of chunk(rows, 24)) {
      children.push({ type: 'table', columns: ['Token', 'Light', 'Dark'], rows: batch })
    }
  }
  children.push({
    type: 'actions',
    items: [{ label: '复制 CSS 变量', action: 'copy-css', icon: 'copy' }],
  })
  return { type: 'stack', v: 2, title: 'Shadcn UI 设计令牌', accent: 'app', children }
}

function guideView() {
  return {
    type: 'stack',
    v: 2,
    title: 'Shadcn UI 使用指南',
    accent: 'app',
    children: [
      { type: 'callout', text: '三步启用 Shadcn UI：安装 → 重启 → 打开画布' },
      {
        type: 'steps',
        items: [
          { label: '1 安装', status: 'current', detail: '在终端执行下方安装命令' },
          { label: '2 重启', status: 'todo', detail: '重启 dsh-go 引擎' },
          { label: '3 打开画布', status: 'todo', detail: '从插件入口打开组件画布' },
        ],
      },
      { type: 'codeBlock', code: INSTALL_COMMAND, language: 'bash' },
      {
        type: 'actions',
        items: [
          { label: '复制安装命令', action: 'copy-install', icon: 'copy' },
          { label: '打开组件库', action: 'open-catalog', icon: 'puzzle' },
        ],
      },
    ],
  }
}

export function apply(ctx) {
  ctx.inject(['dshGo'], (ctx) => {
    ctx.dshGo.panel('catalog', {
      view: () => catalogView(),
      actions: {
        'copy-add': (scope, event) => {
          const name = event?.value?.name || 'button'
          return { copy: 'npx shadcn@latest add ' + name, toast: '已复制 ' + name }
        },
        'open-gallery': () => ({ open: 'canvas:gallery' }),
        'open-tokens': () => ({ open: 'panel:tokens' }),
      },
    })

    ctx.dshGo.panel('tokens', {
      view: () => tokensView(),
      actions: {
        'copy-css': () => ({ copy: buildCssText(), toast: '已复制 CSS 变量' }),
      },
    })

    ctx.dshGo.panel('guide', {
      view: () => guideView(),
      actions: {
        'copy-install': () => ({ copy: INSTALL_COMMAND, toast: '已复制安装命令' }),
        'open-catalog': () => ({ open: 'panel:catalog' }),
      },
    })

    ctx.dshGo.canvas('gallery', {
      data: (scope, emit) => {
        emit({ version: 'b37b8de', theme: 'system' })
        return () => {}
      },
      actions: {
        copyAdd: (scope, event) => ({ copy: 'npx shadcn@latest add ' + (event.value?.name || 'button') }),
      },
    })
  })
}
