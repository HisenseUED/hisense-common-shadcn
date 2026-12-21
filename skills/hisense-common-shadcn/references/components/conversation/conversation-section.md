---
name: agent-ux-conversation-section
description: "跨形态 rich ConversationSection 的默认行为、宿主受控输入与发送生命周期。"
user-invocable: false
meta:
  id: conversation-section
  kind: component
  layer: conversation
  title: 完整对话区 ConversationSection
  exported: true
  source: packages/ui/src/immersive/agent-layout/conversation-section.tsx
  whenToUse: [Agent 与 Copilot 复用完整对话区, 组合宿主需要卸载恢复输入和接管发送]
  whenNotToUse: [将业务路由或报告版本放入对话组件, 依赖内部状态实现跨卸载恢复]
  composeWith: [Composer, ConversationFlow, ConversationSurface, 产品壳层]
  composeBoundary: [宿主拥有任务和消息, 组件不执行真实业务]
  pitfalls: [initialDraft 不是受控值, onSend 存在时宿主必须回写 scene, sending 跨卸载由宿主持有]
  designRules: [design.md#211-产品组合模式, design.md#31-意图输入, design.md#34-操作确认]
---

# 完整对话区 ConversationSection

## 选型与导出

Agent、Copilot 和组合宿主优先使用同一 rich Section。它组合 rich Flow、Composer 与中立 ConversationSurface，产品只提供场景、输入状态和事件回调。公共包从 `@hisense-common-shadcn/ui/immersive` 或 `/copilot` 导出 Section 及输入类型；根入口继续仅导出中立 conversation。独立模板可从本地 `src/components/agent-layout/conversation-section` 引入，不依赖 workspace 包。

## 默认行为与兼容

未传 `input` 时，`initialDraft` 只在初始化时使用，草稿／上传／专家等仍由组件内部维护。未传 `onSend` 时，发送在当前 Section 追加用户消息，保持旧模板行为；这些局部状态不保证卸载后恢复。

不要在同一个挂载实例上反复切换受控与非受控模式。宿主以会话 ID 作为 React key；换会话时输入状态也按会话选择，防止串用其他任务草稿。

## 宿主受控输入与发送

```tsx
const [input, setInput] = useState<ComposerInputState>({
  draft: '', expert: null, uploads: [], connectors: [],
})

<ConversationSection
  key={scene.id}
  scene={scene}
  identity={identity}
  experts={experts}
  input={{ value: input, onChange: setInput }}
  sending={requestPending}
  onSend={acceptRequest}
  onOpenArtifact={openArtifact}
/>
```

`ComposerInputState` 来自 rich Composer，包含：

| 字段 | 语义 |
|---|---|
| `draft: string` | 带 `[[类型:名称]]` 标记的草稿，恢复时以文本／标签 DOM 安全重建，不注入 HTML |
| `expert: string \| null` | 当前指定的执行专家，不进用户消息 |
| `uploads: readonly ComposerUpload[]` | 上传元数据；每项含 id、name、size 和可选 target |
| `connectors: readonly string[]` | 本次请求启用的连接器名称，不进入消息正文 |

`input.onChange` 接受新状态或 `(previous) => next`，与 React setState 兼容。若宿主把输入放在任务列表中，应在函数式更新里对该任务的当前 input 应用 updater，避免异步回调用旧快照覆盖较新的状态。follow-up action 通过此控制器回填草稿。

`onSend(message, context)` 的 message 是 trim 后的 rich markup，context 仍为原 `ContextItem[]`。提供它时 Section **不会再内部追加一条用户消息**；宿主必须将已接受的消息与后续结果回写 `scene`。不提供它则保持默认内部追加。

回调返回 void／Promise<void> 表示接受，false／Promise<false> 表示未接受；抛错或 Promise 拒绝表示失败。未接受或失败保留输入，组件显示可重试反馈。Promise 只表示请求是否被接受，不必等待整个业务流程完成；异步返回前不要把尚未接受的消息冒充成功写入历史。

接受后清理本次提交的草稿、上传队列与连接器，保留专家。异步期间宿主写入的新草稿／新增附件不会被旧请求清掉。组件的本地提交锁阻止同一实例重入；`sending` 则由宿主持有并跨卸载传递。不要依赖组件内部锁实现跨页面业务幂等。

## 审批、状态和资源

`approvalStatus='pending'` 继续禁用委托区；确认卡的批准／拒绝经 `onApprovalDecision` 交回宿主。布局切换不改变审批结论，组件不替产品决定批准是否合法，也不执行业务写入。

快照只保存 Composer 输入与元数据，不保存真实 File、编辑光标、展开状态、录音或滚动。澄清卡和自定义产品块的局部填写／提交状态也不在 input 中，业务流程结果须回写宿主 scene；本轮未验证这些卡片的细粒度卸载恢复。当前默认附件预览仅生成可信元信息，不申请 Blob URL；若宿主提供需要释放的 target URL，其生命周期由宿主在任务／引用不再使用时管理，不能随某个 Section 卸载就销毁共享资源。录音媒体轨道由组件在卸载时停止，包括权限请求晚于卸载才返回的情况。

已接受消息和业务执行状态必须由宿主持有，重新挂载只渲染已有 scene，不触发一次新的业务执行。没有刷新持久化、服务端幂等或后台审批能力。

## 常见坑

- 把 legacy `initialDraft` 当作完整快照；受控输入请使用 `input`。
- 给 `onChange` 只传一个接收对象的自定义函数，却未处理函数式 updater。
- 配置 `onSend` 后还等待 Section 自动追加用户消息，或宿主与 Section 各加一条消息。
- 只用内部提交锁，重建组件后再次提交同一个在途请求。
- 把布局、任务路由、表单和报告版本塞进输入快照。
