import { CircleCheck, CircleX, ClipboardList, Clock, FileQuestion, FileText, FolderOpen, GraduationCap, LayoutDashboard, List, Server, Settings, ShieldX, SquarePen, type LucideIcon } from "lucide-react"
import { matchPath } from "react-router-dom"

export type NavItem = {
  to: string
  label: string
  icon: LucideIcon
  /** Other paths that should highlight this item, such as detail pages. */
  match?: string[]
}

export type NavGroup = { label: string; items: NavItem[] }

export const navigation: NavGroup[] = [
  {
    label: "概览",
    items: [
      { to: "/", label: "仪表板", icon: LayoutDashboard },
      { to: "/examples/training", label: "培训看板", icon: GraduationCap },
    ],
  },
  {
    label: "列表页",
    items: [
      { to: "/examples/list", label: "基础列表页", icon: List },
      { to: "/examples/files", label: "文件管理", icon: FolderOpen },
      { to: "/examples/operations", label: "系统运维", icon: Server },
    ],
  },
  {
    label: "表单页",
    items: [
      { to: "/examples/form", label: "新建项目", icon: SquarePen },
      { to: "/examples/basic-form", label: "基础表单", icon: ClipboardList },
      { to: "/examples/settings", label: "系统设置", icon: Settings },
    ],
  },
  {
    label: "详情页",
    items: [
      { to: "/examples/projects/P-104", label: "项目详情", icon: FileText, match: ["/examples/projects/:id"] },
    ],
  },
  {
    label: "结果页",
    items: [
      { to: "/result/success", label: "操作成功", icon: CircleCheck },
      { to: "/result/failure", label: "操作失败", icon: CircleX },
    ],
  },
  {
    label: "异常页",
    items: [
      { to: "/status/forbidden", label: "无权限", icon: ShieldX },
      { to: "/status/not-found", label: "页面不存在", icon: FileQuestion },
      { to: "/status/coming-soon", label: "即将上线", icon: Clock },
    ],
  },
]
export function isActive(item: NavItem, pathname: string, search: string) {
  // The form doubles as the edit page; editing belongs to the project list.
  if (item.to === "/examples/form" && new URLSearchParams(search).has("project")) return false
  if (item.to === "/examples/list" && pathname === "/examples/form" && new URLSearchParams(search).has("project")) return true
  return [item.to, ...(item.match ?? [])].some((pattern) => matchPath({ path: pattern, end: true }, pathname))
}

export type Crumb = { label: string; to?: string }

export function getBreadcrumbs(pathname: string, search: string): Crumb[] {
  for (const group of navigation) {
    for (const item of group.items) {
      if (!isActive(item, pathname, search)) continue
      // Detail pages for any record share one menu item and one breadcrumb.
      if (pathname === item.to || item.match?.some((pattern) => matchPath({ path: pattern, end: true }, pathname))) {
        return [{ label: group.label }, { label: item.label }]
      }
      return [{ label: group.label }, { label: item.label, to: item.to }, { label: "编辑项目" }]
    }
  }
  return [{ label: "页面不存在" }]
}
