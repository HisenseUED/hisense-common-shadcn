# Hisense Common Starter

为尚未建立产品设计系统的新产品提供可交互原型起步工程。复制后安装依赖即可开始，项目已包含应用外壳、基础 UI 组件、可搜索筛选的列表和带校验的表单。列表与表单使用模拟数据。

## 快速开始

使用 Node.js 20.19+（20.x）或 22.12+ 与 npm。

```bash
npm ci
npm run dev
```

在浏览器打开终端输出的地址。预置组件已包含在项目中，`npm ci` 不会另行下载组件源码。应用使用 hash 路由，`npm run build` 生成的 `dist/` 可部署到静态站点的根目录或子路径，无需配置 SPA 路由回退。

- `/#/` 进入首页。
- `/#/examples/list` 进入列表示例。选择页面底部的模拟状态，或在 hash 路由内追加 `?state=empty`、`?state=loading` 或 `?state=error`。
- `/#/examples/form` 进入表单示例。列表的行内编辑会打开预填项目名称的表单。

## 目录结构

```text
public/                  海信标识与站点图标
src/
  components/layout/     顶栏、响应式导航和内容区
  components/ui/         预置 shadcn/ui 组件源码
  config/app.ts          应用名称与页面标题
  lib/utils.ts           className 合并工具
  pages/                 首页与列表、表单示例
  index.css              浅色主题与全局样式
  main.tsx               应用入口与路由
scripts/                 色值扫描与对比度计算
.task/shots/             浏览器验收截图
```

## 主题与对比度

`src/index.css` 使用 Tailwind CSS v3 的 shadcn HSL 变量。主色与焦点环使用 teal-700 `#00786F`，主按钮文字为白色。`accent` 和 `secondary` 使用接近 teal-50 的 `#F0FDFA`，文字使用深青色。teal-600 `#009689` 用作导航选中指示。背景、正文、弱化内容、边框、输入框与 destructive 使用中性色。正文字体优先使用 PingFang SC，然后回退到其他系统字体。

运行 `npm run check:contrast` 可从实际主题变量重新计算 WCAG 对比度。默认主按钮的官方悬停类对应 90% 主色，在白底上的对比度为 4.45:1。全局 CSS 将这组类的悬停主色透明度设为 95%，在白底上达到 4.88:1，组件继续使用官方类名。

| 配色 | 对比度 |
| --- | ---: |
| `primary` / `background`（正文链接） | 5.36:1 |
| `primary` / `primary-foreground`（主按钮） | 5.36:1 |
| 白底上的主按钮悬停态 / `primary-foreground` | 4.88:1 |
| `foreground` / `background` | 17.94:1 |
| `muted-foreground` / `background` | 6.20:1 |
| `muted-foreground` / `muted` | 5.68:1 |
| `secondary-foreground` / `secondary` | 9.47:1 |
| `accent-foreground` / `accent` | 9.47:1 |
| `destructive` / `background`（字段错误） | 10.83:1 |
| `destructive` / `destructive-foreground` | 10.83:1 |

## 扩展

### 新增页面

1. 在 `src/pages/` 创建页面组件。
2. 在 `src/main.tsx` 的 `AppShell` 路由下注册子路由。
3. 如需在顶栏显示该页面，在 `src/components/layout/AppShell.tsx` 的 `navigation` 中添加入口。
4. 修改应用名时更新 `src/config/app.ts` 中的 `APP_NAME`，顶栏和浏览器标题会同步变化。

### 新增组件

shadcn CLI 2.3.x 属于 Tailwind v3 时代，例如 `shadcn@2.3.0`。本项目采用手动从官方 registry 复制源码的方式。

1. 打开 `https://ui.shadcn.com/r/styles/new-york/<name>.json`，读取 `files` 下的 `content`，保存到 `src/components/ui/<name>.tsx`。
2. 用 `npm install --cache .npm-cache` 安装该 JSON 的 `dependencies`，同步更新 `package-lock.json`。按相同方式补齐 `registryDependencies`，并将 registry 内部的组件导入路径改为 `@/components/ui/…`。
3. 如该组件需要额外的主题变量或动画，按 Tailwind v3 配置补齐后执行 `npm run gate`。

### 约束与检查

- 保持 `src/components/ui/` 的官方视觉类名，页面通过组件组合与主题变量统一样式。
- 在 TypeScript 与 TSX 中使用语义色名，主题色值集中在 CSS 和 Tailwind 配置中。
- 使用现有组件与 lucide-react 图标，避免引入其他 UI 库。可操作元素应支持键盘与可见焦点，纯图标按钮应提供 `aria-label`。
- `npm run typecheck` 检查类型，`npm run check:colors` 检查硬编码色值，`npm run build` 生成静态产物。三项可通过 `npm run gate` 依次执行。

## 预置组件来源

以官方 Tailwind v3 的 new-york registry 为准。下载方式为提取对应 JSON 中的 `files[].content`。

| 组件 | 来源 | 获取方式及适配 |
| --- | --- | --- |
| `button` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/button.json) | 下载 JSON，提取源码 |
| `input` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/input.json) | 下载 JSON，提取源码 |
| `label` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/label.json) | 下载 JSON，提取源码 |
| `textarea` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/textarea.json) | 下载 JSON，提取源码 |
| `select` | [官方仓库中的 registry JSON](https://github.com/shadcn-ui/ui/blob/main/apps/v4/public/r/styles/new-york/select.json) | 站点连接超时后从官方仓库下载同一 new-york 条目，提取源码 |
| `checkbox` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/checkbox.json) | 下载 JSON，提取源码 |
| `radio-group` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/radio-group.json) | 下载 JSON，提取源码 |
| `switch` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/switch.json) | 下载 JSON，提取源码 |
| `table` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/table.json) | 下载 JSON，提取源码 |
| `card` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/card.json) | 下载 JSON，提取源码 |
| `badge` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/badge.json) | 下载 JSON，提取源码 |
| `tabs` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/tabs.json) | 下载 JSON，提取源码 |
| `dialog` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/dialog.json) | 下载 JSON，提取源码 |
| `alert-dialog` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/alert-dialog.json) | 下载 JSON，提取源码并改用本地 button 导入 |
| `dropdown-menu` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/dropdown-menu.json) | 下载 JSON，提取源码 |
| `tooltip` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/tooltip.json) | 下载 JSON，提取源码 |
| `skeleton` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/skeleton.json) | 下载 JSON，提取源码 |
| `sonner` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/sonner.json) | 下载 JSON，提取源码，默认主题改为 light，移除 next-themes 依赖 |

shadcn/ui 组件源自[官方仓库](https://github.com/shadcn-ui/ui)，采用 MIT 许可。
