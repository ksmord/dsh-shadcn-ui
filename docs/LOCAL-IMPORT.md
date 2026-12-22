# 本地导入部署记录（2026-12-22 20:36 +08:00）

- 本地导入包：`/sdcard/Download/DSH-Go/dsh-shadcn-ui-0.1.0.tgz`（159 KB，GitHub Release 附件同款）
- SHA-256：`ff078340aedaaa907d7be97f346a2f5f0d89f35e9b5050e92a77f12fa2de4331`
- 操作：先 `dsh plugin --profile web remove dsh-shadcn-ui`，再
  `dsh plugin --profile web add /sdcard/Download/DSH-Go/dsh-shadcn-ui-0.1.0.tgz`
- profile 依赖：`dsh-shadcn-ui: file:/sdcard/Download/DSH-Go/dsh-shadcn-ui-0.1.0.tgz`
- `dsh plugin --profile web list`：`dsh-shadcn-ui@0.1.0`（实体安装，不再是 link）
- 安装后 `check.mjs --load --json --budget panel`：load.ok true，14/14 views ok，0 error / 0 warning
- 状态：已本地导入部署到本机 web profile。


## 0.1.1 更新（21:02）

- 新包：`/sdcard/Download/DSH-Go/dsh-shadcn-ui-0.1.1.tgz`（sha256 `b772bcf...b0802`）
- 已 `dsh plugin --profile web remove dsh-shadcn-ui` → `dsh plugin --profile web add` 新包；profile 依赖为 `file:...0.1.1.tgz`，`dsh plugin --profile web list` → `dsh-shadcn-ui@0.1.1`

## 0.1.2 更新（21:32）

- 新包：`/sdcard/Download/DSH-Go/dsh-shadcn-ui-0.1.2.tgz`（sha256 `130c543...bf583`）
- 已 remove 旧 0.1.1 → add 0.1.2；`dsh plugin --profile web list` → `dsh-shadcn-ui@0.1.2`
- 修复 CSP 内联脚本被拦：改为 `dist/app.js` + `<script src="./app.js">`
