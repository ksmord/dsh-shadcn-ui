# @shadcn-dsh/adapter

把上游 `upstream/ui/apps/v4/registry/themes.ts`（shadcn/ui v4 主题）转换成 dsh-go 插件可用的 48 色主题 JSON。

## 特性

- **无第三方颜色库**：自实现 OKLCH → 线性 sRGB → gamma sRGB，越界通道 clamp，输出小写 6 位 hex。
- **支持格式**：`oklch(L C H)`、`oklch(L C H / 10%)`、`#rgb`、`#rgba`、`#rrggbb`、`#rrggbbaa`；非法值抛 `Error`。
- **alpha 合成**：半透明颜色按 sRGB 通道合成到当前模式的 `background` 上（深色模式取深色背景），保证输出恒为 6 位 hex。
- **base × accent 组合**：7 个 base（neutral / stone / zinc / mauve / olive / mist / taupe）为完整明暗变量；17 个 accent（amber / blue / … / yellow）为局部覆盖，逐个合并到 base 上。
- **无 TS 运行时依赖**：读取 `themes.ts` 文本 → 去 import 行、改 export 声明、去 `as const satisfies` 与 `export type Theme` → 通过 `data:text/javascript;base64,...` 动态 import。
- **48 键映射**：见 `src/mapping.ts` 的 `COLOR_MAP`；缺失变量走 fallback 链，字面量 token（link/success/…）固定输出。

## 目录

```
src/color.ts    # 颜色解析与转换：parseColor / oklchToSrgb / resolveColor / oklchToHex
src/themes.ts   # 上游 themes.ts 加载：loadThemes / composeTheme / listThemes
src/mapping.ts  # 48 键映射：COLOR_MAP / mapThemeColors / toDshTheme
src/index.ts    # 公共 API
src/cli.ts      # 命令行：--base --accent --all --pretty --out --list
test/           # node:test 单测（15 条）
```

## 使用

```ts
import { loadThemes, composeTheme, toDshTheme } from "@shadcn-dsh/adapter";

const themes = await loadThemes();               // 24 条上游主题
const merged = await composeTheme("neutral", "blue"); // light/dark 已合并
const theme = await toDshTheme("zinc", "blue");  // 完整 dsh-go 主题对象
console.log(Object.keys(theme.light).length);    // 48
```

`toDshTheme(baseName, accentName)` 返回：

- `id`: `shadcn-<base>` 或 `shadcn-<base>-<accent>`
- `label` / `description`: `{ zh, en }`
- `extends`: `"paper"`
- `seed` / `seedDark`: `light.primary` / `dark.primary`
- `light` / `dark`: 各 48 个 hex 键
- `surface` / `bubble`: 固定预设（flat/none/vertical/corners；soft/plain/round/uniform/ghost/outlined/primary/squircle/outlined/hairline/corners:10）

主题源路径默认按模块位置解析 `../../../upstream/ui/apps/v4/registry/themes.ts`，可用环境变量 `SHADCN_THEMES_PATH` 覆盖。

## CLI

```bash
cd packages/adapter
npx tsx src/cli.ts --list
npx tsx src/cli.ts --base neutral --accent blue --all --pretty
npx tsx src/cli.ts --base zinc --accent red --all --out ../../tmp/zinc-red.json
```

- `--base` 默认 `neutral`；`--accent` 省略或 `neutral` 表示只用 base。
- `--all` 输出完整 48 色主题 JSON（默认行为，显式写出兼容脚本）。
- `--pretty` 缩进 2 格；`--out <file>` 写入文件（目录自动创建），stdout 不输出。

## 测试与构建

```bash
npx --yes tsx --test test/*.test.ts   # 或 npm test
npm run build                          # esbuild -> dist/
```

测试覆盖：纯白 / 纯黑 / 带 alpha / 非法值抛错 / 48 键齐全且为 6 位 hex / neutral 与 zinc 不同 / blue accent 改变 primary / dark 模式存在且独立合成 / 全量 7×18 组合 / 缺失变量 fallback / CLI 输出形状。

## 映射表（48 键）

| dsh-go 键 | 来源 | dsh-go 键 | 来源 |
| --- | --- | --- | --- |
| backdropTop | background | link | #2563eb |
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
| codeWellBg | surface | success | #16a34a |
| codeWellHeader | secondary | warning | #f59e0b |
| codeWellFg | foreground | danger | destructive |
| codeWellBorder | border | info | #2563eb |
| syntaxKeyword | #7c3aed | syntaxString | #16a34a |
| syntaxNumber | #ea580c | syntaxComment | muted-foreground |
| syntaxFunction | #2563eb | syntaxType | #0891b2 |

## 已验证结果

- `npx --yes tsx --test test/*.test.ts`：15/15 pass。
- `npx tsx src/cli.ts --base neutral --accent blue --all --pretty`：输出 `id: "shadcn-neutral-blue"`，light/dark 各 48 键，seed `#1447e6` / `#193cb8`。
- `npx tsx src/cli.ts --list`：7 bases + 17 accents（上游实际含 17 个 accent，多于最初设想的 13 个，动态发现全部兼容）。
