# 移动端 Agent 模板

适用于以发起对话、跟踪任务、处理批准请求和查看产物为主的移动独立应用。默认进入新对话页，左侧抽屉可切换会话。需要工作台首页时，通过 `renderHome` 插槽提供。会话和剧本均为本地演示数据。

## 运行

```sh
npm ci
npm run dev
npm run gate
npm run preview
```

配置入口在 `src/components/agent-layout/app-config.ts`。在这里修改产品身份、欢迎语和可选专家列表。需要引导用户浏览更多能力时，可提供 `onMoreExperts` 回调。六组示例会话由 `conversation-data.ts` 和 `scenes.ts` 提供，自定义首页入口可以预填草稿，发送由用户确认。

## 移动尺寸

以 402 × 874 为基准。Vite 的 PostCSS 插件把 CSS 声明内绝对值大于 1 的 px 换成 rem，保留细线、媒体查询阈值和 44px 的最小触控目标。行内布局尺寸用 `src/lib/design-scale.ts` 的 `rem()`。手势阈值以物理 CSS px 计。视口宽度不超过 480px 时根字号为视口宽度 ÷ 402 × 16，更宽时以 16px 根字号将 402px 产品视口居中。页面使用动态视口和安全区。

## 宿主预览

`hostPreview.enabled` 默认为 `false`。开启后默认地址显示飞书宿主预览，`?preview=web` 始终直接进入产品。宿主与产品使用同源 `host:` 消息同步返回、主题、Tab 栏和模拟键盘。无首页时，宿主隐藏 Tab 栏并保留 Home Indicator。对话页返回新对话页，新对话页返回交给宿主。纯网页可按 Esc 逐层返回，也可向同源窗口发送 `{ type: "host:host-back" }`。

## 与 HiMate 的关系

模板提取了 HiMate 移动端的通用外壳，并使用仓库当前的共享对话组件、剧本引擎与主题。HiMate 移动端将改为基于本模板。模板中的示例上传、语音和媒体下载仅用于演示。仓库内要修改可同步的外壳代码，请改 `packages/ui/src/mobile`，再执行 `npm run sync:agent-ui`。
