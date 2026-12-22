# @shadcn-dsh/component-map

上游 `shadcn/ui`（快照 `new-york-v4`，62 个 UI 组件）→ dsh-go 原生视图组件 / 画布的四态映射表。

## 目录

```
data/components.json   # 62 条映射，字段：name / title / category / dsh / status / note
scripts/build.mjs      # 从 upstream _registry.ts 提取名单，补齐缺失项为 canvas 并写回，输出统计
scripts/validate.mjs   # 断言 62/62 全覆盖、无多余、无重复、status/category 合法、dsh 非空
```

## 字段约定

| 字段 | 说明 |
| --- | --- |
| `name` | 上游组件名（与 `_registry.ts` 一致） |
| `title` | 英文标题（首字母大写，如 `Alert Dialog`） |
| `category` | `基础` / `布局` / `表单` / `数据展示` / `反馈` / `导航` / `浮层` / `聊天` |
| `dsh` | dsh-go 原生视图组件名数组（前端 / 面板 / 可视化卡可用类型） |
| `status` | `native`：原生组件直接对应；`composed`：由 1–2 个原生组件组合；`app`：依赖 App 级界面（sheet / 气泡 / 滚动容器 / 方向）；`canvas`：上游新增未映射，自动补全占位 |
| `note` | 中文映射说明 |

## 命令

```bash
cd packages/component-map
node scripts/validate.mjs   # 或 npm run validate
node scripts/build.mjs      # 或 npm run build（幂等；仅在有缺失项时改写 JSON）
```

`build.mjs` 的行为：

1. 用正则 `\bname:\s*["']([^"']+)["']` 从 `upstream/ui/apps/v4/registry/new-york-v4/ui/_registry.ts` 提取去重后的组件名单；
2. 与 `data/components.json` 对比；
3. 缺失项追加 `{name, title, category:"基础", dsh:["text"], status:"canvas", note:"自动补全：上游新增组件，尚未手工映射。"}` 并写回；
4. 打印 upstream / entries / added / coverage / status / category 统计；上游名单不为 62 或覆盖不全时退出码非 0。

## 当前映射统计（62/62）

- status：`native` 24、`composed` 32、`app` 6、`canvas` 0
- category：`表单` 16、`浮层` 9、`布局` 8、`反馈` 7、`导航` 7、`数据展示` 5、`基础` 5、`聊天` 5

## 映射示例

| 上游 | dsh | status |
| --- | --- | --- |
| accordion | accordion | native |
| alert | callout | native |
| alert-dialog | confirm | composed |
| avatar / badge | avatar / badge | native |
| button | actions | native |
| card | stack | native |
| chart | chart | native |
| checkbox | toggle | composed |
| dialog | sheet | app |
| empty | emptyState | native |
| form | form | native |
| input / textarea | textField | native |
| progress | progress | native |
| radio-group | options | native |
| select | select | native |
| separator | divider | native |
| slider | slider | native |
| switch | toggle | native |
| table | table | native |
| tabs | tabs | native |
| toast / sonner | toast | composed |
| toggle-group | segmented | native |
| tooltip | callout | composed |
| kbd | text | native |
| spinner | progress | composed |
| attachment | image | composed |
| bubble | assistantBubble | app |
| message | text | composed |
| message-scroller | stack | app |
| direction | app | app |

其余组件（calendar → date、combobox → select、command → sheet+textField、context-menu / dropdown-menu / menubar → actions、hover-card → callout、input-otp → textField、item → row、popover → sheet、sheet → sheet app、sidebar → sheet+stack、skeleton → progress、breadcrumb → row+text、carousel → stack+segmented、resizable / scroll-area → stack、marker → divider 等）见 `data/components.json`。

## 验证输出

```
component-map validate
  upstream: 62, entries: 62, covered: 62/62
  status: {"native":24,"composed":32,"app":6}
  category: {"布局":8,"反馈":7,"浮层":9,"数据展示":5,"导航":7,"基础":5,"表单":16,"聊天":5}
OK 62/62 coverage, no extras, statuses valid, dsh non-empty.
```
