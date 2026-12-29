# Classic Starter

面向业务后台、管理系统和数据看板的 React 单页应用模板。使用 Vite、Tailwind CSS v4、shadcn base-nova 与 Base UI。路由使用 hash，适合静态部署。页面按路由加载，Recharts 随仪表板和数据看板加载。

## 启动

需要支持 Vite 8 的 Node.js 版本（20.19+ 或 22.12+）。

```sh
npm ci
npm run dev
npm run gate
```

`npm run gate` 检查 lint、颜色 Token、图标按钮和亮暗对比度，然后做 TypeScript 检查与生产构建。构建产物在 `dist/`，可用 `npm run preview` 本地预览。

页面标题和页面操作放在顶栏，标题为 16px / 600。顶栏说明通过标题右侧的问号图标显示，悬停和键盘聚焦均可查看。静态卡片只用边框。整卡可点击时提供标题链接或操作按钮，悬停加 `shadow-sm` 且不位移，键盘聚焦显示焦点环。表格数据行和列表项悬停使用 `bg-muted/50`，表头和空状态行保持原背景。移动独立应用无悬停。

## 页面

| 功能 | 路由 |
| --- | --- |
| 仪表板 | `#/` |
| 数据看板 | `#/examples/training` |
| 系统运维 | `#/examples/operations` |
| 文件管理 | `#/examples/files` |
| 基础列表页 | `#/examples/list`，附加 `?state=empty`、`?state=loading` 或 `?state=error` 查看演示状态 |
| 基础详情页 | `#/examples/projects/P-104` |
| 基础表单 | `#/examples/basic-form` |
| 结果页 | `#/result/success`、`#/result/failure` |
| 设置 | `#/examples/settings` |
| 无权限、即将上线、404 | `#/status/forbidden`、`#/status/coming-soon`、任意未匹配路由 |

结果页和异常页的正文说明直接显示在标题下方，提交摘要和失败原因使用浅灰底，异常页正文直接显示在页面背景上。

基础列表页的「新建项目」与「编辑项目」共用表单。详情和仪表板的编辑入口也在当前页面打开该表单。表单宽屏双列，窄屏单列。完整高度超过视口高度的 80% 或 640px 时，改用右侧抽屉。表单按表格顺序排列，联系人邮箱和项目说明放在最后。编辑时用只读输入框展示项目编号和最近更新时间。项目改动在本次演示中同步到列表、详情和仪表板，刷新后恢复示例数据。

基础表单的说明位于分组标题下方，字段帮助文字为 12px，文本格式按钮带边框。重置和提交放在顶栏右侧。系统设置的放弃和保存更改也在顶栏右侧。

基础列表顶栏右侧从右到左依次为新建项目、导入、导出、演示设置。表格上方保留列设置、筛选和搜索。基础列表、系统运维和文件管理共用 `FilterToolbar`。Tabs 优先放在最左侧，筛选、列设置和排序靠左，搜索框靠右。筛选面板的重置保留搜索词。列表和关联任务共用 `RecordTable`，表头为 14px、浅灰底，外框和行间分隔线一致。状态标签仅显示文字，已完成用绿色。分页栏左侧显示合计或已选条数，右侧依次为每页条数和分页器。

「查看详情」进入基础详情页。顶栏右侧依次为「更多操作」「编辑」。基本信息、关联任务和操作记录用分割线区分。点击顶栏标题前的「返回列表」图标按钮回到列表。

示例数据与演示操作均在前端。修改应用名称与导航时，查看 `src/config/app.ts` 和 `src/config/navigation.ts`。主题来自 `src/theme.css`，在根元素添加 `dark` 类可查看暗色主题。

在 monorepo 中修改共享 UI 或主题时，编辑 `packages/ui/src/immersive/` 的源文件，再从仓库根目录运行 `npm run sync:agent-ui`。传统模板的图表组件在 `src/components/ui/chart.tsx`。
