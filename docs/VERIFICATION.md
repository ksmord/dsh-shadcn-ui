# VERIFICATION — 验收记录

执行时间：2026-12-22 19:56 (+08:00) · 环境：Android proot Ubuntu 24.04 · node `v24.22.3` · npm `11.19.1` · dsh `0.3.0-rc.2`
工作目录：`/storage/emulated/0/M/shadcn`（手机存储，**noexec**）

所有命令均实际执行过，输出为真实截取的摘要。

## 1. 前置状态

```
$ ls -d node_modules packages/adapter/node_modules showcase/node_modules
ls: cannot access 'node_modules': No such file or directory        # 三处均未安装依赖
$ ls upstream/ui/apps/v4/registry/themes.ts
-rw-rw----. 1 root root 44547                                       # 上游快照在位
$ git -C upstream/ui rev-parse --short HEAD
b37b8de                                                             # 基线正确
$ ls -l plugin/canvas/index.html showcase/dist/index.html
527619 字节（两者 cmp 相同）                                          # 画布已构建并已拷入插件
```

`packages/` 与 `showcase/` 都没有 `node_modules`：下面第 2 步能跑通，是因为 `npx --yes tsx` 命中了 `/root/.npm/_npx` 缓存。**离线且缓存被清时该步会失败**（见「发现」4）。

## 2. `npm --prefix packages/adapter test`

```
> @shadcn-dsh/adapter@1.0.0 test
> npx --yes tsx --test test/*.test.ts

✔ oklch 1 0 0 -> pure white #ffffff
✔ oklch 0 0 0 -> pure black #000000
✔ hex parsing: #rgb, #rrggbb, #rrggbbaa with alpha composite
✔ invalid color strings throw
✔ out-of-gamut channels clamp, rgb helpers round-trip
✔ loadThemes parses upstream themes.ts without TS runtime
✔ composeTheme merges accent over base per mode (light + dark)
✔ 48 keys complete and all 6-digit hex for light and dark
✔ neutral and zinc themes differ
✔ blue accent changes primary vs neutral (light and dark)
✔ toDshTheme returns full dsh-go theme shape with fixed surface/bubble presets
✔ every base x accent combination maps to 48 valid hex colors
✔ mapThemeColors falls back when variables are missing
（另有 oklch alpha percent 解析、dark mode 独立合成两条，共 15 条）

ℹ tests 15   ℹ pass 15   ℹ fail 0   ℹ duration_ms 231.29
exit=0
```

## 3. `node packages/component-map/scripts/validate.mjs`

```
component-map validate
  upstream: 62, entries: 62, covered: 62/62
  status: {"native":24,"composed":32,"app":6}
  category: {"布局":8,"反馈":7,"浮层":9,"数据展示":5,"导航":7,"基础":5,"表单":16,"聊天":5}
OK 62/62 coverage, no extras, statuses valid, dsh non-empty.
exit=0
```

## 4. `node scripts/verify.mjs`

```
verify summary
  manifest bytes : 12034
  themes         : shadcn-neutral, shadcn-zinc-blue
  canvas bytes   : 527619
  components     : 62

OK all checks passed
exit=0
```

## 5. `node /root/.dsh/skills/dsh-go-plugin/kit/bin/check.mjs plugin --load --json --budget panel`

```
"registered": 8, "panels": ["catalog","tokens","guide"], "canvases": ["gallery"], "dataPanels": ["gallery"],
"errors": [ ... 见下，全部 level=warn ... ],
"summary": "0 errors, 1 warning"
exit=0
```

唯一一条非 error：

```json
{"level":"warn","path":"composer.tools/0/label","message":"composer.tools/0/label exceeds 8 characters for locale en-US; truncated"}
```

加载检查同时确认：
- manifest 里 2 套主题各 48 键齐全（`shadcn-neutral` seed `#171717`/`#e5e5e5`；`shadcn-zinc-blue` seed `#1447e6`/`#193cb8`），`extends: "paper"`；
- `catalog` 面板渲染出 8 个 tabs，计数与真源一致（基础5 / 布局8 / 表单16 / 数据展示5 / 反馈7 / 导航7 / 浮层9 / 聊天5）；
- `tokens` 面板 light/dark 各 24 行 × 2 表 = 48 键，每行带 `copy-hex` 动作；
- `guide` 面板含安装命令、能力边界表、48 令牌说明；
- `gallery` 走 `dataPanels` 返回真实 HTML（`format: "text/html"`，527619 字符）。

