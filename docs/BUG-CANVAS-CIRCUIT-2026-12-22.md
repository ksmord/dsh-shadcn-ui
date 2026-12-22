# 画布打开即被熔断（「多次异常，已暂时停用」）— 根因与修复

时间：2026-12-22 20:41（截图）→ 21:00（定位并修复）。App：DSH Go 2.2.0+12202012，DSH 0.3.0-rc.2。

## 现象

点「组件画布」进入 `gallery`，页面显示：

> 「Shadcn UI」画布多次异常，已暂时停用 —— 改用原生面板

不是 WebView 崩溃（没有进程退出、`failure.lines` 为空，也没有 `canvas-error` 的 JS 报告）。

## 根因

**画布没有调用 `window.dshCanvas.ready()` 完成握手。**

证据（DSH Go 源码，2026-12-22 main）：

- `app/lib/ui/plugins/canvas/canvas_server.dart` 的 `buildCanvasBootScript` 才把 `window.dshCanvas` 注入页面：
  `{ ready(height), resize(height), invoke(actionId,payload), openLink(url), onInit(fn), onPatch(fn), onTheme(fn), onQuiet(fn) }`。
  其中 `ready: function(height){ post(height!=null?{t:"ready",height:height}:{t:"ready"}) }`。
  测试样例里的最小页面也只写：`window.dshCanvas.ready();`（`app/test/ui/plugins/canvas/canvas_server_test.dart:71`）。
- `app/lib/ui/plugins/canvas/canvas_view.dart`：只有收到 `CanvasReady` 消息才 `_host.markReady(lease)`、`setState(_phase = ready)`。
- `app/lib/ui/plugins/canvas/canvas_host.dart:220`：`acquire` 时 `_readyTimer = Timer(readyTimeout /*5s*/, _onReadyTimeout)`；
  超时 `_onReadyTimeout` 调 `recordFault(lease.package, lease.id, CanvasFaultKind.readyTimeout)`。
- `defaultFaultThreshold = 2`（5 分钟内 2 次 loadError/readyTimeout），达到后 `_circuitUntil = now + 5min`；
  `canvas_view.dart:778` 显示 `plugslotsCanvasCircuitOpen`：「「{plugin}」画布多次异常，已暂时停用」。
- 实测旧 `plugin/canvas/index.html`（0.1.0）：`dshCanvas` 出现 **0** 次，全 HTML 无 `ready()` 调用 → 每次打开 5 秒后记一次 readyTimeout → 第二次触发熔断 → 就是截图里的画面。

一句话：不是「渲染崩了」，是**画布 SDK 握手缺失**——App 在等 `CanvasReady`，我们的 React 页面直接 `createRoot(...).render(...)` 完就没事了。

## 修复（0.1.1）

1. 新增 `showcase/src/dsh-canvas.ts`：注册 `window.dshCanvas.onTheme` 同步明暗，并调用 `window.dshCanvas.ready(document.documentElement.scrollHeight)`。
2. `showcase/src/main.tsx` 引入并调用 `connectDshCanvas()`；`src/App.tsx` 监听 `dsh-canvas-theme` 同步图标 state。
3. 重新构建：画布 528,047 B（0.1.0 为 527,619 B），`dshCanvas` 出现在产物，`ready(document.documentElement.scrollHeight)` 在产物中。
4. `scripts/verify.mjs` 加防回归断言：画布必须含 `dshCanvas` 与 `ready(document.documentElement.scrollHeight)`；缺任一即 FAIL。
5. 版本 0.1.0 → 0.1.1；`/sdcard/Download/DSH-Go/dsh-shadcn-ui-0.1.1.tgz` 已本地导入并替换安装。

## 如何恢复被熔断的页面

熔断是内存态，`circuitDuration = 5min`；最后一次异常（20:41）之后超过 5 分钟会自动失效。重新从「组件画布」进入即可；若刚点完仍在 5 分钟内，等一会或重启 App 后重进。

## 第二层：0.1.1 之后仍「插件画布已停止响应」的根因（0.1.2 修复）

21:14 截图变成「插件画布已停止响应」（`plugslotsCanvasCrashed`，不是之前的「多次异常」）。读 App 源码 + 0.1.1 产物发现：

- `app/lib/ui/plugins/canvas/canvas_server.dart` 的 `buildCanvasCsp` 返回
  `... style-src <origin> 'unsafe-inline'; script-src <origin>; ...` —— **`script-src` 没有 `'unsafe-inline'`**，只允许同源外部脚本。
- 0.1.1 的 `dist/index.html`（528,047 B）还是单一 HTML：`<script>...462KB JS...</script>` 全内联。
  我们的 `dshCanvas.ready()` 写在那个内联 bundle 里 → 被 CSP 拦掉，页面 JS 一行都没执行 → 5 秒
  `readyTimeout` 记一次 fault → `_phase = crashed` → 看到「插件画布已停止响应 / 重新载入」。
- 沙箱里 `style-src` 允许 `'unsafe-inline'`，所以 CSS 可以继续内联，只有 JS 必须走同源文件。

0.1.2 修复：
- `showcase/build.mjs`：不再把 `js` 塞进 `<script>`，改为写 `dist/app.js`（462,124 B）+ `dist/index.html`（65,946 B），HTML 用 `<script src="./app.js"></script>`。
- `scripts/build-canvas.mjs` / `scripts/build-plugin.mjs`：连同 app.js 一起拷到 `plugin/canvas/`。
- `scripts/verify.mjs`：断言 HTML 只有同源外部 script、没有内联 script，且 app.js 含 `dshCanvas` 与 `ready(document.documentElement.scrollHeight)`。
- 版本 0.1.2，`/sdcard/Download/DSH-Go/dsh-shadcn-ui-0.1.2.tgz` 本地导入；`dsh plugin --profile web list` → `dsh-shadcn-ui@0.1.2`。
- 重新打开「组件画布」即可（熔断内存态已过期）。
