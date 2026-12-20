# 组合式智能工作台验证报告（第三阶段）

日期：2026-11-02。结论：**公共 Section 已支持宿主受控输入与发送生命周期，分析、采购两个业务样例都能直接使用它完成同一进程内的卸载恢复。没有新增组合式 starter。**

## 三步完成情况

| 阶段 | 交付 |
|---|---|
| 接口与边界设计 | 计划记录在 docs/plans/2026-11-02-composite-workbench-phase-3.md；明确输入、发送与展示归公共组件，任务、路由、业务规则与审批合法性归宿主 |
| canonical 运行时实现 | Composer／ConversationSection 新增 input、onSend、sending；同步双模板，从 immersive／copilot 子入口公开组件与类型；默认行为保持兼容 |
| 替换适配器与第二案例 | 删除局部 task-section.tsx，分析样例只挂载当前任务的公共 Section；位置变化真实卸载重建；采购申请复用相同 Section，不依赖分析报告模型 |

## 最终验证

- **25 项浏览器测试通过，0 失败、0 跳过、0 flaky**（Playwright 1.64.1，Google Chrome 156.0.8078.79，PW_CHANNEL=chrome）。
- 隔离工程类型检查／构建与 Oxlint 通过，监听的页面异常和 console.error 为 0。
- 根级 gate 通过：package 类型、双模板零漂移、41 份组件文档、双模板 gate。
- 沉浸式与 Copilot 模板分别复制到仓库外，无根 node_modules／workspace 依赖，分别 npm ci 和 npm run gate 通过，未新增 lint warning。
- skill quick_validate、文档相对文件链接与 git diff --check 通过；验证未修改 AskHR 或引入根级新依赖；验证后的发布准备已同步版本为 v1.1.0 并生成 ZIP，提交与推送由本次用户明确授权。

保留既有初始 chunk 超过 500 kB 的构建警告，未提高阈值；不将构建通过等同于已优化体积。两套独立安装仍有依赖审计提示，本次未执行强制升级。

## 25 项测试覆盖

| 分类 | 数量 | 可观察证据 |
|---|---:|---|
| Legacy 默认兼容探针 | 2 | initialDraft 仍只初始化；非受控模式卸载仍清除局部状态；默认发送仍追加一条用户消息 |
| 分析组合链路 | 14 | 草稿／附件／专家跨位置和关闭重开恢复；运行不重复执行；历史任务隔离；筛选／滚动／焦点恢复；统一／专业入口共享流程；预览；引用审批／取消／GUI 冲突／导航失败／对象失效；900／700／390px 加桌面链路 |
| 公共受控输入与发送 | 5 | rich 标签、专家、上传与连接器跨卸载恢复；未接受与抛错保留输入并可重试；异步跨重建不重入；旧请求不清空较新的宿主草稿 |
| 采购业务案例 | 2 | 输入与附件在 side／full／closed 间真实卸载恢复；自然语言形成采购草稿，GUI 改数量后确认卡及提交结果一致；批准仅提交一次；拒绝保持可编辑、提交次数为 0 |
| 媒体资源释放 | 2 | 浏览器媒体 API mock：已开始录音的 track 在卸载时停止；权限晚于卸载才返回时也立即停止；不申请真实麦克风权限 |

测试用页面行为驱动，不注入应用内部任务状态。媒体测试 mock 浏览器资源 API，滚动测试设置 DOM scrollTop；故障使用样例的可见开关。成功截图是验证留证，不是像素基准回归。

## API 与状态归属

公共 API 详见仓库 skill 的 references/components/conversation/conversation-section.md。

- `input.value` 是 rich markup 草稿、专家、上传元数据及连接器的原子状态；`input.onChange` 接收新值或函数式 updater，避免宿主批量／异步更新相互覆盖。
- `onSend` 存在时由宿主维护 scene／消息，Section 不再内部重复追加；不存在时保持旧默认行为。false 或 Promise 拒绝保留输入并提示；接受后清理本次提交内容，保留专家及较新的宿主输入。
- 当前挂载实例用内部锁防止重入；宿主的 `sending` 跨卸载传递在途请求状态。它不是服务端幂等锁。
- 审批仍使用 approvalStatus 与 onApprovalDecision。公共组件不判断报告版本、采购数量是否合法或请求是否允许写入。
- 上传是现有纯前端元信息，不持久化 File，也不假装完成真实上传。默认预览不创建 Blob URL；宿主提供的 URL 由宿主管理，不能随临时 Section 卸载销毁共享资源。录音轨道由组件清理。

第二阶段的 16 项结果是“局部适配器 + 稳定挂载”的基线。当前 25 项结果增加了公共接口测试并将业务样例改为真实卸载；因此不再依赖隐藏的历史 Section 保留上传队列。源数据仍保存在宿主内存中。

## 产品适配成本与剩余边界

原 TaskSection 的 rich Flow／Composer／Surface 装配代码已移除。分析和采购产品仅提供输入状态、scene、发送／审批回调和产物路由；没有将两种业务的数据模型放入 canonical conversation 域。

这证明两个最小前端样例可以复用公共接口，仍不是独立盲测或任意企业应用的生成效果评估。生成、实现与测试由同一主控完成，没有真实模型或业务后端。采购是第二个不同业务模型，并不是完整的采购产品。

尚未证明：刷新持久化、多窗口同步、真实文件上传、后台任务恢复、服务端幂等、业务权限及审计；大量历史数据的释放和淘汰策略；完整的无障碍、暗色与跨浏览器验证。澄清卡／产品块局部填写和提交状态的细粒度卸载恢复未覆盖，业务结果须由宿主回写 scene。光标、滚动、展开状态和录音不属于输入快照；业务页面的滚动与焦点由宿主恢复。发送错误在组件内展示，跨卸载的持久错误记录也应由宿主持有。

## 结果入口与复跑

- [运行说明](README.md) · [生成输入](brief.md) · [机器结果](results/results.json) · [HTML 报告](results/report/index.html) · [来源记录](results/provenance.json)
- [分析审批后截图](results/artifacts/workbench-quote-snapshot-p-03556-d-trip-confirm-and-GUI-sync/verified.png)
- [采购提交后截图](results/artifacts/public-section-procurement-3d043-e-same-business-object-once/verified.png)
- [390px 截图](results/artifacts/workbench-390px-one-main-r-eafaf--and-no-horizontal-overflow/verified.png)

results、生成源码和 node_modules 不提交，可按 README 重新生成。公共能力纳入 v1.1.0 发布；本验证工程不随 skill ZIP 分发。
