# ARCHITECTURE — shadcn/ui → dsh-go 原生插件

上游基线：`shadcn-ui/ui` @ `b37b8de`（只读快照 `upstream/ui/`）。三条数据流互不依赖，最后汇聚进 `plugin/`。

## 1. 数据流总览

```
upstream/ui/apps/v4/registry/themes.ts   (24 条主题：7 base + 17 accent, oklch CSS 变量)
        │  stripThemesSource → data:text/javascript;base64 → import（无 TS 运行时依赖）
        ▼
packages/adapter/src/themes.ts   loadThemes / composeTheme(base × accent, 逐 mode 合并)
        ▼
packages/adapter/src/mapping.ts  COLOR_MAP 48 键 → resolveVar(fallback 链) + 字面量 token
packages/adapter/src/color.ts    oklch/hex → 线性 sRGB → gamma sRGB → 6 位小写 hex（越界 clamp, alpha 合成到 background）
        ▼  toDshTheme(base, accent)
   2 套 dsh-go 主题 JSON ──────► scripts/build-plugin.mjs ──► plugin/package.json 的 dshGo.contributes.themes
                                        ▲
                          plugin/package.template.json（"__THEMES__" 占位）


upstream .../new-york-v4/ui/_registry.ts  (62 组件名单)
        ▼  scripts/build.mjs 提取 + 补齐
packages/component-map/data/components.json  (62 条: name/title/category/dsh/status/note)
        │  scripts/validate.mjs 校验 62/62
        ▼  build-plugin.mjs 拷贝
plugin/data/components.json ──► plugin/lib/index.js readComponents() ──► panel `catalog` 视图


showcase/src/components/ui/*.tsx  (22 个上游真实组件)
        ▼  showcase/build.mjs（esbuild bundle + @tailwindcss/cli v4，全部内联）
showcase/dist/index.html  (≈515 KiB, 零外链)
        ▼  build-plugin.mjs 拷贝
plugin/canvas/index.html ──► canvas `gallery` 视图
```

App 侧只画 manifest 声明与 `lib/index.js` 返回的 JSON 视图，不执行插件里的 React。

## 2. 48 色映射设计

dsh-go 主题要求 `light` / `dark` 各 **48 个 6 位 hex 键**；上游只提供 shadcn 语义 CSS 变量。映射定义在 `packages/adapter/src/mapping.ts` 的 `COLOR_MAP`：值是上游变量名（走解析）或以 `#` 开头的字面量（固定输出）。

| dsh-go 键 | 来源 | dsh-go 键 | 来源 |
| --- | --- | --- | --- |
| backdropTop | background | link | `#2563eb` |
| backdropBottom | card | heading | foreground |
| glowPrimary | primary | rule | border |
| glowSecondary | chart-2 | userBubbleBorder | primary |
| surface | background | assistantBorder | border |
| onSurface | foreground | composerFill | card |
| onSurfaceVariant | muted-foreground | composerBorder | input |
| outline | border | sendButton | primary |
| outlineVariant | input | onSendButton | primary-foreground |
| primary | primary | inlineCodeBg | muted |
| onPrimary | primary-foreground | inlineCodeFg | foreground |
| primaryContainer | secondary | patternInk | border |
| onPrimaryContainer | secondary-foreground | cardFill | card |
| userBubble | primary | chromeFill | background |
| onUserBubble | primary-foreground | sheetFill | popover |
| assistantBubble | card | hairline | border |
| onAssistantBubble | card-foreground | textTertiary | muted-foreground |
| codeWellBg | surface | success | `#16a34a` |
| codeWellHeader | secondary | warning | `#f59e0b` |
| codeWellFg | foreground | danger | destructive |
| codeWellBorder | border | info | `#2563eb` |
| syntaxKeyword | `#7c3aed` | syntaxString | `#16a34a` |
| syntaxNumber | `#ea580c` | syntaxComment | muted-foreground |
| syntaxFunction | `#2563eb` | syntaxType | `#0891b2` |

三层兜底，保证任何 base/accent 组合都能凑满 48 键：

1. **fallback 变量链**（`FALLBACK_VARS`）：如 `popover → card → background`、`secondary → muted → background`、`border → input → foreground`、`chart-2 → primary`。
2. **mode 默认值**（`MODE_DEFAULTS`）：链上全缺时取 light/dark 各自的 zinc 基线（如 light `background:#ffffff` / dark `background:#09090b`）。
3. **字面量 token**：`link` `success` `warning` `info` 与 5 个 `syntax*` 不随主题变，直接固定 hex。

颜色计算：`oklch(L C H[/A])` → OKLab → 线性 sRGB → gamma sRGB，越界通道 clamp 到 `[0,255]`，输出小写 6 位 hex；带 alpha 时按 sRGB 通道合成到**当前模式的 `background`**（深色模式用深色背景），因此输出恒为不透明 6 位。无第三方颜色库。

## 3. 主题 id 列表

