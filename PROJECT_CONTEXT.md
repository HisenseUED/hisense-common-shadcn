# 项目上下文台账（PROJECT_CONTEXT）

> 本文件是跨会话、跨软件、跨电脑的单一事实源。只记录对后续工作仍有用的当前事实、关键决策、文件地图和待办。最后更新：**2026-12-31**。

## 1. 项目定位

- 仓库地址：https://github.com/HisenseUED/hisense-common-shadcn

`hisense-common-shadcn` 是海信通用原型生成的 React skill（2.0.0 起由 pangea-design-ai 更名并扩展）。它让 AI agent 基于《智能体产品交互设计指南 V1.4》和项目内设计契约，生成**可运行的应用**：传统应用、AI 应用与混合形态，桌面与移动两类终端；不生成规范站、组件图谱、落地页、配置编辑器或需求文档页。HiMate 等产品在本 skill 之上只保留业务规则。

- 技术栈：React 19、Vite 8、TypeScript、Tailwind CSS v4、shadcn v4（Base UI）、lucide-react。
- 使用者：PM 用 mock 数据制作高保真 demo；开发者在同一底座上继续接入真实业务。
- 形态：沉浸式 Agent 和助手式 Copilot 各有独立模板；嵌入式按场景设计，不固化模板。2.0.0 新增传统应用 `classic-starter` 与移动端 `mobile-starter`（规则见 `patterns/classic-shell.md`、`patterns/mobile-shell.md`）。
- 设计规则事实源：`skills/hisense-common-shadcn/references/design.md`。
- 当前稳定版本：**v2.2.0（2026-12-31）**。
- 组合支持：组合式智能工作台是产品组织模式，页面／任务仍选择三种基础形态；已完成设计契约与公共 Section 的 input／onSend／sending；保留 legacy 默认行为。分析与采购两类前端样例直接消费公共组件，不新增第三套模板或整套任务迁移器；既有构建体积告警仍存在。

## 2. 当前状态

### Skill 与模板

- `skills/hisense-common-shadcn/SKILL.md` 已包含三道行为门：先在对话中确认界面架构需求、逐项判断配置能否覆盖、最终交付必须是可运行的智能体应用。
- `references/` 已覆盖设计规则、质量门禁、需求规格化、组件六层目录、扩展点地图、设计 token 和两种界面形态。
- `templates/immersive-starter/` 与 `templates/copilot-starter/` 均为可独立复制运行的 Vite 工程。
- `packages/ui/` 是共享对话域和双形态运行时的唯一源码；`scripts/sync-agent-ui.mjs` 单向物化 TypeScript 与 canonical theme/typeset 到两套模板，模板不依赖 monorepo 才能运行。
- Copilot 已从单一画布助手扩展为完整产品壳层：配置化主页、左侧全局入口与内容/对话双维度导航、中央 `CopilotWorkspaceHeader`、历史/新建/集中式对话均已落地。
- Copilot 对话辅助区使用 `sidebar | floating | collapsed` 三态；`collapsedMode` 在产品级互斥选择 `top-navigation | floating-button | composer`，移动端打开后全屏。
- 右侧对话 Header 固定为新对话、历史、模式切换、关闭；分享、置顶、导出归属中央工作区 Header，旧 `onShare`/`onOpenSettings` 仅保留类型兼容。
- Copilot 产物按来源分流：导航内容项通过宿主 `routeArtifact(target)` 更新中央工作区；对话文件/网页/搜索结果进入无 Tab 专注模态，图片进入 `ImageViewer`，不增加右侧并排 Tab。
- Agent 与 Copilot 共同消费 `ConversationSection` 的 rich Flow、rich Composer、Markdown、执行过程、卡片、滚动/Footer 和草稿；Composer 的连接器、专家选项与视觉映射可按产品配置。
- 共享包 2.0.0 起更名为 `@hisense-common-shadcn/ui`（目录 `packages/ui/`）；模板内部目录 `src/agent-ui/`、`scripts/agent-ux/` 保持不变，避免下游 import 大面积改动。

### 关键能力

