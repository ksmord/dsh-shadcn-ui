# Shadcn UI × DSH Go 适配项目 Brief（v1）

**目标**：以 `github.com/shadcn-ui/ui`（快照 `b37b8de`，2026-12-18，`apps/v4/registry/new-york-v4` 共 62 个 UI 组件）为上游，产出一个可直接安装的 dsh-go 手机原生插件 `dsh-shadcn-ui`，把 shadcn/ui 的设计语言与组件资产带进 DSH Go 原生界面与离线画布。

**交付物（全部源码位于 `/storage/emulated/0/M/shadcn`）**

1. `plugin/`：可安装插件。贡献 2 套主题（shadcn neutral 明暗、shadcn zinc+blue 明暗）、3 个面板（组件目录 / 设计令牌 / 安装指南）、1 个离线画布（真实 shadcn React 组件 Showcase，单文件 HTML，无外链）、2 个输入框工具入口（组件库 / 主题）。
2. `packages/adapter/`：TypeScript 适配器。解析上游 `apps/v4/registry/themes.ts` 的 oklch CSS 变量 → dsh-go 48 色主题 JSON；支持 base × accent 组合与 CLI；带 `node:test` 单测。
3. `packages/component-map/`：62 个上游组件 → dsh-go 原生视图组件的映射表（`native` / `composed` / `app` / `canvas` 四态），JSON + 覆盖率校验脚本。
4. `showcase/`：esbuild + React + Tailwind v4 演示站，复用上游真实组件源码；构建为 `plugin/canvas` 单文件。
5. `upstream/ui/`：上游源码快照（已含 `.git`、`LICENSE.md`，commit `b37b8de`）。
6. `README.md`、`docs/ARCHITECTURE.md`、`docs/COMPONENT-MATRIX.md`、安装与验证说明。

**约束**：画布禁外链网络与 `eval`；≤50 文件 / 单文件 ≤2 MiB / 总计 ≤4 MiB；插件 manifest <16 KiB；界面中文；上游源码只读（showcase 内复制并改 import）；构建可重复；不引入桌面专有路径。

**完成判据**：`node /root/.dsh/skills/dsh-go-plugin/kit/bin/check.mjs plugin --load --json --budget panel` 零 error；`dsh plugin --profile web add /storage/emulated/0/M/shadcn/plugin` 成功；`npm test` 全绿；`npm run build` 从干净状态重建画布与 manifest；3 个面板 + 1 个画布在 App 中可见。
