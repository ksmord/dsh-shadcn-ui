# COMPONENT MATRIX — 62 个 shadcn/ui 组件 → dsh-go

来源：`packages/component-map/data/components.json`（唯一真源，上游 `new-york-v4` @ `b37b8de`）。
本文件由脚本生成，请勿手改；改映射请改 JSON 后重跑：

```bash
node -e 'const fs=require("fs");const d=JSON.parse(fs.readFileSync("packages/component-map/data/components.json","utf8"));console.log(d.map(c=>`| ${c.title} | ${c.category} | ${c.dsh.join(" + ")} | ${c.status} | ${c.note} |`).join("\n"))'
```

## 统计

- 组件总数：**62**（62/62 覆盖，无多余、无重复）
- 形态：native **24** / composed **32** / app **6** / canvas **0**
- 分类：基础 5 / 布局 8 / 表单 16 / 数据展示 5 / 反馈 7 / 导航 7 / 浮层 9 / 聊天 5

校验命令：`node packages/component-map/scripts/validate.mjs`

## 映射表

| 组件 | 分类 | dsh-go 映射 | 形态 | 说明 |
| --- | --- | --- | --- | --- |
| Accordion | 布局 | accordion | native（原生） | 折叠面板直接对应原生 accordion 视图。 |
| Alert | 反馈 | callout | native（原生） | 提示条映射为 callout。 |
| Alert Dialog | 浮层 | confirm | composed（组合） | 模态确认对话框由 confirm 卡片承载。 |
| Aspect Ratio | 布局 | image | composed（组合） | 固定比例容器映射为 image 宽高比约束。 |
| Avatar | 数据展示 | avatar | native（原生） | 头像直接对应原生 avatar。 |
| Badge | 数据展示 | badge | native（原生） | 徽标直接对应原生 badge。 |
| Breadcrumb | 导航 | row + text | composed（组合） | 面包屑用 row 排列若干 text 节点。 |
| Button | 基础 | actions | native（原生） | 按钮映射为 actions 操作行。 |
| Button Group | 基础 | actions + segmented | composed（组合） | 按钮组用 actions 排列，互斥选择可降级为 segmented。 |
| Calendar | 表单 | date | composed（组合） | 单日选择映射为表单 date 字段，区间用两枚 date。 |
| Card | 布局 | stack | native（原生） | 卡片映射为 stack 容器。 |
| Carousel | 数据展示 | stack + segmented | composed（组合） | 轮播用 stack 内容加 segmented/actions 翻页。 |
| Chart | 数据展示 | chart | native（原生） | 图表直接对应原生 chart。 |
| Checkbox | 表单 | toggle + options | composed（组合） | 复选映射为 toggle/options multi 组合。 |
| Collapsible | 布局 | accordion | composed（组合） | 单项折叠用 accordion 单面板承载。 |
| Combobox | 表单 | select | composed（组合） | 可搜索下拉降级为 select。 |
| Command | 导航 | sheet + textField | composed（组合） | 命令面板用 sheet 承载，textField 做过滤。 |
| Context Menu | 浮层 | actions | composed（组合） | 上下文菜单映射为长按 actions 行。 |
| Dialog | 浮层 | sheet | app（应用级） | 对话框由 App 级 sheet 承载。 |
| Drawer | 浮层 | sheet | app（应用级） | 抽屉由 App 级 sheet 承载。 |
| Dropdown Menu | 浮层 | actions | composed（组合） | 下拉菜单映射为 actions 选项列表。 |
| Empty | 反馈 | emptyState | native（原生） | 空态直接对应原生 emptyState。 |
| Field | 表单 | form | composed（组合） | 字段包装映射为 form 内单个字段组。 |
| Form | 表单 | form | native（原生） | 表单直接对应原生 form 卡片。 |
| Hover Card | 浮层 | callout | composed（组合） | 悬浮卡片映射为 callout。 |
| Input | 表单 | textField | native（原生） | 单行输入直接对应原生 textField。 |
| Input Group | 表单 | row + textField | composed（组合） | 输入组用 row 组合前后缀按钮与 textField。 |
| Input OTP | 表单 | textField | composed（组合） | 验证码用单个 textField 承载。 |
| Item | 布局 | row | composed（组合） | 列表项映射为 row。 |
| Label | 基础 | text | native（原生） | 标签映射为 text。 |
| Menubar | 导航 | actions | composed（组合） | 菜单栏映射为 actions 行。 |
| Navigation Menu | 导航 | row + sheet | composed（组合） | 导航菜单用 row 横向条目，层级用 sheet。 |
| Pagination | 导航 | actions | composed（组合） | 分页器映射为 actions 翻页按钮。 |
| Popover | 浮层 | sheet | composed（组合） | 弹出面板用 sheet 承载。 |
| Progress | 反馈 | progress | native（原生） | 进度条直接对应原生 progress。 |
| Radio Group | 表单 | options | native（原生） | 单选组直接对应原生 options。 |
| Resizable | 布局 | stack | composed（组合） | 可调整布局用 stack 比例分区承载。 |
| Scroll Area | 布局 | stack | composed（组合） | 滚动区域用原生 stack 滚动。 |
| Select | 表单 | select | native（原生） | 下拉选择直接对应原生 select。 |
| Separator | 布局 | divider | native（原生） | 分隔线直接对应原生 divider。 |
| Sheet | 浮层 | sheet | app（应用级） | 侧边弹层由 App 级 sheet 承载。 |
| Sidebar | 导航 | sheet + stack | composed（组合） | 侧栏用 sheet 承载导航 stack。 |
| Skeleton | 反馈 | progress | composed（组合） | 骨架占位用 progress 的加载态近似。 |
| Slider | 表单 | slider | native（原生） | 滑块直接对应原生 slider。 |
| Sonner | 反馈 | toast | composed（组合） | Sonner 通知映射为原生 toast。 |
| Spinner | 反馈 | progress | composed（组合） | 加载旋转器用 progress 的不定态承载。 |
| Switch | 表单 | toggle | native（原生） | 开关直接对应原生 toggle。 |
| Table | 数据展示 | table | native（原生） | 表格直接对应原生 table。 |
| Tabs | 导航 | tabs | native（原生） | 标签页直接对应原生 tabs。 |
| Textarea | 表单 | textField | native（原生） | 多行文本映射为 textField 多行模式。 |
| Toast | 反馈 | toast | composed（组合） | 轻提示映射为原生 toast。 |
| Toggle | 表单 | toggle | native（原生） | 切换按钮直接对应原生 toggle。 |
| Toggle Group | 表单 | segmented | native（原生） | 分段切换直接对应原生 segmented。 |
| Tooltip | 浮层 | callout | composed（组合） | 工具提示用 callout 承载说明文字。 |
| Kbd | 基础 | text | native（原生） | 键帽映射为 text 行内样式。 |
| Native Select | 表单 | select | native（原生） | 原生下拉直接映射为 select。 |
| Direction | 基础 | app | app（应用级） | 方向提供者由 App 语言/RTL 设置承载。 |
| Attachment | 聊天 | image | composed（组合） | 对话附件用 image 视图承载。 |
| Bubble | 聊天 | assistantBubble | app（应用级） | 聊天气泡由 App 级 assistantBubble 样式承载。 |
| Marker | 聊天 | divider | composed（组合） | 对话标记映射为 divider 行。 |
| Message | 聊天 | text | composed（组合） | 消息正文映射为 text 组合。 |
| Message Scroller | 聊天 | stack | app（应用级） | 消息滚动容器由 App 级 stack 列表承载。 |