- TS/JSON 双数据源剧本契约已建立；沉浸式默认使用有类型检查的 TS 场景。
- 沉浸式新对话会先按 trigger 匹配已有场景，keyword 使用最长命中优先，regex 只在 keyword 未命中时兜底；命中后保留用户真实输入和附件。
- 审批状态由场景末轮 `awaitingApproval` 派生，不在会话 meta 重复手写；审批结果支持 `productBlock`。
- `check-scripts.mjs` 校验审批末轮、确认卡、approved/rejected 双分支、孤立 outcomes 和 trigger 冲突。
- 根级门禁包含 package 类型检查、模板漂移、组件文档和四套模板 gate。
- v1.1.0 根级 `npm run gate`、`git diff --check` 与 ZIP 解压到仓库外后的双模板独立 `npm ci && npm run gate` 均已通过；同步漂移为 0，组件文档 41 份通过，25 项组合浏览器测试通过，无新增 lint warning。双模板仍有初始 chunk >500 kB 告警，未提高阈值；依赖审计提示未通过强制升级处理。

### Website

- 原 `website/` 文档站、模板演示、组件图谱和 JSON 剧本编辑器已于 **2026-09-06 退役**。
- 目录仅保留 `website/README.md` 作为路径占位；不再属于 npm workspace、根级 gate、版本同步范围或 skill 发布物。
- 历史方案和实施计划保留在 `docs/proposals/`、`docs/plans/`，只用于追溯，不代表当前工程状态。
- 后续如重启网站开发，先重新确认目标、信息架构和与 `packages/ui` 的消费边界，不直接恢复旧实现。

### 发布物

- 当前归档：`releases/hisense-common-shadcn-v2.2.0.zip`，包含技能说明、设计规范与四套模板。
- 历史版本保留在本地 `releases/` 目录，旧仓库归档按原版本管理。
- ZIP 排除 `node_modules`、`dist`、`.DS_Store` 和模板 `.workbuddy`；发布前校验归档根目录、版本号、关键组件、CRC 与四套模板独立安装。
- 不自动执行 `git commit` 或 `git push`。

## 3. 不可破坏的关键决策

1. **生成能力优先**：skill 生成应用是主用途；任何辅助工具不得让 agent 的表达能力退化。
2. **两套模板独立，产品可组合**：沉浸式与 Copilot 的空间优先级和响应式方向不同，不提供整套模板切换器；组合式产品由宿主协调多个工作表面，统一任务、会话与业务状态，复用 rich Section。共享 conversation 仍不拥有宿主路由或容器状态。
3. **共享源码、独立交付**：先改 `packages/ui`，再同步到模板；不得直接手改物化文件。模板复制到仓库外仍须可安装、构建和运行。
4. **数据与呈现分层**：共享 conversation 域保持中立，不依赖沉浸式 Panel/Tab 或 Copilot Canvas。
5. **产物路由按形态与来源分流**：共享域只描述中立 `ArtifactTarget`；沉浸式进入并排 Panel 或图片查看器；Copilot 导航内容更新中央工作区，对话产物进入无 Tab 专注模态或图片查看器。
6. **共享完整对话 Section**：Agent 与 Copilot 默认直接复用同一个 `ConversationSection`（rich Flow、rich Composer、滚动/Footer、草稿）；Header、并排 Panel、宿主 Canvas 与专注模态 adapter 留在形态壳层。组合宿主使用公共 input／onSend／sending 接口管理跨卸载输入及发送生命周期；任务、业务状态、路由与容器仍在宿主。确有新缺口才说明扩展原因，不为各表面维护平行实现。
7. **Copilot 壳层契约**：助手区只使用 `sidebar | floating | collapsed`，收起入口由 `collapsedMode` 在顶部导航、浮动按钮、Composer 中互斥选择；主页、导航和中央 Header 优先通过 `CopilotConfig` 配置。旧四值 `assistantMode` 仅兼容，不作为新实现入口。
8. **审批单一事实源**：`approvalStatus` 从场景末轮派生；审批续流程由 `awaitingApproval` 判定。
9. **trigger 不依赖声明顺序**：keyword 最长命中优先；跨场景重复或互为子串由机检拦截，不使用领域黑名单。
10. **文档按任务与受众分层**：agent 只读当前任务需要的最小文档集合，避免生成过程被 50+ 份参考文档拖长；README 与 CHANGELOG 只记录核心 skill/runtime 能力，不记录内部 showcase 的建设或退役过程。
11. **值与视觉约束**：颜色只使用语义 token；Base UI 与 Radix API 不兼容，不得恢复 Radix。
12. **高风险操作确认**：确认卡只出现在即将执行动作的末轮；待批准期间阻断新指令，并同时提供 approved/rejected 结果。

