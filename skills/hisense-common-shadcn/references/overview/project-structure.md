---
name: agent-ux-project-structure
description: "消费者视角的独立工程结构与扩展入口，四套模板（classic / immersive / copilot / mobile）与共享层的职责边界，以及仅维护者需要的物化分发管线。"
user-invocable: false
---

# 工程结构与生成层级

固定技术栈是 **Vite 8 + React 19 + TypeScript + Tailwind CSS v4 + shadcn base-nova（Base UI）+ recharts + lucide-react**。四套模板可独立复制和安装，不提供整套模板的运行时切换器。组合产品由宿主协调工作表面，见 [组合参考](../patterns/composite-workbench.md)；当前无第三套模板或整套任务迁移器；输入／发送交接使用 [公共 Section API](../components/conversation/conversation-section.md)，宿主继续拥有任务与业务状态。

## 你在哪里工作（先读这节）

**产出物是一个独立的应用工程，落在用户的工作目录里，不是本仓库的一部分。**

1. 组合模式先在需求中明确宿主、状态归属与交接扩展，从最贴近主要工作表面的一个模板起步，不直接合并两套应用。按已确认的应用类型、终端与界面形态，把对应模板整目录复制到**用户工作目录**：

| 选型 | 模板 |
| --- | --- |
| 传统应用（桌面与窄屏） | `templates/classic-starter/` |
| AI 应用 · 沉浸式 | `templates/immersive-starter/` |
| AI 应用 · 助手式，或混合形态的宿主 | `templates/copilot-starter/` |
| 移动独立应用（AI Agent 模式） | `templates/mobile-starter/` |

2. 在复制出来的工程里 `npm install`，之后所有改动都发生在**那个工程内部**。
3. 校验只跑该工程自己的 `npm run gate`（模板不使用 `workspace:*`，因此在仓库外可独立安装与构建）。

| 禁止 | 原因 |
|---|---|
| 在本 skill 仓库里改代码当成交付 | skill 仓库是规则与模板的事实源，不是用户的产品工程 |
| 让产物依赖 `@hisense-common-shadcn/ui` 或任何 workspace 协议 | 模板已把共享运行时**物化为自己的源码**，复制出去即自包含 |
| 跑仓库根级命令（根 `gate`、`sync:agent-ui`）当作交付校验 | 那些是维护者管线，见本文最后一节 |

### 独立工程内的目录职责

以沉浸式模板为例（Copilot、移动模板同构，差异在壳层；传统模板见下方单独说明）：

| 路径 | 职责 |
|---|---|
| `src/agent-ui/conversation/` | 物化的基础对话域：`ConversationSurface`、兼容性轻量消息/Composer、交互卡与中立 action 契约 |
| `src/components/agent-layout/conversation-section.tsx` | Agent/Copilot 共用的默认完整对话区：rich Flow、rich Composer、滚动/Footer 与草稿 |
| `src/agent-ui/immersive/`（或 `copilot/`） | 物化的形态运行时入口与显式 contracts |
| `src/components/agent-layout/` | 沉浸式壳层与产品装配：侧栏、对话区、右侧 Tab / 图片查看器、本地 panel adapter |
| `src/components/ui/` | 物化的 Base UI 基础件 |
| `src/agent-ui/script-engine/` | 剧本引擎；场景数据由产品层提供 |
| `scripts/agent-ux/` | 物化的零依赖质量脚本（Token 机检、剧本机检） |

**传统模板 `classic-starter`** 没有对话域与剧本引擎：

| 路径 | 职责 |
|---|---|
| `src/components/layout/` | 外壳：`AppShell`（sidebar-01、页面顶栏、内容区）、`AppSidebar`、`PageChrome`、`PageHeader` |
| `src/components/icon-button.tsx` | 纯图标按钮（自带 Tooltip），门禁要求所有纯图标按钮使用它 |
| `src/config/` | 应用名 `app.ts`、菜单分组与兜底标题 `navigation.ts` |
| `src/pages/` | 七类页型与各自的示例数据文件 |
| `src/components/ui/` | 物化的 Base UI 基础件；`chart.tsx` 为本模板自有 |
| `src/theme.css` | 物化的主题 |

