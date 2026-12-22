# 提示词优化 · 任务释义

## 原话
> 在github上看看shadcn/ui这个项目，把它适配成dsh go 的插件项目，源码请放/storage/emulated/0/M/shadcn，优化理解我的提示词，然后让子代理起来干活

## 优化后的任务书（执行口径）
- **对象**：GitHub `shadcn-ui/ui`（快照 `b37b8de`，`apps/v4/registry/new-york-v4`，62 个 UI 组件；`themes.ts` 7 个 base + 17 个 accent）。
- **目标**：把 shadcn/ui 的**设计语言 + 组件资产**适配成 **dsh-go 手机原生插件**（不是 Cordis 网页插件）`dsh-shadcn-ui`，可用 `dsh plugin --profile web add` 安装。
- **交付**：2 套主题（`shadcn-neutral`、`shadcn-zinc-blue`）· 3 个原生面板（`catalog` / `tokens` / `guide`）· 1 个离线画布（`gallery`，真实 React 组件单文件）· 2 个输入框工具入口；另有 theme adapter、62 组件映射、showcase 源码与验收文档。
- **位置**：`/storage/emulated/0/M/shadcn`。上游只读在 `upstream/ui/`，插件在 `plugin/`。
- **执行方式**：一人公司子代理体系（架构 GPT-6.1 Sol → 工程师 dp4.1f / glm5.3f → 测试 qwen3.8f），主代理只做立项、集成与验收。
- **完成判据**：`check.mjs plugin --load --json --budget panel` 零 error、`dsh plugin --profile web add` 成功、`npm test` 全绿、`npm run verify` 通过。

原话里“优化理解我的提示词”按「先给任务书定型，再派子代理」处理，落地为 `BRIEF.md` 与本文。

后续用户澄清：没有 npm，直接上传 GitHub（见 `docs/GITHUB-RELEASE.md`）。