## 4. 文件地图

```text
hisense-common-shadcn/
├── package.json                          # workspace 与根级 gate
├── package-lock.json                     # 根依赖锁文件，使用 npm 重算
├── PROJECT_CONTEXT.md                    # 本台账
├── README.md / CONTRIBUTING.md / CHANGELOG.md
├── docs/
│   ├── 智能体产品交互设计指南V1.4.md
│   ├── proposals/                        # 历史方案与架构决策
│   └── plans/                            # 历史实施计划
├── packages/ui/                    # 共享运行时唯一源码
│   └── src/
│       ├── conversation/                 # 中立共享对话域
│       ├── immersive/                    # 沉浸式运行时
│       ├── copilot/                      # Copilot 运行时
│       └── script-engine/                # trigger/解析/剧本契约
├── scripts/sync-agent-ui.mjs             # package → 两套模板物化
├── skills/hisense-common-shadcn/
│   ├── SKILL.md
│   ├── references/
│   ├── scripts/                          # token/剧本/组件文档校验
│   └── templates/
│       ├── immersive-starter/
│       └── copilot-starter/
├── website/README.md                     # 退役网站的路径占位
└── releases/                             # 当前与历史 ZIP 归档
```

重要实现入口：

- 审批与场景契约：`packages/ui/src/immersive/contracts.ts`
- 新对话和审批派生：`packages/ui/src/immersive/agent-layout/agent-shell.tsx`
- 对话/审批续流程：`packages/ui/src/immersive/agent-layout/conversation-flow.tsx`
- 跨形态完整对话区：`packages/ui/src/immersive/agent-layout/conversation-section.tsx`
- 跨形态底层表面：`packages/ui/src/conversation/conversation-surface.tsx`
- Copilot 完整产品壳层：`packages/ui/src/copilot/copilot-app.tsx`
- Copilot 公共配置与数据契约：`packages/ui/src/copilot/copilot-config.ts`
- Copilot 左侧导航：`packages/ui/src/copilot/copilot-navigation.tsx`
- Copilot 主页：`packages/ui/src/copilot/copilot-home-page.tsx`
- Copilot 中央工作区 Header：`packages/ui/src/copilot/copilot-workspace-header.tsx`
- trigger 匹配：`packages/ui/src/script-engine/match.ts`
- 剧本类型：`packages/ui/src/script-engine/types.ts`
- 剧本机检：`skills/hisense-common-shadcn/scripts/check-scripts.mjs`
- 组件事实校验：`skills/hisense-common-shadcn/scripts/check-component-docs.mjs`

## 5. 维护流程

共享运行时改动：

```bash
npm run sync:agent-ui
npm run check:agent-ui-drift
npm run gate
git diff --check
```

版本发布：

1. 同步根、`packages/ui` 和四套 active 模板的版本。
2. 用 `npm install --package-lock-only` 重算 lockfile。
3. 整理 CHANGELOG、README、SKILL.md 和本台账。
4. 从 `skills/hisense-common-shadcn/` 打包 ZIP，保留历史归档。
5. 验证 ZIP 完整性与根级 gate；不自动提交或推送。

