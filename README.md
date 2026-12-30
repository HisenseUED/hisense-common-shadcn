# hisense-common-shadcn

本仓库由 pangea-design-ai（`ysredcity/pangea-design-ai`，`a757dda`，v1.1.0）快照导入并更名，完整历史见[原仓库](https://github.com/ysredcity/pangea-design-ai)。`v0.1.0`、`v0.2.0` 标签为更名前的 Tailwind v3 起步工程。

**海信通用原型生成的 React skill** —— 给 AI agent 消费的知识库与模板，让 agent 为尚未建立设计系统的新产品产出可交互原型：传统应用、AI 应用与两者的混合形态，桌面与移动终端，共用一套主题、组件与规则。HiMate 等产品在此之上只保留自己的业务规则。

事实源 = [《智能体产品交互设计指南 V1.4》](docs/智能体产品交互设计指南V1.4.md)（海信集团）。技术栈 = **React 19 + Vite + TypeScript + Tailwind CSS v4 + shadcn/ui（base-nova，Base UI）+ recharts + lucide-react**。Tailwind v4 需要 Chrome 111、Safari 16.4、Firefox 128 及以上浏览器。

> **当前稳定基线：v2.1.0（2026-12-30）**：由 pangea-design-ai 1.1.0 更名并扩展，新增传统应用与移动端模板、应用类型 × 终端选型、组件样式基线与趋势色。旧名 `pangea-design-ai` 保留兼容入口。

## 核心目的与受众

产出物是一个**可运行的 React 应用**：

- **产品经理（PM）**：使用 mock 数据快速产出高保真 demo，用于评审、对齐和演示。
- **开发工程师**：基于真实需求继续接入业务数据和接口。

## 应用类型与模板

| 应用类型 / 形态 | 说明 | 模板 |
|---|---|---|
| **传统应用** | 业务后台、管理系统、数据看板：sidebar-01 外壳 + 仪表板、数据看板、系统运维、文件管理、基础列表、详情、表单、设置、结果页、异常页；窄屏响应式 | `templates/classic-starter/` |
| **AI · 沉浸式 Agent** | 对话流为主工作区，左菜单 + 中对话流 + 右产物面板 | `templates/immersive-starter/` |
| **AI · 助手式 Copilot** | AI 辅助主工作区，资源区 + 主工作区 + 对话辅助区；也作混合形态的宿主 | `templates/copilot-starter/` |
| **AI · 嵌入式 Embedded** | 深度嵌入宿主界面的工具栏、卡片或菜单 | 按场景设计，不固化模板 |
| **移动独立应用** | 默认进入新对话页，402 基准等比缩放、触屏交互、移动 Composer，可选飞书宿主预览（默认关闭） | `templates/mobile-starter/` |

**组合式智能工作台（v1.1.0）**：产品可按页面／任务组合以上基础形态，由宿主衔接任务、会话、上下文与业务对象。当前提供[选型与装配参考](skills/hisense-common-shadcn/references/patterns/composite-workbench.md)、[公共 Section 输入／发送 API](skills/hisense-common-shadcn/references/components/conversation/conversation-section.md)及验收规则，不新增模板或整套任务迁移器。

传统应用新增「常见问题」示例页，支持主题筛选、搜索和折叠问答。文件夹可直接打开为子页面。顶栏说明通过标题右侧的问号按钮显示。列表内新建、编辑项目使用对话框，超高时切换为抽屉，详情页用分割线分组。静态卡片只用边框。整卡可点击时提供标题链接或操作按钮，悬停加 `shadow-md` 且不位移，键盘聚焦显示焦点环。表格数据行和列表项悬停使用 `bg-muted/50`，表头和空状态行保持原背景。移动独立应用无悬停。

## 目录结构

```text
hisense-common-shadcn/
├── packages/ui/                    # 共享运行时唯一源码
├── scripts/sync-agent-ui.mjs             # 向四套模板物化源码
├── skills/hisense-common-shadcn/
│   ├── SKILL.md                           # skill 入口
│   ├── references/                        # 规则、组件、扩展点和 token
│   ├── scripts/                           # 确定性校验脚本
│   └── templates/
│       ├── classic-starter/
│       ├── immersive-starter/
│       ├── copilot-starter/
│       └── mobile-starter/
├── skills/pangea-design-ai/SKILL.md       # 旧名称兼容入口
├── CHANGELOG.md
├── CONTRIBUTING.md
└── PROJECT_CONTEXT.md                    # 跨会话单一事实源
```

## 快速开始

### 作为 skill 使用

把 `skills/hisense-common-shadcn/SKILL.md` 作为入口交给支持 skill 的 agent；agent 应按任务路由按需读取 `references/`，不要无差别加载全部文档。

### 创建独立工程

```bash
# 按选型任选其一：classic-starter / immersive-starter / copilot-starter / mobile-starter
cp -R skills/hisense-common-shadcn/templates/classic-starter my-app
cd my-app
npm install
npm run dev
```

### 维护仓库

```bash
npm install
npm run sync:agent-ui
npm run gate
git diff --check
```

`packages/ui` 是共享运行时事实源；四套模板是可独立复制的物化消费者。

独立组合模式验证可在 [`tests/composite-workbench/`](tests/composite-workbench/README.md) 运行；结果见[验证报告](tests/composite-workbench/REPORT.md)。该目录不参与根 gate 或 skill 发布。

## 相关文档

- [设计依据](docs/智能体产品交互设计指南V1.4.md)
- [贡献与维护规则](CONTRIBUTING.md)
- [变更记录](CHANGELOG.md)
- [全局设计规则](skills/hisense-common-shadcn/references/design.md)
- [设计 token](skills/hisense-common-shadcn/references/theme/design-tokens.md)