## 6. `dsh plugin --profile web list | grep shadcn`

```
grep-exit=1（无匹配）

dsh-profile-web /root/.dsh/profiles/web (PRIVATE)
│   dependencies:
├── @klarkxy/dsh-web-search-manager@0.4.7
├── @wenaixi/dsh-ponytail@5.6.13
├── dsh-ai-permission-gate@0.1.1
├── dsh-go-gh-prv@0.3.17
├── dsh-go-purge@link:../../../dsh-purge-go
├── dsh-pstack@0.6.0
└── local-root-bridge@link:../../dsh-go/plugins/local-root-bridge
7 packages
```

**状态：`dsh-shadcn-ui` 尚未安装**（按要求不由本代理执行 `dsh plugin add`）。安装命令：

```bash
dsh plugin --profile web add /storage/emulated/0/M/shadcn/plugin
```

## 7. 产物一致性抽查

```
$ cmp -s packages/component-map/data/components.json plugin/data/components.json  → 相同
$ cmp -s showcase/dist/index.html plugin/canvas/index.html                       → 相同
$ # template 与 manifest 除 themes 字段外结构完全一致
$ ls plugin/canvas | wc -l                                                        → 1 个文件（≤50）
$ grep -oiE '<(script[^>]+src|link[^>]+href)=' plugin/canvas/index.html           → 0 处外链标签
$ grep -oE 'https?://[^"]+' plugin/canvas/index.html | sort -u
     http://www.w3.org/1999/MathML  http://www.w3.org/2000/svg  http://www.w3.org/1999/xlink
     http://www.w3.org/XML/1998/namespace   ← XML 命名空间
     https://react.dev/errors/              ← React 运行时错误串（字符串字面量）
     https://tailwindcss.com                ← /*! tailwindcss v4.3.5 | MIT License | */ 注释
$ grep -c 'eval(' plugin/canvas/index.html  → 0
```

## 验收清单

| # | 项目 | 命令 / 判据 | 结果 |
| --- | --- | --- | --- |
| 1 | 上游基线 | `git -C upstream/ui rev-parse --short HEAD` = `b37b8de` | ✅ |
| 2 | 适配器单测 | `npm --prefix packages/adapter test` → 15/15 通过 | ✅ |
| 3 | 映射覆盖率 | `validate.mjs` → 62/62，native 24 / composed 32 / app 6 | ✅ |
| 4 | manifest < 16 KiB | 12034 B（限 16384） | ✅ |
| 5 | 主题数量 = 2 | `shadcn-neutral`、`shadcn-zinc-blue` | ✅ |
| 6 | 每主题明暗各 48 键 | verify.mjs 断言通过 | ✅ |
| 7 | 画布单文件 < 2 MiB | 527619 B = 515.3 KB | ✅ |
| 8 | 画布无外链 / 无 eval | `<script src=` 0、`<link href=` 0、`eval(` 0 | ✅ |
| 9 | 画布文件数 ≤ 50、总量 ≤ 4 MiB | 1 个 / 527619 B | ✅ |
| 10 | 插件自检零 error | `check.mjs plugin --load --json --budget panel` → 0 errors, 1 warn | ✅ |
| 11 | 面板 + 画布注册 | panels catalog/tokens/guide，canvases gallery，registered 8 | ✅ |
| 12 | 组合包补丁在位 | `plugin/cordis.patch.yml` id/name = `dsh-shadcn-ui` | ✅ |
| 13 | 安装 | `dsh plugin --profile web add` → **未执行**（由主代理负责） | ⬜ 待主代理 |
| 14 | App 内可见（3 面板 + 1 画布 + 2 主题） | 安装并重启引擎后人工确认 | ⬜ 待安装后 |

## 发现

1. **插件未安装，App 侧可见性未验证**（清单 13/14）。`dsh plugin --profile web list` 里没有 `dsh-shadcn-ui`。静态与加载检查全绿，但「抽屉→功能→Shadcn UI」真机可见性必须等安装 + 重启引擎后才能勾。

