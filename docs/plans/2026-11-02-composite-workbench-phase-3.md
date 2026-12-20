# 组合工作台公共对话接口与迁移计划

**目标**：完成公共接口、canonical 实现和两类业务验证，不新增组合 starter，不修改 AskHR，不提交／推送。

**方法**：使用 writing-plans 记录执行项，按 component-design 的受控／非受控与单一状态归属原则设计。用户已授权三步整体执行，接口方案在此记录后直接实现。

## 一、接口与兼容方案

- Composer 新增可选 `input: { value: ComposerInputState; onChange(next): void }`。原子状态含 markup 草稿、专家、上传元数据、连接器；未传时保留旧 draft／selectedExpert 和内部状态语义。input 优先于旧输入 props，调用方不要混用。
- ConversationSection 转交 input，新增可选 `onSend(message, context): void | false | Promise<void | false>`。未传时继续内部追加消息；传入后由宿主拥有 scene／消息，false 或拒绝不清空输入。异步期间阻断重复提交；失败显示可重试错误，不吞掉输入。
- 发送接受后清空草稿／上传／连接器，保留专家；附件只是当前已有演示元数据，组件不持有 File 或生成 Blob URL。调用方自建 URL 的创建／释放属于宿主，不能在卸载时销毁跨位置共享资源。
- 输入不含任务／页面／业务对象类型。任务、审批、报告版本、路由和返回位置继续在宿主；审批状态仍由现有 approvalStatus 和 action 回调承接。
- 完整／侧边对话使用同一 Section，宿主以 scene.id 作为会话 key。消息、草稿、附件与专家由宿主恢复；滚动、光标、展开状态和录音不在快照中。运行过程由宿主推进，组件重新挂载不触发业务执行。
- 从 immersive 子入口显式导出 Section 与输入类型；根 conversation 入口保持中立；模板入口通过同步脚本保留独立性。

## 二、实现与迁移

1. canonical Composer 增加受控输入与发送接受语义；canonical Section 增加宿主发送及回填接口。同步双模板。
2. 迁移 tests/composite-workbench，删除 TaskSection 产品对话适配器，仅装配一个当前任务的公共 Section；位置切换和关闭真实卸载，历史不保留隐藏实例。
3. 新增采购申请场景：自然语言形成采购草稿，GUI 修改数量，确认提交更新同一对象；业务数据与审批规则不进入公共组件。

## 三、验证与交付

- 保留旧组件 initialDraft／默认发送兼容探针；增加受控草稿、内联引用、专家、附件、连接器卸载恢复，发送失败／异步重入与消息不重复测试。
- 原分析场景三条链路继续通过；采购草稿往返、GUI 同步、批准／拒绝和恢复也需通过。
- package 类型检查、双模板漂移、组件文档、双模板 gate、隔离 e2e、仓库外双模板独立安装及 gate、git diff --check。
- 更新组件 API 文档、组合参考、验证报告与台账。保持稳定版本 v1.0.0，新能力记录 Unreleased，不打 ZIP。

## 完成结果

三步已完成。输入控制器的 onChange 同时支持新对象与函数式 updater；实现保留 legacy 非受控行为。25 项浏览器测试通过，根 gate、41 份组件文档和双模板零漂移通过；两套模板在仓库外分别 npm ci／gate 通过，无新增 lint warning。既有 chunk 告警保留。

局部 TaskSection 已删除，分析／采购两类样例直接消费公共 Section，跨位置真实卸载恢复。详细结果及未验证范围见 tests/composite-workbench/REPORT.md。未增加 starter、未改 AskHR、未发布或提交。