- 实际随插件分发的 2 个 id：`shadcn-neutral`、`shadcn-zinc-blue`（均 `extends: "paper"`，`seed`/`seedDark` 取该主题 `light.primary` / `dark.primary`）。
- adapter 可生成的 id 空间：`shadcn-<base>`（7 个：neutral / stone / zinc / mauve / olive / mist / taupe）+ `shadcn-<base>-<accent>`（7 × 17 = 119 个），共 **126** 个可选组合；上游 `themes.ts` 本身是 24 条（7 base + 17 accent：amber blue cyan emerald fuchsia green indigo lime orange pink purple red rose sky teal violet yellow）。
- 另有固定预设：`surface`（flat/none/vertical/corners）、`bubble`（soft/plain/round/uniform/ghost/outlined/primary/squircle/outlined/hairline/corners:10）。
- 想换组合：改 `scripts/build-plugin.mjs` 里的 `toDshTheme(...)` 调用后重跑 `npm run build`（manifest 需 < 16 KiB，两套主题实测 12034 B，再加第三套有超限风险）。

## 4. 插件贡献清单

| 类型 | id | placement | presentation | 运行时 |
| --- | --- | --- | --- | --- |
| themes | `shadcn-neutral` / `shadcn-zinc-blue` | 设置→主题 | — | 构建期内联进 manifest，App 直接读 |
| panels | `catalog` | plugin, features, chat.panel | page | `panel()` 里 `ctx.dshGo.panel("catalog", …)` 出 tabs+list |
| panels | `tokens` | plugin, features | page | 同上，48 色 × 明暗两张表 |
| panels | `guide` | plugin, features | page | 同上，纯静态图文 |
| canvases | `gallery` | plugin, features, chat.panel | page | `root: canvas` + `entry: index.html`，`requires:["canvas"]`，`fallbackPanel:"catalog"` |
| composer.tools | `open-catalog` / `open-tokens` | 输入框「＋」 | — | `panel` 字段指向 catalog / tokens |

`capabilities: ["canvas"]`；面板内按钮通过 `ctx.dshGo.openPanel/openCanvas` 互跳，`copy-add` / `copy-hex` 动作由 App 执行复制。

## 5. 构建流水线

```bash
npm run build:canvas   # → showcase/dist/index.html（noexec 时走 /root/shadcn-build 影子目录）
npm run build          # scripts/build-plugin.mjs：
                       #   1) npx tsx 临时脚本求值 toDshTheme('neutral') + toDshTheme('zinc','blue')
                       #   2) 用 theme 数组替换 template 的 __THEMES__ → 写 plugin/package.json
                       #   3) 拷贝 component-map/data → plugin/data/components.json
                       #   4) 拷贝 showcase/dist/index.html → plugin/canvas/index.html
                       #   5) 打印 manifest / canvas 字节数，超限置 exit 1
npm test               # adapter 15 单测 + component-map validate
npm run verify         # scripts/verify.mjs（含 check.mjs --load）
npm run full           # 上面四步按序全跑
```

## 6. 文件职责表

| 文件 | 职责 |
| --- | --- |
| `plugin/package.template.json` | manifest 唯一手写源；主题位用 `"__THEMES__"` 占位 |
| `plugin/package.json` | 构建产物（勿手改，改 template） |
| `plugin/lib/index.js` | 运行时：`panel` / `canvas` / `dataPanels` 出 JSON 视图，读 `../data/components.json` 与 `../package.json` |
| `plugin/data/components.json` | 给 lib 用的 62 条映射副本 |
| `plugin/canvas/index.html` | 离线画布单文件 |
| `plugin/cordis.patch.yml` | 组合包注册（id/name = `dsh-shadcn-ui`） |
| `packages/adapter/src/color.ts` | 颜色解析/转换（parseColor / oklchToSrgb / resolveColor / oklchToHex） |
| `packages/adapter/src/themes.ts` | 上游 themes.ts 加载与 base×accent 合成 |
| `packages/adapter/src/mapping.ts` | `COLOR_MAP` 48 键、fallback 链、mode 默认值、`toDshTheme` |
| `packages/adapter/src/cli.ts` | CLI：`--base --accent --all --pretty --out --list` |
| `packages/adapter/test/*.test.ts` | 15 条 node:test 单测 |
| `packages/component-map/data/components.json` | **映射唯一真源**（62 条） |
| `packages/component-map/scripts/build.mjs` | 从 `_registry.ts` 提取名单，缺失项补 `canvas` 占位 |
| `packages/component-map/scripts/validate.mjs` | 断言 62/62 覆盖、无重复、status/category 合法、dsh 非空 |
| `showcase/src/components/ui/*` | 22 个上游真实组件（仅改 import 路径） |
| `showcase/src/demo/*` | 7 个分区页面（foundations / buttons-badges / cards-alerts / forms / data / navigation / overlays） |
| `showcase/build.mjs` | esbuild + Tailwind v4 内联成单文件 |
| `scripts/build-plugin.mjs` | 汇总三条流到 `plugin/` |
| `scripts/verify.mjs` | manifest/主题/画布/映射一致性 + 调 check.mjs |
| `upstream/ui/` | 上游只读快照（MIT），showcase 与 adapter 的输入源 |

## 7. 设计取舍

- **manifest 里内联主题而非运行时求值**：App 读主题不需要跑 JS，插件 `lib` 也不依赖 TS 运行时。
- **画布走单文件 HTML**：满足「无外链、无 eval、离线可用」，App 不支持 canvas 时自动退到 `catalog` 面板。
- **component-map 只有一份 JSON**：`plugin/data` 是构建期拷贝，避免运行时路径耦合 `packages/`。
- **base×accent 不在 manifest 里穷举**：126 个组合全塞会爆 16 KiB 上限，故只发 2 套代表主题，其余按需生成。
