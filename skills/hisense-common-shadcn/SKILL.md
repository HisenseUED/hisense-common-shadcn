---
name: hisense-common-shadcn
description: "⚠ 硬约束（最高优先级）：任何「生成/新建应用界面」的需求，必须先输出「界面架构需求文档」并经用户明确确认，确认后的下一轮才写代码；禁止同一轮里既出需求文档又动工程。本 skill 是海信通用原型生成的 React 前端基础，覆盖传统应用（业务后台、管理系统、数据看板）、AI 应用（沉浸式 Agent、助手式 Copilot、嵌入式）与两者的混合形态，桌面与移动两类终端。事实源为《智能体产品交互设计指南V1.4》（海信集团）+ 沉浸式、传统应用、移动端实测契约；技术栈为 Vite 8 + React 19 + TypeScript + Tailwind CSS v4 + shadcn（base-nova，底层 Base UI）+ recharts + lucide-react。当用户要求做原型、demo、页面、后台、仪表板、列表、表单、详情页、移动端页面，构建智能体产品、AI 助手、Agent、Copilot、对话式界面，或提到组合式智能工作台、对话流、执行过程 L1/L2/L3、确认卡片、产物面板、Composer，或使用 shadcn、Base UI、Tailwind、recharts、lucide-react 编写前端代码时使用；已调用旧名 pangea-design-ai 时同样使用本 skill。覆盖需求规格化、应用类型与终端选型、界面形态选型、组件体系、视觉 token、响应式与无障碍、质量门禁。"
---

# hisense-common-shadcn Skill

海信通用原型的 React 实现说明：传统应用、AI 应用与混合形态，桌面与移动终端，共用一套主题、组件与规则。

> **当前稳定基线：v2.2.0（2026-12-31）**。由 pangea-design-ai 1.1.0 更名并扩展：新增应用类型 × 终端选型、传统应用模板 `classic-starter`、移动端模板 `mobile-starter`、组件样式基线与趋势色。升级说明见仓库 `CHANGELOG.md`（不随分发包提供）。

**设计规则事实源**：[references/design.md](references/design.md)，由《智能体产品交互设计指南 V1.4》（海信集团，提供骨架与三形态覆盖；人读原文留在仓库 `docs/`，不随分发包提供）与沉浸式、传统应用、移动端三份实测契约（提供已验证的具体数值与判定规则）合并而成。正文用〔指南〕/〔沉浸式契约〕/〔通用契约〕/〔传统契约〕/〔移动契约〕标注来源，**冲突时以 design.md 为准**——design.md 本身是自洽的，不需要回查原文。

> **四套模板**：`classic-starter`（传统应用，桌面与窄屏）、`immersive-starter`（沉浸式 Agent）、`copilot-starter`（助手式 Copilot，也作混合形态的宿主）、`mobile-starter`（移动独立应用，Agent 模式）。混合形态按[组合式智能工作台](references/patterns/composite-workbench.md)装配，不另设模板。

## � 按任务读取，不要无差别加载

`references/` 有 50+ 个文档、3500+ 行。**不要通读**——按当前任务取最小必读集，其余按需查。

