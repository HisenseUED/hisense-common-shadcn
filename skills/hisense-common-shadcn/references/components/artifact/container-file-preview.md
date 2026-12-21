---
name: agent-ux-container-file-preview
description: "沉浸式 file-preview PanelView 的文件信息、嵌入式预览与 Markdown 预览容器。"
user-invocable: false
meta:
  id: container-file-preview
  kind: component
  layer: artifact
  title: 文件预览容器 File Preview Container
  exported: true
  source: skills/hisense-common-shadcn/templates/immersive-starter/src/components/agent-layout/panel-containers.tsx
  whenToUse: [在独立面板中查看可读文件内容和文件元信息]
  whenNotToUse: [声称任意二进制文件已解析, 在消息正文重复完整文件内容]
  composeWith: [FilePreviewToolbar, FilePreviewBody, MarkdownContent, file-meta]
  composeBoundary: [文件操作属于容器 Toolbar, 有 asset 用 iframe 否则用 MarkdownContent, 元信息工具不负责视觉图标]
  pitfalls: [将下载地址用作预览地址, 将下载/外部打开写到 Tab 全局控制]
  designRules: [design.md#35-结果呈现与产物容器, design.md#62-字号阶梯]
---

# 文件预览容器 File Preview Container

## 选型
用于 `PanelView.type === 'file-preview'`：用户需要在右侧对照对话阅读一份可呈现的文档内容时使用。

## 事实源与 API
公开导出 `FilePreviewToolbar({ view })` 与 `FilePreviewBody({ view })`。两者接收 `file-preview` 视图。沉浸式面板与 Copilot 专注模态复用容器，移动端使用自己的布局。

- 提供 `asset?: { download: string; preview: string }` 时，正文用 `title={view.fileName}` 的 iframe 加载 `asset.preview`。下载按钮指向 `asset.download`，建议文件名为 `fileName`。产品应提供可信、允许嵌入的预览页和原文件地址。
- 省略 `asset` 时，正文由 `MarkdownContent` 渲染 `content`。沉浸式和 Copilot 的下载按钮保留原有占位行为，移动端继续导出 Markdown。

## 结构、状态与无障碍
工具栏截断过长文件名，图标按钮有 `aria-label`；Markdown 正文在可滚动背景上使用语义文章容器。沉浸式工具栏无 `fileType` 时显示“文档”。真实二进制未被解析时，应使用 `createLocalFilePreview()` 的可信说明而不是伪造内容。

## 组合边界
文件类型/大小格式来自 `file-meta.ts`，附件/专家视觉映射来自 `resource-visuals.tsx`。不能绕过 `MarkdownContent` 在此重复排版规则，不能把文件专属操作放到全局 Tab 顶栏。

## 扩展方式
新增文件内容只改 `panel-data.ts` 或真实服务 adapter。调整预览布局改本容器；增加全新格式容器时按 panel types → containers → registry 扩展。

## 常见坑
- 将本地 Office 文件的元信息预览描述成已解析正文。
- 在对话结论里只写“已生成文件”，却不提供同一 `ArtifactTarget` 打开入口。