## 6. 当前待办
- [ ] **2.0.0 统一基线**（v2.0.0 已发布 2026-12-21；阶段：P0 留存 v3 ✅ → P1 快照导入与更名 ✅ → P2 基准文档 ✅ → P3 classic-starter ✅ → P4 mobile-starter ✅ → P5 skill 规则 ✅（两维选型、放宽第三道门、内部包名）→ P6 下游迁移（HiMate 只留业务规则、SRM 改调用名、experience-designer 方向 B 改引用、发布 2.0.0）→ P7 旧名兼容入口暂时保留，待下游迁移完成后再评估移除）。决策：Tailwind v4 + Base UI；primary teal-600 与 Geist 保持，白字 3.67:1 为已确认例外；趋势色红 = 向好、蓝 = 向差；移动端纳入通用基准；P1 只导入快照不导入历史（原历史含个人信息，保留在原仓库）。

- [x] 组合模式第二阶段基线：在 `tests/composite-workbench/` 独立样例完成三类链路及故障／窄屏验证，当时 16 项浏览器测试通过，使用局部适配器，未改 AskHR 或 canonical／模板。此为历史基线，现已由第三阶段公共接口与 25 项验证接替；详见该目录 `REPORT.md`。
- [x] 组合模式第三阶段：公共受控输入、宿主发送与资源边界已落地，验证工程删除局部 TaskSection，分析与采购两类场景直接复用公共 Section。最终 25 项浏览器测试、根 gate、41 份组件文档、零漂移和双模板仓库外独立 gate 均通过。按用户要求不做组合式 starter。

- [ ] 等待视觉事实源：完整调色板、字体/字号/字重、间距、圆角、阴影、基础布局和核心组件设计稿；收到后回填 `design-tokens.md` 与模板主题。
- [ ] 补充需求规格化中的“生成剧本数据映射规则”。
- [ ] 优化沉浸式与 Copilot 初始 chunk（当前均 >500 kB）；不得仅提高告警阈值掩盖问题。
- [ ] 验证 PM Demo 自动预览在真实 agent 执行环境中的可靠性。
- [ ] 视真实产品需求决定是否提供 Embedded 参考实现。
- [ ] 若未来重启 website，先建立新的目标与方案，不恢复旧实现作为默认答案。

## 7. 变更日志（台账）

