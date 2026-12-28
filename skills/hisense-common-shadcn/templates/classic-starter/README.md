# Classic Starter

面向业务后台、管理系统和数据看板的 React 单页应用模板。使用 Vite、Tailwind CSS v4、shadcn base-nova 与 Base UI。路由使用 hash，适合静态部署。页面按路由加载，Recharts 随仪表板和培训看板加载。

## 启动

需要支持 Vite 8 的 Node.js 版本（20.19+ 或 22.12+）。

```sh
npm ci
npm run dev
npm run gate
```

`npm run gate` 检查 lint、颜色 Token、图标按钮和亮暗对比度，然后做 TypeScript 检查与生产构建。构建产物在 `dist/`，可用 `npm run preview` 本地预览。

传统应用的静态卡片与分区只用边框。整卡可点击时提供标题链接或操作按钮，悬停加 `shadow-sm` 且不位移，键盘聚焦显示焦点环。表格数据行和列表项悬停使用 `bg-muted/50`，表头和空状态行保持原背景。移动独立应用无悬停。

## 页面

| 功能 | 路由 |
| --- | --- |
| 仪表板 | `#/` |
| 培训看板 | `#/examples/training` |
| 系统运维 | `#/examples/operations` |
| 文件管理 | `#/examples/files` |
| 基础列表页 | `#/examples/list`，附加 `?state=empty`、`?state=loading` 或 `?state=error` 查看演示状态 |
| 项目详情 | `#/examples/projects/P-104` |
| 新建或编辑项目 | `#/examples/form` 或 `#/examples/form?project=P-104` |
| 基础表单 | `#/examples/basic-form` |
| 结果页 | `#/result/success`、`#/result/failure` |
| 设置 | `#/examples/settings` |
| 无权限、即将上线、404 | `#/status/forbidden`、`#/status/coming-soon`、任意未匹配路由 |

示例数据与演示操作均在前端。修改应用名称与导航时，查看 `src/config/app.ts` 和 `src/config/navigation.ts`。主题来自 `src/theme.css`，在根元素添加 `dark` 类可查看暗色主题。

在 monorepo 中修改共享 UI 或主题时，编辑 `packages/ui/src/immersive/` 的源文件，再从仓库根目录运行 `npm run sync:agent-ui`。传统模板的图表组件在 `src/components/ui/chart.tsx`。