| 任务 | 必读（最小集） | 按需补读 |
|---|---|---|
| **新建/生成一个应用界面**（任何类型） | 本文件的三道门 + [requirement-intake.md](references/overview/requirement-intake.md)（阶段一）→ 确认后读 [project-structure.md](references/overview/project-structure.md#你在哪里工作先读这节) | 交付前过 [quality-gates.md](references/overview/quality-gates.md) |
| 同一产品组合完整对话、业务页面与专业子应用 | [design.md 2.1.1](references/design.md#211-产品组合模式) + [composite-workbench.md](references/patterns/composite-workbench.md)；需求阶段仍先过三道门 | [requirement-intake.md](references/overview/requirement-intake.md)、[quality-gates.md 的组合验收](references/overview/quality-gates.md#gc--组合式智能工作台条件验收) |
| 传统应用：仪表板、列表、详情、表单、设置、结果页、异常页 | [classic-shell.md](references/patterns/classic-shell.md) | [design.md 6.5、6.6](references/design.md#65-组件样式基线)、[GT 验收](references/overview/quality-gates.md#gt--传统应用条件验收) |
| 移动独立应用 | [mobile-shell.md](references/patterns/mobile-shell.md) | [GM 验收](references/overview/quality-gates.md#gm--移动端条件验收) |
| 改配置：产品名/头像/侧栏/首屏推荐 | 模板的 `app-config.ts`（传统应用为 `src/config/`）注释 | — |
| 写/改对话场景剧本 | [conversation-contracts.md](references/components/conversation/conversation-contracts.md)（含**审批轮写作规范**） | 相关层的 `components/` 文档 |
| 加高风险审批 | 上一行 + [confirm-card.md](references/components/conversation/confirm-card.md) | [design.md 3.4](references/design.md#34-操作确认)、[4.1](references/design.md#41-五种状态语言) |
| 改执行过程层级（L1/L2/L3） | [components/process/](references/components/process/) | [design.md 3.2](references/design.md#32-执行过程透明) |
| 加右侧面板/产物容器 | [components/artifact/](references/components/artifact/) | [design.md 3.5](references/design.md#35-结果呈现与产物容器) |
| 加"配置覆盖不了"的新能力 | [extension-map.md](references/overview/extension-map.md) + [design.md 第七章](references/design.md#七扩展新能力的决策流程) | — |
| 改颜色/字号/间距/圆角 | [design-tokens.md](references/theme/design-tokens.md) | [design.md 第六章](references/design.md#六视觉基础) |
| 改响应式或动效 | [design.md 2.2](references/design.md#22-响应式与空间分配)、[4.3](references/design.md#43-动效原则) | 对应形态的 `patterns/` 文档 |

下面「全局设计规则」表已给出**一句话结论**——结论够用时就不要展开 design.md 对应章节。

## �🚦 最高优先级：两阶段强制门（先确认需求文档，再写代码）

**任何「生成/新建应用界面」的需求（传统、AI、混合均适用），必须分两个回合完成，禁止在同一轮里既出需求文档又出工程代码。**

| 阶段 | 你要做的 | 你**禁止**做的 |
|---|---|---|
| **阶段一（本轮）** | 有限轮澄清（最多 1–2 轮，一次性打包问）→ 判断应用类型、终端与界面形态 → **逐项判断能否用配置覆盖**（见下方第二道门）→ 输出**界面架构需求文档** → **明确请用户确认或修改** → **结束本轮回复，停下等待** | ❌ 创建/修改任何工程文件（含脚手架初始化、复制模板、`npm install`、起 dev server、写组件/页面）<br>❌ 在同一条回复里继续进入生成<br>❌ 自问自答"已确认，我继续" |
| **阶段二（用户确认后的下一轮）** | 按已确认文档起脚手架 → 生成 → 类型检查 → 质量门禁 → 交付（**自动启动预览**） | ❌ 偏离已确认文档（要改先说明） |

**判定「已确认」的唯一标准**：用户在**看到需求文档之后**给出明确肯定答复。用户最初那句需求、用户回答澄清问题、你自己推断"应该没问题"都**不算**确认。

**唯一可跳过本门的情形**（从严解释）：① 已确认文档下的增量；② 纯样式/文案/单点微调；③ 用户**显式**要求「不用出文档，直接做」。

**阶段一的需求文档只在对话回复里给出**——不要写成工程文件、不要落进产出目录、不要渲染成页面。它是待确认的文本，不是交付物。

完整流程见 [需求规格化](references/overview/requirement-intake.md)。

## 🚦 第二道门：每项能力先判断「能否用配置覆盖」

脚手架起点已经是一个功能完整的成品，改产品名/头像/侧栏菜单/首屏推荐/对话剧本都只需改配置。这带来一个真实风险：**你会倾向于只做配置能覆盖的事，把用户要求的独特能力静默忽略，最后交付一个"换了名字的模板"。**

因此需求文档里**每一项能力**都必须显式判定：

| 判定 | 处理 |
|---|---|
| **能**用配置 + 场景数据覆盖 | 填配置，在文档里说明填了什么 |
| **不能**覆盖 | **必须走扩展点**，在文档里写明要扩展哪个注册表 / 新增哪个组件 / 改哪个文件 |

> ⛔ **禁止**把不能覆盖的需求悄悄降级成"用现有配置近似一下"。这是 [质量门禁反面清单](references/overview/quality-gates.md#反面清单自查) 的最后一条。

判定为"不能覆盖"后，依次走：
1. [design.md 第七章的六问决策流程](references/design.md#七扩展新能力的决策流程) —— 决定它属于哪一层、有无产物、是否消息语义、要不要新层级、状态与图标是否已有归属。
2. [extension-map.md](references/overview/extension-map.md) —— 查"改哪个文件、不要碰哪个文件"。

## 🚦 第三道门：交付物只能是可运行的应用

**阶段二的唯一合法产物是一个能跑起来的应用界面**——传统应用（业务后台、管理系统、数据看板）、AI 应用（沉浸式工作台、助手式 Copilot）、按已确认需求组合两者的混合形态，或移动独立应用，落在用户工作目录的独立工程里（见 [project-structure.md](references/overview/project-structure.md#你在哪里工作先读这节)）。

以下形态**全部是错的**，即使它们看起来信息更完整、更"像交付"：

| ❌ 错误形态 | 为什么错 |
|---|---|
| 设计规范导览站、组件图谱/组件画廊页 | 那是设计系统文档，不是用户的产品；本 skill 的 references 已承担该职责 |
| 落地页 / 营销页 / 功能介绍页 | 原型要验证的是产品的使用流程，不是宣传 |
| 编辑本模板剧本或配置的 JSON 编辑器 | 配置是开发者改代码的入口，不是终端用户界面（业务系统自己的配置页属于传统应用页型，不在此列） |
| 把需求文档渲染成 HTML/页面充当产物 | 文档不是应用 |
| 只有静态占位、走不通核心流程的"演示页" | 违反交付物一等公民；传统应用的筛选、提交等交互也必须真实生效 |

**自检**：AI 应用的产物首屏必须能让用户**发起一次委托**（沉浸式：欢迎语 + 可点击推荐 + 输入区；助手式：主工作区 + 辅助对话区；移动端：新对话页 + Composer），并能走通至少一轮「委托 → 执行过程 → 结论 → 可点击交付物」。传统应用必须能走通需求中每个页型的核心操作（如筛选与翻页、表单校验与提交、详情与返回），并覆盖空、加载、错误状态。做不到就是形态错了，回 [界面形态决策树](#界面形态决策树先选型再动手) 重选，而不是继续往错形态里补内容。

> ⚠️ 本 skill 仓库自身包含规则文档、模板与内部工程。**它们是事实源与素材，不是产物范本。**不要因为在仓库上下文里看到文档站式的结构就模仿它，也不要在本仓库里改代码充当交付。

## 定位与适用范围

本 skill 面向海信新产品的**可交互原型与前端实现**：传统应用、AI 应用（Agent / Copilot / 对话式应用）与混合形态，桌面与移动终端。设计判断以五条核心原则为准：**准确、克制、轻量、可信、普适**（见 [design.md 0.1](references/design.md#01-五条核心原则)）。

技术栈固定为 **Vite 8 + React 19 + TypeScript + Tailwind CSS v4 + shadcn（base-nova，底层 Base UI）+ recharts + lucide-react**（浏览器要求 Chrome 111、Safari 16.4、Firefox 128 及以上）：

- **组件基础层**用 shadcn v4，底层是 **Base UI**（`@base-ui/react`），**不是 Radix**——两者 API 不兼容，参考任何 shadcn 代码片段前先确认底层。可用基础件清单与本项目约定见 [base-inventory.md](references/components/base-inventory.md)。
- **视觉 token** 由工程 `src/index.css` 的 `@theme`/`:root`/`.dark` CSS 变量决定，事实源见 [design-tokens.md](references/theme/design-tokens.md)。
- **图标**统一 `lucide-react`，不混用其它图标库。
- **图表**统一 recharts，经官方 `chart` 组件接入（见 [design.md 6.6](references/design.md#66-图表)），只在用到图表的页面按需加载。
- **组件样式**优先沿用官方默认，见 [design.md 6.5](references/design.md#65-组件样式基线)。
- 其它固定依赖：Geist Variable 字体、Sonner（Toast）、react-markdown + remark-gfm、react-day-picker + date-fns；传统应用另有 react-router-dom（hash 路由）、react-hook-form + zod（版本需锁定）。

## 核心目的与受众

产出物是一个**可运行的 React 工程**，同时服务两类使用者（差别只在数据来源）：

- **产品经理 / 设计师**：快速产出**高保真 demo 原型**（mock 数据或剧本），用于评审、对齐、演示。
- **开发工程师**：基于 **PRD 直接产出符合交互规范的界面**（对接既有后端接口）。

### 纯前端铁律

产出范围仅限前端（页面/组件/前端状态/mock 或调用既有接口）。**不产出、不涉及任何后端代码或服务**，不引入请求库、状态管理库，不做鉴权与持久化。

## 界面形态决策树（先选型，再动手）

**需求确认前先完成三步选型**，依据见 [design.md 2.0](references/design.md#20-应用类型与终端) 与 [2.1](references/design.md#21-界面形态选型)：

```
① 应用类型：用户主要靠什么完成任务？
├─ 页面、表单、表格、图表等 GUI，没有对话式 AI（或 AI 只是页面里的局部功能）
│     → 传统应用  模板 templates/classic-starter/（侧边栏外壳 + 七类页型，窄屏响应式）
├─ 委托与对话为主
│     → AI 应用，进入 ③
└─ 同一任务需要业务 GUI 与完整对话协作
      → 混合形态：以 Copilot（或沉浸式）为宿主，业务页面复用传统页型，按组合式智能工作台装配

② 终端：桌面网页（含窄屏适配）还是移动独立应用？
├─ 桌面 → 按 ① / ③ 选择的模板
└─ 移动独立应用 → AI 应用用 templates/mobile-starter/；传统应用直接用 classic-starter 的响应式布局

③ AI 界面形态（AI 应用与混合形态）：AI 是主角还是配角？
├─ 用自然语言表达目标、等待结果 → 沉浸式 Agent  templates/immersive-starter/
├─ 围绕画布、表格、业务对象持续操作，AI 辅助 → 助手式 Copilot  templates/copilot-starter/
└─ 在现有流程里轻量即时调用（翻译、润色）→ 嵌入式 Embedded，不提供模板，按 design.md 2.4 现场设计
```

**一句话选型**：没有对话就是传统应用；对话是主角选沉浸式，是配角选 Copilot；GUI 与对话要承接同一任务时才是混合形态。

> 四套模板保持**独立起始工程**，共用 `packages/ui` 同步来的主题、Base UI 组件与对话域，不提供整套模板的运行时切换器。组合式产品由宿主协调工作表面与状态，复用 rich `ConversationSection`，不复制多套完整应用。组合需求确认前读 [组合模式参考](references/patterns/composite-workbench.md)。

> ⚑ **动手前先过 G0**，生成或修改后按 [质量门禁 G1–G9 + 条件验收 GC / GT / GM + 反面清单](references/overview/quality-gates.md) 逐项自检再交付。

## 关键约定

- React 19 + TypeScript，函数组件 + Hooks，不用 class 组件。
- **不引入状态管理库**，状态只用 React 内置能力，归属应用壳层或最近的合适组件。
- 组件优先用已有基础件（`src/components/ui/`），需要新的从官方 base-nova registry 获取（`npx shadcn add <component>`），**不自建平行的按钮/输入框等基础控件**，不直接修改 `components/ui/` 源码。
- **表单选型**：优先使用 shadcn 现有控件。日期和日期范围用 [Date Picker](https://ui.shadcn.com/docs/components/base/date-picker)（`Popover` + `Calendar`），传统模板直接复用 `components/layout/DatePicker.tsx`。仅有明确的平台或业务要求时才使用原生日期选择器。
- **操作列**：按每行直接可见的按钮数判断。只有一个固定按钮或仅有「…」时隐藏表头文字，保留读屏名称。两个及以上按钮显示「操作」，「…」算一个，菜单项不计入。
- **列表按钮**：行内和卡片操作用简短动作词，如「编辑」「删除」「更多操作」。同一动作的按钮名称、Tooltip 和 `aria-label` 一致。对象名称由行或卡片提供，必要时通过 `aria-describedby` 关联。
- **纯图标按钮**：桌面端用 `IconButton`（传 `label`，自带 Tooltip），移动独立应用只要求 `aria-label`；见 [design.md 5.3](references/design.md#53-无障碍与包容性)。
- **传统应用框架分割线**：主内容区左边框和顶栏下边框使用 `input` 色（亮色黑 10%，暗色白 8%），其余分割线沿用 `border`。
- **传统应用卡片**默认只显示边框，只有整卡可点击时才在悬停时加 `shadow-md`、聚焦时显示焦点环，位置保持不变，浮层保留阴影；按钮状态和尺寸沿用官方默认；圆角默认用官方值；可选的全圆角模式在 `<html data-radius="full">` 开启，自定义单行元素写 `radius-full:rounded-full`（见 design.md 6.5）。
- 图标统一 `import { XxxIcon } from 'lucide-react'`，不用裸 SVG（除非 lucide 无对应图标，需先向用户确认）。
- 颜色**只用语义 Token**（`background`/`foreground`/`muted`/`accent`/`primary`/`primary-bg`/`selected`/`sidebar-*`/`success`/`warning`/`info`/`destructive`/`positive`/`negative`/`chart-*`），**不写裸 hex/rgb**，不用 Tailwind 调色板类，不绕过主题文件。趋势色红（`positive`）= 向好、蓝（`negative`）= 向差。
- 样式用 Tailwind utility class + `cn()` 合并条件类名；避免 CSS Module / styled-components。
- **数据与呈现分离**：新增对话场景只改剧本数据，新增面板内容只改面板数据，传统页面的示例数据放页面目录的数据文件，**不在 JSX 内嵌示例数据**；示例数据用确定值并如实标注为模拟数据（[design.md 5.4](references/design.md#54-演示边界)）。
- **按职责改文件**，不要把视图逻辑回填进页面壳层。改动前查 [extension-map.md](references/overview/extension-map.md)。
- **上下文与能力图标统一走注册表**，文件类型与专家头像只扩展资源视觉映射文件，**不在组件 JSX 里即兴硬编码图标映射**。
- **不为假设的未来提前抽象**：交互形态未确定时用占位，不硬造业务流程。

### 全局设计规则（正文见 design.md）

跨界面形态/跨场景生效的规则**统一收在 [references/design.md](references/design.md)**，本文件只留结论：

| 规则 | 一句话结论 |
|---|---|
| [核心原则](references/design.md#01-五条核心原则) | 准确、克制、轻量、可信、普适——冲突时回来对照 |
| [四层信息模型](references/design.md#02-产品心智模型与四层信息分层) | 核心是「委托→执行→交付」的可信闭环；任何新能力先归位到委托/对话/过程/产物某一层 |
| [能力识别](references/design.md#11-能力识别) | 功能导向命名、虚拟形象头像，不得让用户误以为在和真人对话 |
| [首屏引导](references/design.md#12-首屏引导) | 欢迎语+核心能力+3–5 个可点击推荐操作，禁止"有什么可以帮你"式模糊引导 |
| [身份开场](references/design.md#13-智能体身份开场) | 每轮智能体侧以头像+名称开场；专家属智能体侧，不进用户消息 |
| [应用类型与终端](references/design.md#20-应用类型与终端) | 先定传统 / AI / 混合与桌面 / 移动，再定 AI 形态；传统应用移动端用 classic 响应式 |
| [界面形态选型](references/design.md#21-界面形态选型) | AI 是主角还是配角决定沉浸式/助手式/嵌入式，配角别抢主工作区 |
| [产品组合模式](references/design.md#211-产品组合模式) | 产品可组合多种工作表面；宿主统一任务与状态，移动对话位置不创建新任务，不并列挂载同一会话的两个可输入区 |
| [响应式](references/design.md#22-响应式与空间分配) | 沉浸式 980/740/659 + 对话区 clamp(420,50%,800)/面板 min320；**降级先收左菜单，再降级右面板** |
| [意图输入](references/design.md#31-意图输入) | 提示词/上下文/能力三要素；上下文按能否内联三分；同一对象图标必须一致 |
| [执行过程](references/design.md#32-执行过程透明) | 结论优先、过程默认收起；L1/L2/L3 反映真实复杂度**绝不硬造 L2**；有产物才可点击；深度思考只三种场合 |
| [追问澄清](references/design.md#33-追问澄清) | ≤2 项自然语言，>2 项表单卡片（字段≤10/按钮≤3/主按钮≤1）；提交后转只读；任何追问可跳过 |
| [操作确认](references/design.md#34-操作确认) | 高风险必须走确认卡片强确认，含对象/动作/影响范围/后果/操作人，结果回写对话流 |
| [结果与产物](references/design.md#35-结果呈现与产物容器) | 交付物是一等公民，结论文字不算交付；过程入口与交付指向同一产物；并排用 Tab、专注用蒙层 |
| [消息操作](references/design.md#36-消息操作) | 悬停操作栏常驻占位+透明度切换（不条件渲染）；复制原地变对勾不弹 Toast |
| [后续引导](references/design.md#37-后续引导) | 2–4 个基于上下文的推荐追问，四类场景禁用 |
| [间距契约](references/design.md#38-一轮对话的结构与间距契约) | 消息块间 20px、身份到执行 8px、执行到正文 20px、用户消息内部 8px |
| [状态语言](references/design.md#41-五种状态语言) | 执行中/等待回复/等待批准/完成未读/已提交，五种唯一表达不互借；"需要你的回复"只在最后一轮，"需要你的批准"用 destructive 语义 |
| [动效](references/design.md#43-动效原则) | 只解释空间与状态；收起态不可聚焦；切换对话立即清理；同一效果只一个实现 |
| [风险分级](references/design.md#51-风险分级与人工接管) | 低（只读直接执行）/中（轻量确认）/高（强确认+完整审计），写操作不得静默执行 |
| [异常处理](references/design.md#52-异常处理) | 说清"发生了什么/影响了什么/下一步怎么做"，不得暗示未完成的任务已成功 |
| [无障碍](references/design.md#53-无障碍与包容性) | WCAG AA；纯图标按钮桌面用 IconButton（含 Tooltip）、移动只要 aria-label；移动独立应用触控≥44px；流式用 aria-live；**现有实现覆盖偏薄需主动补齐** |
| [视觉基础](references/design.md#六视觉基础) | 正文 15px/1.6、辅助 14px/20px、次要 12px、传统应用顶栏标题 16px/600、顶栏说明用问号 Tooltip、正文说明直接显示在标题下方、传统应用内容区不限最大宽度；Badge 32px、卡片 600px、侧栏 240px 等已成契约 |
| [组件样式基线](references/design.md#65-组件样式基线) | 沿用官方默认；控件胶囊形走主题；传统应用卡片默认无阴影，仅整卡可点击时悬停加 `shadow-md`、浮层有阴影；勾选框只去阴影 |
| [图表](references/design.md#66-图表) | recharts + 官方 chart 组件；单系列 primary；控件必须真实生效；role="img" 加概述 |
| [演示边界](references/design.md#54-演示边界) | 纯前端模拟，示例数据与操作如实标注，未接入入口不伪造流程 |

## Skill 索引

### 设计规则（先读）

| 主题 | 文件 | 适用场景 |
|---|---|---|
| **全局设计规则** | [design.md](references/design.md) | **唯一事实源**：七章（核心原则与心智模型 / 能力识别与引导 / 界面形态与空间 / 场景链路 / 状态与反馈 / 全局规则 / 视觉基础 / 扩展决策流程） |

### 主题与配置

| 主题 | 文件 | 适用场景 |
|---|---|---|
| 设计 Token | [design-tokens.md](references/theme/design-tokens.md) | 主题变量取值表（**当前仅语义色层完整，字体/间距/圆角待补充**） |
| 需求规格化（生成前第一步） | [requirement-intake.md](references/overview/requirement-intake.md) | 把任意颗粒度输入转成含形态选型与配置/扩展判定的需求文档 |
| 工程结构与生成层级 | [project-structure.md](references/overview/project-structure.md) | **产物落在哪、独立工程内部结构与扩展入口**、交付校验命令 |
| **扩展点地图** | [extension-map.md](references/overview/extension-map.md) | **要加新东西时先查这里**：改哪个文件、不要碰哪个文件 |
| 质量门禁 | [quality-gates.md](references/overview/quality-gates.md) | G0（需求确认+配置判定）+ **G0.5（产物形态正确）** + G1–G9 + 反面清单自查 |
| 元数据 Schema | [metadata-schema.md](references/overview/metadata-schema.md) | 组件元数据 frontmatter 规范（含 `layer`/`exported`/`designRules`）+ `catalog.json` 约定 |

### 组件体系

| 主题 | 文件 | 适用场景 |
|---|---|---|
| **组件索引** | [components/README.md](references/components/README.md) | 按四层信息模型 + 壳层 + 注册表六组管理；**含公共导出 vs 内部实现的划线** |
| 底层基础件清单 | [components/base-inventory.md](references/components/base-inventory.md) | shadcn base-nova / Base UI 基础件 + 本项目约定与已踩坑 |
| 委托层 | [components/delegation/](references/components/delegation/) | 意图输入区、新对话页与推荐区 |
| 对话层 | [components/conversation/](references/components/conversation/) | 对话流、用户消息、身份、澄清表单、消息操作、内联标签 |
| 过程层 | [components/process/](references/components/process/) | L1 状态摘要、L2 规划任务、L3 执行步骤、动作 Badge、深度思考面板 |
| 产物层 | [components/artifact/](references/components/artifact/) | 面板框架、产物契约、容器注册表、三类容器、图片查看器 |
| 壳层与导航 | [components/shell/](references/components/shell/) | 应用总壳、工作区分栏、对话页壳、侧栏 |
| 注册表与视觉映射 | [components/registry/](references/components/registry/) | 图标注册表、资源视觉映射、通用图标按钮 |

### 界面形态骨架

| 主题 | 文件 | 适用场景 |
|---|---|---|
| 沉浸式 Agent | [immersive-shell.md](references/patterns/immersive-shell.md) | 左菜单（可选）+ 中对话流 + 右产物面板 |
| 助手式 Copilot | [copilot-shell.md](references/patterns/copilot-shell.md) | 左资源区 + 中主工作区 + 右对话辅助区（或浮窗/抽屉） |
| 组合式智能工作台 | [composite-workbench.md](references/patterns/composite-workbench.md) | 混合形态：业务 GUI 与完整对话承接同一任务 |
| 传统应用 | [classic-shell.md](references/patterns/classic-shell.md) | sidebar-01 外壳 + 仪表板、基础列表（新建与编辑用对话框，超高时改用抽屉）、文件列表、系统列表、常见问题（主题筛选与折叠问答）、基础详情（分割线分区、顶栏标题前返回、右侧操作）、表单、设置、结果页、异常页（登录用企业 SSO，不提供模板） |
| 移动独立应用 | [mobile-shell.md](references/patterns/mobile-shell.md) | 402 基准缩放、触屏交互、逐层返回、移动 Composer、可选飞书宿主预览 |

### 机读索引

`references/_generated/catalog.json`（由 `scripts/build-catalog.mjs` 从各文档 frontmatter 生成，按 `kind` 与 `layer` 归组）。**改元数据后需重跑生成器。**

## PM Demo 模式：自动化预览

**核心要求**：用户不应关注工程编译、启动等事情，**每次改动都自动执行启动**，不需要用户额外说"运行一下"。

| 阶段 | Agent 必须做的事 | PM 需要做的事 |
|---|---|---|
| **首次生成**（仅在需求文档**已确认**后执行） | 1. 从选定的模板初始化工程<br>2. `npm install`<br>3. 生成后先跑类型检查确认无错<br>4. **自动启动 `npm run dev`（后台）**<br>5. 告知预览地址 | 打开浏览器访问地址 |
| **每轮修改** | 1. 修改代码<br>2. 跑类型检查<br>3. **确认 dev server 仍在运行**，若已停止**自动重启**<br>4. 告知"已更新，刷新浏览器即可" | 刷新浏览器看效果 |
| **页面空白/编译报错** | 定位、自动修复，不把报错抛给用户 | 无需任何操作 |
| **会话结束** | 告知工程位置；`npm run build` 确认可构建 | 保存工程目录即可 |

> 与 pangea-design-skill 的刻意差异：那边因平台安全扫描把"会话开始自动装依赖/起服务"判定为风险而移除；本 skill 按用户明确要求**保留自动启动**。若未来涉及上传第三方平台分发，需重新评估该权衡。

## 当前版本与后续补充

**v2.0.0** 在 pangea-design-ai 1.1.0 的 AI 模板基础上，新增传统应用与移动端模板，统一主题、组件与规则，作为 HiMate 等产品的共同基础；产品仓库只保留自己的业务规则。

后续单独处理的事项：
- **视觉 token 全量**：间距、阴影与组件级 token，等待设计稿作为事实源。
- **需求规格化映射**：补充从确认需求到剧本数据的映射规则。
- **嵌入式参考实现**：继续按场景生成，不固化模板。

版本升级、变更记录与发布前验证见仓库的 `CONTRIBUTING.md` 与 `CHANGELOG.md`（维护者文档，不随分发包提供）。