- **2026-12-22 — HiMate 升级 v2.0.2**：HiMate 已推送 e1f7492（对齐 v2.0.1，sync-base 改为读锁定提交，基准工作区不必停在标签上）；v2.0.2 升级改动在 HiMate 工作区待授权提交：153 个共享文件零漂移，入口桌面 901→376 kB、移动 917→346 kB；119 张前后截图在稳定条件下仅欢迎头像动画帧不同。Codex 本轮中途用量耗尽，文档与验证由主会话补完。
- **2026-12-22 — v2.0.2 包体积**：Markdown（含空闲预加载）、日期选择、对话消息区、产物面板与查看器改为 React.lazy；入口 immersive 405 / copilot 384 / mobile 292 kB，首屏同步 gzip −32%～−47%；23 组截图 21 组逐像素一致，2 组为边缘阴影像素；顺带修复 Copilot 专注模态长文档溢出。飞书“产品原型生成 Skills 清单”中“智能体通用”地址已改为新仓库（record reczz28XTfWpn4Z7），简介仍是旧描述。
- **2026-12-22 — HiMate 对齐 v2.0.1**：HiMate 新增 `scripts/sync-base.mjs` + `base-version.json`（锁 v2.0.1），两端 143 个共享文件改为同步、零漂移并纳入其根 gate；唯一产品覆盖为移动 `host-preview-layout.tsx`；`himate:` 前缀改 `host:`；危险按钮、推荐箭头、侧栏文字沿用基准。92 组前后截图 81 组逐像素一致，其余 11 组只差侧栏文字与危险按钮。HiMate skill 升 0.2.0，`pangea-relation.md` → `base-relation.md`。改动留在 HiMate 工作区，待用户授权提交。SRM 调用名待其工作区未提交改动提交后再改；experience-designer 的 teal-600 P-C6b 例外已获用户同意。
- **2026-12-21 — v2.0.0 / v2.0.1 发布**：v2.0.0 打标签并本地打包（排除 .workbuddy），本机安装改为 hisense-common-shadcn，pangea-design-ai 改为别名（旧 1.1.0 备份在 ~/.agents/skills-backup/）；experience-designer 方向 B 改引用 v2.0.0，teal-600 白字登记为 P-C6b 例外。v2.0.1 并入 HiMate 的 selected 色与 Button variant、RecommendationList label、browser.provider / file-preview.asset、RecommendationCategories 组件；四模板截图逐像素无变化。待办：SRM 调用名（其工作区有他人未提交改动）、HiMate 对齐。
- **2026-12-21 — P5 skill 规则**：SKILL.md 三步选型与三道门放宽，project-structure / extension-map / README 覆盖四套模板；共享包更名 `@hisense-common-shadcn/ui`（`packages/ui/`），锁文件清理旧条目；修复 10 处失效锚点（含 4 处 pangea 既有）；44px 规则限定移动独立应用。版本号仍为 1.1.0，发布时统一改为 2.0.0。
- **2026-12-21 — P4 mobile-starter**：新增共享层第三种外壳 `packages/ui/src/mobile/`，从 HiMate 移动端（只读）提取通用部分，专家体系、首页业务、HiMateMark、飞书文档预览留在 HiMate；消息前缀改为 `host:`；宿主预览默认关闭。HiMate 改过的 3 个共享文件：confirm-card 仅导入路径差异、conversation-surface 并入可选参数、recommendation-list 的移动排版放移动层。审查后修正：对话页底色改为 `background`（与 HiMate 一致）。classic 移动检查 375/320 无溢出与浮层越界，<44px 控件只记录未改（shadcn 默认 28/32px）。HiMate Git 状态未变。
- **2026-12-21 — P3 classic-starter**：Codex 迁移 v0.2.0 七类页面到 Tailwind v4 + Base UI，共享层新增 9 个 base-nova 组件；v3 回归 81/81 + 新增 14/14 通过，四宽度零溢出，仓库外独立安装通过。对比度：sidebar-foreground 加深为 neutral-600；健康度竖条改用 success-foreground；muted-on-muted 4.33 保留提示；primary 3.66 为已确认例外。Copilot 中被同步替换的 card/tabs/avatar 无页面使用。
- **2026-12-21 — P2 基准文档**：`design.md` 增加 2.0 应用类型与终端、5.4 演示边界、6.5 组件样式基线、6.6 图表与传统 / 移动契约标记；新增 `patterns/classic-shell.md`（来源：v0.2.0 的 v3 实现与 CRM 仪表板对齐结果）与 `patterns/mobile-shell.md`（来源：HiMate 移动端通用规则）；tokens 增加 `positive` / `negative` 与主色对比度例外；门禁增加 GT / GM；需求模板增加应用类型、终端、页型。模板与主题代码尚未落地（P3、P4）。
- **2026-12-21 — P1 快照导入**：从原仓库导入 `a757dda`（v1.1.0），更名为 `hisense-common-shadcn`，添加旧名兼容入口。旧发布包保存在原仓库。

- **2026-11-02 — v1.1.0 打包发布**：同步根、运行时包与双模板版本及锁文件；整理 CHANGELOG、README 和 skill 稳定状态，保留历史 ZIP。当前用户已明确授权提交并推送本轮变更；原有三区响应式文档改动留在工作区，不纳入本次发布提交。

- **2026-11-02 — 公共对话交接接口与双业务验证**：canonical Section／Composer 增加原子受控输入、发送接受语义和宿主 sending，完善录音卸载释放，同步两套模板及子入口导出。隔离工程删除局部 TaskSection，分析与采购场景直接消费公共 Section；25 项浏览器测试通过，根 gate／41 份组件文档／零漂移及双模板仓库外 npm ci／gate 通过，无新增 lint warning。覆盖卸载恢复、失败重试、异步保护与媒体释放。保持 v1.0.0 稳定基线，新能力留在 Unreleased，不新增 starter 或 ZIP。

