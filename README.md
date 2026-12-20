# Hisense Shadcn React

为尚未建立产品设计系统的新产品提供可交互原型起步工程。复制后安装依赖即可开始，项目已包含侧边栏应用外壳、基础 UI 组件和 7 类页面模板（仪表板、复杂列表、详情、基础表单、设置、登录、状态页）。所有页面使用模拟数据。

## 快速开始

使用 Node.js 20.19+（20.x）或 22.12+ 与 npm。

```bash
npm ci
npm run dev
```

在浏览器打开终端输出的地址。预置组件已包含在项目中，`npm ci` 不会另行下载组件源码。应用使用 hash 路由，`npm run build` 生成的 `dist/` 可部署到静态站点的根目录或子路径，无需配置 SPA 路由回退。每个页面按路由懒加载，图表库只在打开仪表板时加载。


## 页面模板

生成新页面时，先找最接近的模板复制再改，保持结构和交互一致。

| 页型 | 地址 | 文件 | 包含 |
| --- | --- | --- | --- |
| 仪表板 | `/#/` | `pages/dashboard/` | 版式参考 Studio Admin 的 [CRM 仪表板](https://studio-admin.arhamkhnz.com/dashboard/crm)：4 个指标卡、可切换时间范围的斜纹柱状图与汇总、今日会议时间轴、交付目标进度条、带搜索/阶段与健康度筛选/勾选/分页的最近项目表 |
| 复杂列表 | `/#/examples/list` | `pages/examples/ListPage.tsx` | 搜索、多条件筛选、列排序、勾选与批量导出/归档（可撤销）、列显示设置、页码分页与每页条数；底部可切换空、加载、错误状态，或在地址后加 `?state=empty`、`?state=loading`、`?state=error` |
| 详情页 | `/#/examples/projects/P-101` | `pages/examples/DetailPage.tsx` | 页头（标题、状态、编辑与更多操作）、信息分组、关联任务表、操作记录时间线；编号不存在时显示空状态 |
| 基础表单 | `/#/examples/form` | `pages/examples/FormPage.tsx` | 字段校验、提交中状态与成功提示；从列表或详情进入时预填项目 |
| 设置页 | `/#/examples/settings` | `pages/examples/SettingsPage.tsx` | Tabs 分区表单、开关、单选、下拉；有改动才可保存，校验失败时切回出错的分区 |
| 登录页 | `/#/login` | `pages/auth/LoginPage.tsx` | 不带外壳的整页布局、账号密码校验、显示密码、自动登录选项 |
| 状态页 | `/#/status/forbidden`、`/#/status/coming-soon`、任意未注册地址 | `pages/status/StatusPage.tsx` | 无权限、即将上线、页面不存在 |

页面标题行统一使用 `components/layout/PageHeader.tsx`。页面里的卡片与分区只用边框、不用阴影：`Card` 统一加 `shadow-none`；下拉、弹窗、提示等浮层保留官方阴影。模拟数据集中在 `pages/examples/projects.ts` 与 `pages/dashboard/data.ts`。

## 目录结构

```text
public/                  海信标识与站点图标
src/
  components/layout/     侧边栏外壳（基于 sidebar-01）、面包屑顶栏、PageHeader
  components/ui/         预置 shadcn/ui 组件源码
  config/app.ts          应用名称与页面标题
  config/navigation.ts   侧边栏菜单分组、选中规则与面包屑
  hooks/use-mobile.tsx   侧边栏使用的窄屏判断
  lib/utils.ts           className 合并工具
  pages/dashboard/       仪表板模板与图表
  pages/examples/        列表、详情、表单、设置模板与模拟数据
  pages/auth/            登录模板
  pages/status/          无权限、即将上线、页面不存在
  index.css              浅色主题与全局样式
  main.tsx               应用入口与路由
scripts/                 色值扫描与对比度计算
.task/shots/             浏览器验收截图
```

## 主题与对比度

组件样式优先沿用 shadcn/ui 原始样式。`src/index.css` 的主题变量取自官方 v3 registry 的 neutral 默认值（`colors/neutral.json`）和 sidebar 默认值（`sidebar.json`），圆角为默认的 `0.5rem`。唯一的品牌改动是 `--primary` 改为 teal-700 `#00786F`，所以 teal 只出现在主色填充处，例如主按钮、勾选框、开关和进度条。悬停、选中、焦点环、次级按钮、侧边栏选中项等状态都使用官方默认的中性色，主按钮悬停沿用官方的 90% 透明度。图表系列色 `--chart-1` 至 `--chart-5` 是项目配置，不属于组件状态色；仪表板柱状图沿用参考页的中性灰（`muted-foreground`）。另新增 `--success`（green-500）用于健康度条；`--positive`（red）与 `--negative`（blue）用于指标卡趋势徽标，**红色表示向好、蓝色表示向差**，与数字升降方向无关，由数据里的 `improved` 字段决定。正文字体优先使用 PingFang SC，然后回退到其他系统字体。

运行 `npm run check:contrast` 可从实际主题变量重新计算 WCAG 对比度。主色相关的配对必须达到 4.5:1，图表色必须达到 3:1，否则命令失败。使用官方默认值的配对只报告结果、不判失败，下表中低于 4.5:1 的几项都属于这种情况，是保留原始样式的代价。

| 配色 | 对比度 |
| --- | ---: |
| `primary` / `background`（正文链接） | 5.36:1 |
| `primary` / `primary-foreground`（主按钮） | 5.36:1 |
| 主按钮悬停（官方 `primary/90`）/ `primary-foreground` | 4.45:1 |
| `foreground` / `background` | 19.80:1 |
| `muted-foreground` / `background` | 4.74:1 |
| `muted-foreground` / `muted` | 4.35:1 |
| `secondary-foreground` / `secondary` | 16.46:1 |
| `destructive` / `background`（字段错误） | 3.76:1 |
| `destructive` / `destructive-foreground` | 3.60:1 |
| `sidebar-foreground` / `sidebar-background` | 9.99:1 |
| 侧边栏分组标题（`sidebar-foreground` 70% 透明度） | 4.26:1 |
| `chart-1` 至 `chart-5` / `background`（图形，要求 3:1） | 3.19–5.71:1 |
| `positive-foreground` / `positive` 10% 叠白底（向好徽标） | 5.54:1 |
| `negative-foreground` / `negative` 10% 叠白底（向差徽标） | 5.84:1 |

## 扩展

### 新增页面

1. 复制最接近的模板到 `src/pages/`，标题行使用 `PageHeader`。
2. 在 `src/main.tsx` 用 `lazy` 引入页面，并在 `AppShell` 路由下注册；不需要外壳的整页（如登录）放在 `AppShell` 之外。
3. 在 `src/config/navigation.ts` 的分组里添加菜单项。详情等子页面不进菜单，在所属菜单项的 `match` 里登记路径，菜单选中与面包屑会自动对应。
4. 修改应用名时更新 `src/config/app.ts` 中的 `APP_NAME`，侧边栏和浏览器标题会同步变化。

### 新增组件

shadcn CLI 2.3.x 属于 Tailwind v3 时代，例如 `shadcn@2.3.0`。本项目采用手动从官方 registry 复制源码的方式。

1. 打开 `https://ui.shadcn.com/r/styles/new-york/<name>.json`，读取 `files` 下的 `content`，保存到 `src/components/ui/<name>.tsx`。
2. 用 `npm install --cache .npm-cache` 安装该 JSON 的 `dependencies`，同步更新 `package-lock.json`。按相同方式补齐 `registryDependencies`，并将 registry 内部的组件导入路径改为 `@/components/ui/…`。
3. 如该组件需要额外的主题变量或动画，按 Tailwind v3 配置补齐后执行 `npm run gate`。

### 约束与检查

- 保持 `src/components/ui/` 的官方视觉类名，不改主题变量的默认值（`--primary` 除外），也不覆盖组件的悬停、选中、焦点等状态样式。页面通过组件组合统一样式。
- 在 TypeScript 与 TSX 中使用语义色名，主题色值集中在 CSS 和 Tailwind 配置中。
- 使用现有组件与 lucide-react 图标，避免引入其他 UI 库与图标库。图表使用 `components/ui/chart`（基于 recharts）；复杂表格用官方 `table`、`checkbox`、`dropdown-menu`、`pagination` 组合实现，不引入 TanStack Table。可操作元素应支持键盘与可见焦点。**只有图标、没有可见文字的按钮一律使用 `src/components/icon-button.tsx` 的 `IconButton`**，传入 `label` 后会同时设置 `aria-label` 并在悬停或键盘聚焦时用 Tooltip 显示名称；`npm run check:icon-buttons` 会拦截直接写 `<Button size="icon">` 的代码。按钮、勾选框保持官方默认圆角与样式，不加 `rounded-full` 等覆盖；页面中的勾选框只加 `shadow-none`。
- `npm run typecheck` 检查类型，`npm run check:icon-buttons` 检查纯图标按钮，`npm run check:colors` 检查业务代码中的硬编码色值（`hsl(var(--token))` 形式的主题变量引用允许使用，`src/components/ui/` 保留官方源码不检查），`npm run build` 生成静态产物。四项可通过 `npm run gate` 依次执行。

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
| `sidebar` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/sidebar.json) | 下载 JSON，提取源码，主题变量与 Tailwind 颜色按 JSON 原值补齐 |
| `sheet` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/sheet.json) | 下载 JSON，提取源码 |
| `separator` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/separator.json) | 下载 JSON，提取源码 |
| `breadcrumb` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/breadcrumb.json) | 下载 JSON，提取源码 |
| `chart` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/chart.json) | 下载 JSON，提取源码，按 JSON 锁定 recharts 2.15.4 |
| `pagination` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/pagination.json) | 下载 JSON，提取源码；列表页用其容器与省略号，页码用本地 Button，避免链接修改 hash 路由 |
| `progress` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/progress.json) | 下载 JSON，提取源码 |
| `avatar` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/avatar.json) | 下载 JSON，提取源码 |
| `use-mobile` | [官方 registry](https://ui.shadcn.com/r/styles/new-york/use-mobile.json) | 下载 JSON，提取源码到 `src/hooks/` |

外壳参考官方 block [sidebar-01](https://ui.shadcn.com/r/styles/new-york/sidebar-01.json)：版本切换改为海信标识与应用名，搜索框改为筛选菜单。仪表板参考 [Studio Admin](https://github.com/arhamkhnz/next-shadcn-admin-dashboard)（MIT）CRM 页的结构与样式，按 Tailwind v3 与本项目组件重写，表格未使用 TanStack Table。登录页参考 [login-03](https://ui.shadcn.com/r/styles/new-york/login-03.json)。

shadcn/ui 组件源自[官方仓库](https://github.com/shadcn-ui/ui)，采用 MIT 许可。