**共享对话域绝不 import `PanelView`、`ArtifactPanel` 或 Copilot canvas**；`AgentResponseBlock`、`ConversationTurn`、`AssistantContinuation` 是实现内部边界，不作为产品扩展点。

## 产品扩展

改动前先查 [extension-map.md](extension-map.md)（改哪个文件、不要碰哪个文件）。

- **沉浸式**：场景改 `agent-layout/scenes.ts` 与 `conversation-data.ts`，面板内容改 `panel-data.ts`，产品身份/导航/欢迎页专家与推荐改 `app-config.ts`。同产物重复打开只切换 Tab，切换会话立即清面板。
- **Copilot**：产品页（示例为 `src/pages/ContractReview.tsx`）提供 `workspace`、配置和场景；导航内容项的 `target` 通过 `routeArtifact(target)` 更新中央工作区，对话附件/产品块产物由 Copilot 壳层使用无 Tab 模态 `ArtifactPanel` 或 `ImageViewer` 专注展示，不增加右侧并排 Tab。辅助区状态使用 `sidebar | floating | collapsed`；桌面 sidebar 始终 400px 贴右停靠，floating 为 400×600。Header 固定为新对话、历史、模式菜单、关闭；收起后由产品级固定的 `collapsedMode` 选择顶部导航、浮动按钮或主工作区 Composer 入口；完整正文直接复用 `ConversationSection` 的 rich Flow/Composer。
- **传统应用**：新增页面复制最接近的页型到 `src/pages/`，在 `main.tsx` 以 `lazy` 注册路由，在 `config/navigation.ts` 加菜单；子页面在所属菜单项的 `match` 登记。
- **移动**：默认启动新对话页，工作台首页通过 `renderHome` 插槽提供；产品身份、专家与推荐改 `app-config.ts`；宿主预览用 `hostPreview.enabled` 开启（默认关闭）。
- `AppConfig` 只承载身份、导航与欢迎页专家/推荐；**场景、主题、面板容器与产品块继续以 TypeScript 扩展，不把业务能力吞入 `AppConfig`**。
- 产品块的固定插槽在 assistant 正文/附件之后、续流程之前；renderer 接收 `ProductBlockContext.onAction`，未知类型由产品 renderer 记录开发期警告并安全跳过。沉浸式 local renderer 消费本地 `data`/rich context，Copilot/shared renderer 消费 `payload`/shared context；**同名 renderer API 不可互换**。

## 交付校验（在产出工程内执行）

```bash
npm install
npm run gate
```

沉浸式 gate = lint + 剧本机检 + `tsc -b` + `vite build`；Copilot gate 额外含 Token 机检；传统模板 gate = lint + Token 机检 + 图标按钮机检 + 对比度 + 构建；移动模板 gate = lint + 剧本机检 + Token 机检 + 对比度 + 构建。逐条核销见 [quality-gates.md](quality-gates.md)。

---

## 仅维护者：物化分发管线

> 消费 skill 生成产品界面时**不需要这一节**。它只描述本 skill 仓库如何把共享源码同步进四套模板。

单一源码在 `packages/ui/src/`，`node scripts/sync-agent-ui.mjs` 把 `conversation/`、`script-engine/` 及对应的 `immersive/`、`copilot/` 或 `mobile/` 写入 AI 模板，把 Base UI 组件、hooks、lib 与 canonical `theme.css/typeset.css` 同步给全部四套模板（`mobile/ui/` 中的覆盖文件只作用于移动模板），并物化质量脚本到 `scripts/agent-ux/`；`--check` 检测四个模板漂移。因此**模板内被同步覆盖的文件不应手改**，要改先改 `packages/ui`。

```bash
npm run sync:agent-ui
npm run gate
```

四套 active manifest 均使用 Base UI；旧 Radix 源码仅作为未进入 TypeScript/Vite 入口的历史隔离文件，不能恢复为同步输入。
