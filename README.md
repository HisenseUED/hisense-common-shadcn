# hisense-common-shadcn

本仓库由 pangea-design-ai（`ysredcity/pangea-design-ai`，`a757dda`，v1.1.0）快照导入并更名，完整历史见[原仓库](https://github.com/ysredcity/pangea-design-ai)。`v0.1.0`、`v0.2.0` 标签为更名前的 Tailwind v3 起步工程。

**智能体产品交互设计的 React skill** —— 给 AI agent 消费的知识库，让 agent 产出「交互符合智能体产品设计规范 + 视觉符合 shadcn 主题」的前端代码。

事实源 = [《智能体产品交互设计指南 V1.4》](docs/智能体产品交互设计指南V1.4.md)（海信集团）。技术栈 = **React 19 + Vite + TypeScript + Tailwind CSS v4 + shadcn/ui（Base UI）+ lucide-react**。

> **当前稳定基线：v1.1.0（2026-11-02）**。新增组合式智能工作台支持与公共 Section 的受控输入、发送生命周期，支持宿主恢复跨位置输入；保留 Agent／Copilot 双模板独立交付与原默认行为。

## 核心目的与受众

产出物是一个**可运行的 React 智能体应用**：

- **产品经理（PM）**：使用 mock 数据快速产出高保真 demo，用于评审、对齐和演示。
- **开发工程师**：基于真实需求继续接入业务数据和接口。

## 界面形态与脚手架

| 形态 | 说明 | 支持方式 |
|---|---|---|
| **沉浸式 Agent** | 对话流为主工作区，左菜单 + 中对话流 + 右产物面板 | `templates/immersive-starter/` |
| **助手式 Copilot** | AI 辅助主工作区，资源区 + 主工作区 + 对话辅助区 | `templates/copilot-starter/` |
| **嵌入式 Embedded** | 深度嵌入宿主界面的工具栏、卡片或菜单 | 按场景设计，不固化模板 |

**组合式智能工作台（v1.1.0）**：产品可按页面／任务组合以上基础形态，由宿主衔接任务、会话、上下文与业务对象。当前提供[选型与装配参考](skills/hisense-common-shadcn/references/patterns/composite-workbench.md)、[公共 Section 输入／发送 API](skills/hisense-common-shadcn/references/components/conversation/conversation-section.md)及验收规则，不新增模板或整套任务迁移器。

## 目录结构

```text
hisense-common-shadcn/
├── packages/agent-ui/                    # 共享运行时唯一源码
├── scripts/sync-agent-ui.mjs             # 向两套模板物化源码
├── skills/hisense-common-shadcn/
│   ├── SKILL.md                           # skill 入口
│   ├── references/                        # 规则、组件、扩展点和 token
│   ├── scripts/                           # 确定性校验脚本
│   └── templates/
│       ├── immersive-starter/
│       └── copilot-starter/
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
cp -R skills/hisense-common-shadcn/templates/immersive-starter my-agent-app
# 或
cp -R skills/hisense-common-shadcn/templates/copilot-starter my-agent-app
cd my-agent-app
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

`packages/agent-ui` 是共享运行时事实源；两套模板是可独立复制的物化消费者。

独立组合模式验证可在 [`tests/composite-workbench/`](tests/composite-workbench/README.md) 运行；结果见[验证报告](tests/composite-workbench/REPORT.md)。该目录不参与根 gate 或 skill 发布。

## 相关文档

- [设计依据](docs/智能体产品交互设计指南V1.4.md)
- [贡献与维护规则](CONTRIBUTING.md)
- [变更记录](CHANGELOG.md)
- [全局设计规则](skills/hisense-common-shadcn/references/design.md)
- [设计 token](skills/hisense-common-shadcn/references/theme/design-tokens.md)
