import { CircleCheck, CircleQuestionMark, CircleX, ClipboardList, Clock, FileQuestion, FileText, FolderOpen, GraduationCap, LayoutDashboard, List, Server, Settings, ShieldX, type LucideIcon } from "lucide-react"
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
      { to: "/examples/training", label: "数据看板", icon: GraduationCap },
    ],
  },
  {
    label: "列表页",
    items: [
      { to: "/examples/list", label: "基础列表", icon: List },
      { to: "/examples/files", label: "文件列表", icon: FolderOpen, match: ["/examples/files/:folder"] },
      { to: "/examples/operations", label: "系统列表", icon: Server },
      { to: "/examples/faq", label: "常见问题", icon: CircleQuestionMark },
    ],
  },
  {
    label: "表单页",
    items: [
      { to: "/examples/basic-form", label: "基础表单", icon: ClipboardList },
      { to: "/examples/settings", label: "系统设置", icon: Settings },
    ],
  },
  {
    label: "详情页",
    items: [
      { to: "/examples/projects/P-104", label: "基础详情", icon: FileText, match: ["/examples/projects/:id"] },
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
export function isActive(item: NavItem, pathname: string) {
  return [item.to, ...(item.match ?? [])].some((pattern) => matchPath({ path: pattern, end: true }, pathname))
}

export function getPageTitle(pathname: string, _search: string) {
  for (const group of navigation) {
    const item = group.items.find((item) => isActive(item, pathname))
    if (item) return item.label
  }
  return "页面不存在"
}
