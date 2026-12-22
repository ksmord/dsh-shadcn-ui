# showcase — shadcn/ui × DSH Go 离线画布

单页移动优先演示站：从上游 `upstream/ui/apps/v4/registry/new-york-v4/ui/`（快照 `b37b8de`）原样复制的 **22 个真实 shadcn/ui 组件**，构建为无外链的单文件 `dist/index.html`（< 2 MiB）。

## 组件清单（22）

button, card, badge, alert, avatar, progress, table, tabs, accordion, input, textarea, select, checkbox, switch, slider, separator, skeleton, tooltip, dialog, dropdown-menu, label, radio-group

复制时唯一改动：`from "cn"` → `from "@/lib/utils"`；`dialog.tsx` 内部 `@/registry/new-york-v4/ui/button` → `@/components/ui/button`。

## 页面分区

Foundations（neutral 色板色块，oklch 值取自上游 `themes.ts`）· Buttons & Badges · Cards & Alerts · Forms · Data · Navigation · Overlays。顶部 sticky 标题 + 明暗切换（localStorage 记忆，默认跟随系统），底部一行「上游 MIT · shadcn-ui/ui · 本地离线渲染」。

## 构建

```bash
npm install --no-audit --no-fund
npm run build        # esbuild bundle + @tailwindcss/cli v4，内联进 dist/index.html，打印字节数
```

- esbuild `alias: {"@": src}`，React 19.2.3，Tailwind v4 `@custom-variant dark`（class 切换）。
- **/sdcard 注意**：手机存储是 noexec 且不支持 symlink，`npm install` 会因 esbuild postinstall / `.bin` 链接失败。在本地文件系统（如 `/root`）建影子目录安装并构建，再把 `dist/index.html` 拷回本目录；或 `npm install --no-bin-links`（esbuild 二进制仍无法在 noexec 上执行，需影子目录）。
- `NODE_OPTIONS=--max-old-space-size=1536` 已写入 build 脚本。

## 验收

- `dist/index.html` ≈ 515 KB，无 `<script src=` / `<link href=` 外链；`https?://` 仅出现在 JS 字符串字面量（React 错误信息 URL、SVG 命名空间）与 CSS 注释中。
- tabs / accordion / dialog / dropdown-menu / tooltip 均为 Radix 真实交互。
- 无 eval、无远程字体、无远程图片；图标来自 lucide-react。
