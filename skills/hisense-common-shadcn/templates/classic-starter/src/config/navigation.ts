import { FolderOpen, GraduationCap, Server, Clock, FileQuestion, LayoutDashboard, List, LogIn, Settings, ShieldX, SquarePen, type LucideIcon } from "lucide-react"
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
    label: "项目管理",
    items: [
      { to: "/examples/list", label: "项目列表", icon: List, match: ["/examples/projects/:id"] },
      { to: "/examples/form", label: "新建项目", icon: SquarePen },
      { to: "/examples/files", label: "文件管理", icon: FolderOpen },
    ],
  },
  {
    label: "系统",
    items: [
      { to: "/examples/operations", label: "系统运维", icon: Server },
      { to: "/examples/settings", label: "系统设置", icon: Settings },
    ],
  },
  {
    label: "页面状态",
    items: [
      { to: "/login", label: "登录页", icon: LogIn },
      { to: "/status/forbidden", label: "无权限", icon: ShieldX },
      { to: "/status/coming-soon", label: "即将上线", icon: Clock },
      { to: "/status/not-found", label: "页面不存在", icon: FileQuestion },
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
      if (pathname === item.to) return [{ label: group.label }, { label: item.label }]
      const child = pathname.startsWith("/examples/projects/") ? "项目详情" : "编辑项目"
      return [{ label: group.label }, { label: item.label, to: item.to }, { label: child }]
    }
  }
  return [{ label: "页面不存在" }]
}