- **2026-11-02 — 组合模式隔离验证**：新增独立 tests/composite-workbench 工程、生成输入、来源记录及浏览器测试；16 项通过，根 gate 与漂移检查通过。探针确认 Section 初始化草稿／局部上传的生命周期限制，文档明确产品适配器例外与稳定挂载边界；未改 AskHR、共享运行时、模板或发布版本。

- **2026-11-02 — 组合式智能工作台第一阶段**：新增 `references/patterns/composite-workbench.md`，全局规则增加产品组合契约，skill 入口改为两步选型；需求模板增加页面形态矩阵、入口与上下文交接及返回路径；增加 GC 条件人工验收。同步工程边界与维护说明，仅文档更新，稳定版本仍为 v1.0.0，未打包发布。

- **2026-09-11 — v1.0.0**：Copilot 升级为完整产品壳层，新增配置化主页、内容/对话导航、中央工作区 Header、历史/新建/集中式对话、三种收起入口和专注产物容器；Composer 能力参数化并修复 Linux 独立部署。该版本正式调整默认入口、对话产物路由和 Header 扩展点。
- **2026-09-06 — v0.3.0**：发布 Copilot sidebar/floating/collapsed 三态与五操作 Header；Agent/Copilot 改为直接复用 rich `ConversationSection`；同步 canonical Base UI/theme 到 Copilot 独立模板；归档 `pangea-design-ai-v0.3.0.zip`。
- **2026-09-06 — Copilot Figma 校准与 rich section 复用**：修正 sidebar 误呈浮窗；Header 按新对话/历史/模式/更多/关闭实现及菜单；抽取 Agent/Copilot 共用 `ConversationSection`，Copilot 改用同一 rich Flow、Composer、Markdown、执行过程和卡片，同时保持产物只更新主画布。
- **2026-09-06 — Copilot 三态与共享对话表面**：按 Figma `12838:5913` 将助手区收敛为 sidebar/floating/collapsed，增加受控/非受控状态与顶部/右下重开入口；新增跨形态 `ConversationSurface`，对齐 Composer、主题和响应式，同时保持 Copilot 产物只更新主画布。
- **2026-09-06 — v0.2.0**：skill 更名为 `pangea-design-ai`；修复审批契约、续流程与状态派生；把 TS 审批语义检查接回；新增自然语言场景入口和最长 trigger 匹配；增加按任务读取路由；发布 `pangea-design-ai-v0.2.0.zip`。
- **2026-09-06 — Website 退役与台账重整**：清空原 website 实现，仅留 README 占位；移除 workspace、根 gate、lockfile和版本同步耦合；将累积 443 行、包含重复阶段记录与冲突状态的台账重写为当前事实源。
- **2026-09-03 — v0.1.0**：完成 Base UI 双模板、共享运行时、剧本引擎、组件文档体系、扩展点地图和根级质量门禁，并归档首个稳定版本。

## 8. 更新规则

