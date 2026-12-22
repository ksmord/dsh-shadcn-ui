# Shadcn UI × DSH Go（`dsh-shadcn-ui`）

把 [shadcn/ui](https://ui.shadcn.com) 的设计语言与组件资产带进 **dsh-go 手机原生界面**：一个可安装的原生插件 `dsh-shadcn-ui`，贡献 2 套主题、3 个面板、1 个离线画布、2 个输入框工具。

上游快照：`shadcn-ui/ui` @ **`b37b8de`**（2026-12-18，`apps/v4/registry/new-york-v4`，62 个 UI 组件），只读存放在 `upstream/ui/`。

> 这是 dsh-go 原生插件（`dshGo` 清单 + `lib/index.js` 出 JSON 视图），**不是** Cordis 网页插件：安装用 `dsh plugin --profile web add`，不用 `plugin_manager install_bundle`。

## 目录结构

```
shadcn/
├── BRIEF.md                    项目任务书
├── package.json                根脚本：build / build:canvas / test / verify / full
├── plugin/                     ★ 可直接安装的插件目录（dsh-shadcn-ui）
│   ├── package.json            构建产物：manifest（含 __THEMES__ 展开后的 2 套主题）
│   ├── package.template.json   manifest 源文件（主题占位 "__THEMES__"）
│   ├── lib/index.js            运行时：3 面板 + 1 画布的数据视图
│   ├── data/components.json    62 组件映射（由 component-map 拷贝）
│   ├── canvas/index.html       离线画布（由 showcase/dist 拷贝）
│   └── cordis.patch.yml        组合包补丁（注册 dsh-shadcn-ui）
├── packages/
│   ├── adapter/                上游 themes.ts(oklch) → dsh-go 48 色主题（TS + 15 单测 + CLI）
│   └── component-map/          62 组件 → dsh-go 原生视图四态映射（JSON + 校验脚本）
├── showcase/                   esbuild + React + Tailwind v4 演示站，构建为画布单文件
├── scripts/
│   ├── build-plugin.mjs        主题→manifest、拷贝 components.json 与画布
│   ├── build-canvas.mjs        /root/shadcn-build 影子目录重画布并拷回
│   └── verify.mjs              离线自检（manifest/主题/画布/映射/check.mjs）
├── docs/                       ARCHITECTURE / COMPONENT-MATRIX / VERIFICATION / PROMPT
└── upstream/ui/                上游源码快照（只读，MIT）
```


## GitHub 仓库与安装

仓库：https://github.com/ksmord/dsh-shadcn-ui

**从 GitHub 安装（没有 npm）**

1. 打开仓库的 [Releases](https://github.com/ksmord/dsh-shadcn-ui/releases)，下载 `dsh-shadcn-ui-0.1.1.tgz`，在 DSH Go「设置 › 插件 › 已安装 › 从本地导入」选择它。
2. 或 clone 后把 `plugin/` 目录装进本机：

```bash
git clone https://github.com/ksmord/dsh-shadcn-ui.git
cd dsh-shadcn-ui
dsh plugin --profile web add ./plugin
```

本页下方的 `/storage/emulated/0/M/shadcn` 路径是作者手机上的开发工作目录。

## 快速开始

### 1. 构建

```bash
cd /storage/emulated/0/M/shadcn
npm run build:canvas   # showcase → showcase/dist/index.html
npm run build          # adapter 主题 + 映射 + 画布 → plugin/package.json、plugin/data、plugin/canvas
```

`npm run build` 只跑一次即可产出可安装目录；画布已存在时可跳过 `build:canvas`。

### 2. 检查

```bash
node /root/.dsh/skills/dsh-go-plugin/kit/bin/check.mjs plugin --load --json --budget panel
node scripts/verify.mjs
```

期望：check.mjs **零 error、零 warning**（18 条 note 为对比度校正等提示），verify 打印 `OK all checks passed`。

### 3. 安装

```bash
dsh plugin --profile web add /storage/emulated/0/M/shadcn/plugin
```

### 4. 在 App 哪里看

| 内容 | 入口 |
| --- | --- |
| 组件库 / 设计令牌 / 使用指南 3 个面板 | 全部功能 → **Shadcn UI**；对话「插件」页签、聊天页插件胶囊也有入口 |
| 组件画布（离线 Showcase） | 同上点「组件画布」，或面板里点「打开画布」 |
| 2 套主题 | 设置 → 主题 → 选 **Shadcn 中性** / **Shadcn 锌灰 · 蓝** |
| 2 个输入框工具（组件库 / 主题令牌） | 输入框上方「＋」工具面板 |

选主题后若界面没变，按下面的 FAQ 重启引擎。完整验收记录见 [docs/VERIFICATION.md](docs/VERIFICATION.md)。

## 贡献清单（4 类）

| 类型 | id | 说明 |
| --- | --- | --- |
| theme | `shadcn-neutral` | Neutral 明暗，seed `#171717` / `#e5e5e5` |
| theme | `shadcn-zinc-blue` | Zinc base × Blue accent 明暗，seed `#1447e6` / `#193cb8` |
| panel | `catalog` | 组件库：62 组件按 8 类分组，点行复制安装命令 |
| panel | `tokens` | 设计令牌：48 色 × 明暗表格，点行复制 hex |
| panel | `guide` | 使用指南：安装 / 主题 / 画布 / 映射说明 |
| canvas | `gallery` | 离线画布：真实 shadcn React 组件，单文件无外链 |
| composer.tools | `open-catalog` / `open-tokens` | 加号面板两个入口 |

## 常见问题

**Q：`showcase` 里 `npm install` / 构建失败，报 esbuild 权限或 `Permission denied`。**
`/sdcard`（手机存储）挂载为 **noexec** 且不支持 symlink，`node_modules/.bin` 链接与 esbuild 二进制都跑不起来。解决办法是在本地文件系统建**影子目录**构建，再把产物拷回：

```bash
mkdir -p /root/shadcn-build && cp -r /storage/emulated/0/M/shadcn/showcase/. /root/shadcn-build/
cd /root/shadcn-build && npm install --no-audit --no-fund && npm run build
cp dist/index.html /storage/emulated/0/M/shadcn/showcase/dist/index.html
cd /storage/emulated/0/M/shadcn && npm run build   # 重新拷贝进 plugin/canvas
```

**Q：改了 `plugin/lib/index.js` 或 `plugin/package.json`，App 里没变化。**
引擎只在启动时读一次插件，改 `lib` 后需要在 App 的「**引擎**」页**重启引擎**才生效（不是刷新页面）。

**Q：面板空白、只有「组件目录暂无数据」。**
先确认 `plugin/data/components.json` 存在（`npm run build` 会生成），再重启引擎；`check.mjs --load` 能列出 `panels: catalog,tokens,guide` 说明注册成功。

**Q：画布打不开 / 看不到。**
清单声明了 `requires: ["canvas"]` 与 `fallbackPanel: "catalog"`：当前 App 若不支持 canvas 能力，会自动退到「组件库」面板——此时看到的是组件列表，属预期行为。

## License

上游 shadcn/ui 为 **MIT**（见 `upstream/ui/LICENSE.md`）。本仓库的适配代码、映射表与插件同样按 MIT 分发；画布内组件源码复制自上游，保留其版权与许可。