2. **`composer.tools` 英文标签超限（check.mjs 唯一 warn）**。`plugin/package.template.json:61` 的 `"en": "Components"` 是 10 个字符，超过英文 8 字符上限，App 会截断显示；中文「组件库」不受影响。建议改 `"en": "Comps"` 或 `"UI"`。同理 `tokens` 的 `"en": "Tokens"`（6 字符）安全。这条 warn 不会挡安装。

3. **`showcase/README.md:28` 体积数字过期**：写的是「≈ 503 KB」，当前实际 `527619 B = 515.3 KB`。属文档漂移，不影响验收；本代理不改 showcase 源码，留给维护阶段更新。

4. **构建依赖 `npx` 缓存，离线不可复现**：`packages/adapter` 与 `showcase` 都没有 `node_modules`，`npm test` 靠 `npx --yes tsx` 命中 `/root/.npm/_npx` 才跑通；`scripts/build-plugin.mjs:21` 也直接 `execFileSync('npx', ['tsx', …])`。清缓存或断网后 `npm run build` / `npm test` 会失败。彻底可复现需要先在**本地文件系统**装依赖（`/sdcard` 是 noexec，esbuild 二进制跑不起来）：

   ```bash
   mkdir -p /root/shadcn-build && cp -r /storage/emulated/0/M/shadcn/. /root/shadcn-build/
   cd /root/shadcn-build && npm install --no-audit --no-fund && npm run full
   cp -r plugin /storage/emulated/0/M/shadcn/   # 产物拷回
   ```

5. **`--budget panel` 与 BRIEF 判据不一致**：`BRIEF.md:16` 的完成判据写的是不带 budget 的 `check.mjs plugin --load --json`，而 `scripts/verify.mjs:55` 与本验收用的是 `--budget panel`。两者都跑过、都是 0 error；只是文档命令与脚本参数没对齐，建议 BRIEF 补上 `--budget panel`。

6. **主题数量被脚本硬编码为 2**：`scripts/build-plugin.mjs:26` 断言 `themes.length !== 2` 抛错、`scripts/verify.mjs:19` 同样要求 `=== 2`。将来出第 3 套主题（126 个组合里的其它 base×accent）必须同时改这两处 + template 的 4 处面板 id 无关，否则 build/verify 直接红。属已知设计耦合，不是当前缺陷。

7. **hex 大小写显示差异（无功能影响）**：`plugin/package.json` 里存的是小写（`"backdropTop": "#ffffff"`），而 `check.mjs --json` 输出的 manifest 段显示为大写（`#FFFFFF`）。检查器的显示归一化所致；`tokens` 面板表格用的是真源小写值。dsh-go 主题接受两种写法。

**结论**：12 项静态/加载验收全通过，0 error。插件已处于「可安装」状态，剩安装与真机可见性两项待主代理执行。


---

## 主代理收尾补记（20:03，最终状态）

- 已执行 `dsh plugin --profile web add /storage/emulated/0/M/shadcn/plugin` → `dsh-shadcn-ui@link:../../../../storage/emulated/0/M/shadcn/plugin`，`dsh plugin --profile web list` 已见 dsh-shadcn-ui。清单第 13 项 ✅。
- composer.tools 英文 label 已改：open-catalog → `Browse`，open-tokens → `Themes`；重跑 `check.mjs --load --json --budget panel` → `load.ok: true`、14/14 views ok、**0 error / 0 warning**、18 条 note。清单第 10 项 ✅。
- 第 14 项：插件已安装并列入 profile；App 界面为运行中引擎的下一屏，需人工打开确认（代码侧 3 面板 + 1 画布 + 2 主题 + 2 tools 的清单已通过 check）。状态记「已安装，待目视」。
- `showcase/README.md` 体积已改 515 KB；`BRIEF.md` 判据已补 `--budget panel`。
- 上述「发现」1/2/3/5 是修复前记录，均已按本补记处置。4 的 npx 缓存说明保留作为已知环境限制（`scripts/build-canvas.mjs` 已提供 /root/shadcn-build 影子目录重建入口）。