完成里程碑、做出影响后续的重要决策、新增/移动/删除重要文件或明确待办变化时：更新对应小节，追加一条精简变更日志，并用 `date +%F` 刷新顶部日期。只保留对后续有用的信息；阶段性过程交给 Git 历史和 `docs/plans|proposals`。
- **2026-12-27 — v2.0.3**：传统应用新增培训看板 / 系统运维 / 文件管理与 6 个官方组件；卡片与行悬停反馈（`shadow-sm`，不新增 token）；侧边栏 220px、主色填充系统图标、去搜索、选中 `primary-bg` + `teal-800`；内容面板 inset 贴边、左侧圆角描边无阴影、只滚动顶栏以下；移动端默认新对话页。四套模板统一全圆角模式：共享主题 `--radius` 1rem + 末尾按 `data-slot` 的胶囊规则（复选框方角），design.md 6.5 改为正式规则。HiMate 尚未升级到 2.0.3（会带入全圆角，需单独确认）。
- **2026-12-27 — v2.0.4**：升级 HiMate 时发现 2.0.3 全局胶囊规则把卡片式按钮切成胶囊，且容器圆角加大影响首页、专家页、composer 等自定义区域。用户要求只改控件：`--radius` 恢复 0.625rem；胶囊规则只覆盖按钮/输入框/下拉框/开关组/Tab/分页，且只作用于仍带官方默认圆角类（`rounded-lg`/`rounded-md`/`rounded-[min(var(--radius-md)…`）的元素，排除 `flex-col`/`h-auto` 按钮；菜单项、下拉项、侧边栏菜单不再胶囊。HiMate 同步锁到 v2.0.4。
- **2026-12-27 — v2.0.5**：胶囊形原则改为「单行可交互元素适用，高度较高的卡片不适用」。主题规则扩展到 Trigger 包裹的按钮 / 链接（`:is(button,a,[role=button])[data-slot$="-trigger"]`）、侧边栏菜单项、下拉与选择菜单项；排除 `flex-col` 与 `data-shape="card"`。自定义圆角的单行元素在源码改 `rounded-full`（三个侧边栏、推荐列表、Copilot 导航、制品面板标签）。HiMate 侧边栏同步改胶囊并把导航选中态改为 `primary-bg` + `teal-800`（对话列表选中保持中性）。
- **2026-12-27 — v2.0.6**：用户决定模板回归官方默认圆角，全圆角改为可选模式（默认关闭）。主题新增 `@custom-variant radius-full`，胶囊规则限定在 `[data-radius="full"]` 下；共享组件里自定义圆角的单行元素写 `原圆角 radius-full:rounded-full`。HiMate 双端在 `index.html` 开启 `data-radius="full"`。
- **2026-12-28 — v2.0.7**：传统应用按页型分组，新增基础表单、成功与失败结果页和顶栏演示设置抽屉，移除登录页模板。基础列表页支持独立搜索、展开筛选、按所选导出和窄屏固定列。四套模板增加 Slider、Combobox，修复方向样式与复选框半选状态。
- **2026-12-29 — v2.0.8**：传统应用统一顶栏标题、返回入口和页面操作。基础列表与详情共用项目编辑表单，超过高度上限时改用抽屉。统一筛选栏、表格与分页，四套模板的成功色改用 green。
- **2026-12-29 — v2.0.8 发布**：提交 `7fcbd3f`，标签 `v2.0.8`，创建本仓库第一个 GitHub Release（附 `hisense-common-shadcn-v2.0.8.zip`，661 个文件，不含 `node_modules` / `.workbuddy` / `dist`）。发布前根目录与四套模板 gate、同步检查、classic 回归 94/94 通过；四套模板另从标签导出到仓库外 `npm ci` + `npm run gate` 均退出 0。远端此前已有 v2.0.7（`2c1ac69`），2.0.8 的代码在 `3debf8a` 已推送、版本号与 CHANGELOG 标头随本次提交补齐。HiMate 仍在 v2.0.6，未升级；experience-designer 已改用 v2.0.8（`42f955a`）。
- **2026-12-30 — v2.1.0 发布**：提交 `cf53efe`，标签 `v2.1.0`。传统模板新增常见问题、文件夹子页面，统一表格、折叠标题与空状态。保留旧名兼容入口。根级 gate、同步检查、42 份组件文档、102 项浏览器回归及 FAQ 专项检查通过。四套模板均从发布包独立执行 `npm ci` 和 `npm run gate` 通过。GitHub Release 的 ZIP 含 575 个文件，回下载校验与本地归档一致，SHA-256 为 `28605624248e0048782061d8b1f0a85b8eb520e95196e17a5e7d2d630143e9ea`。
- **2026-12-31 — v2.2.0**：传统模板新增 `DatePicker`，操作列表头按可见按钮数显示。列表操作名称与 Tooltip 统一，搜索框字号为 14px，趋势标签去边框。根级 gate 和四套模板从发布包独立执行的 `npm ci`、`npm run gate` 通过。Chromium 回归 102/102 通过，另核对项目新建与编辑、按钮名称及操作对象、日期选择与限制、搜索和趋势标签。安装包含 576 个文件，SHA-256 为 `0d0be47ee30731f604f2714a0dbe0c8ffc270b5e53e68b8e7cb2c7830c2db08a`。
