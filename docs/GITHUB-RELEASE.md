# GitHub 发布记录

- 仓库：https://github.com/ksmord/dsh-shadcn-ui （public）
- 默认分支：`main`
- 可见性：public；description 与 topics 已设置
- Topics：`dsh-go` `dsh-go-plugin` `dsh-plugin` `shadcn-ui` `shadcn` `dsh-go-market`
  - `dsh-plugin`：DSH Market Pro 社区目录的自动发现 Topic（每日刷新进入待审核队列）
- Release：https://github.com/ksmord/dsh-shadcn-ui/releases/tag/v0.1.0
- 附件：`dsh-shadcn-ui-0.1.0.tgz`（161,909 B，`npm pack` 产物，内含 package.json / lib / data / canvas / cordis.patch.yml / README / LICENSE）

## 没有 npm 的安装方式

1. 从 Release 下载 `dsh-shadcn-ui-0.1.0.tgz`
2. DSH Go → 设置 → 插件 → 已安装 → **从本地导入** → 选该 tgz
3. 或 `git clone https://github.com/ksmord/dsh-shadcn-ui.git && cd dsh-shadcn-ui && dsh plugin --profile web add ./plugin`

## 说明

- 用户明确：没有 npm，上传到 GitHub。DSH Go 官方市场（ccch1mneyyy/dsh-go-market）的正式条目要求先有 npm 公开包，因此本次走 GitHub 仓库 + Release + `dsh-plugin` Topic 的社区发现路径，没有提交官方市场 PR。
- 仓库首版提交：7fad7a1（feat: dsh-shadcn-ui — shadcn/ui for DSH Go）
- 后续提交：fb2ae24（README 的 GitHub 安装说明）、1cb12bb（plugin README 的 GitHub 安装说明）


## v0.1.1（画布握手修复）

- Release：https://github.com/ksmord/dsh-shadcn-ui/releases/tag/v0.1.1
- 附件：`dsh-shadcn-ui-0.1.1.tgz`（sha256 b772bcf774e7c65aa45a9c427f62ebd96ef9ca2c7739b275697707fb2a6b0802）
- 修复：canvas 增加 window.dshCanvas.ready() 握手（见 docs/BUG-CANVAS-CIRCUIT-2026-12-22.md）

## v0.1.2（CSP 外链脚本修复）

- Release：https://github.com/ksmord/dsh-shadcn-ui/releases/tag/v0.1.2
- 附件：`dsh-shadcn-ui-0.1.2.tgz`（sha256 130c5437f92a1f83f77b2c9c41bc71d8e1d601d95040d554178b5463707bf583）
- 修复：画布 JS 从内联 `<script>` 改为同源 `<script src="./app.js">`，符合 canvas CSP `script-src <origin>`；0.1.1 的 ready 握手才真正能执行。见 docs/BUG-CANVAS-CIRCUIT-2026-12-22.md 第二层。
