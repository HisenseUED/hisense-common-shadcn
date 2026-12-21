import { Search } from "lucide-react"
import { useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { Label } from "@/components/ui/label"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { APP_NAME } from "@/config/app"
import { isActive, navigation } from "@/config/navigation"

export function AppSidebar() {
  const { pathname, search } = useLocation()
  const { setOpenMobile } = useSidebar()
  const [query, setQuery] = useState("")
  const keyword = query.trim().toLowerCase()
  const groups = navigation
    .map((group) => ({ ...group, items: group.items.filter(({ label }) => label.toLowerCase().includes(keyword)) }))
    .filter(({ items }) => items.length > 0)

  return (
    <Sidebar>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link to="/" />} onClick={() => setOpenMobile(false)}>
                <img src={`${import.meta.env.BASE_URL}hisense-logo.svg`} alt="Hisense" className="w-[76px] shrink-0" />
                <span className="truncate border-l border-sidebar-border pl-3 font-semibold">{APP_NAME}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <form role="search" onSubmit={(event) => event.preventDefault()}>
          <SidebarGroup className="py-0">
            <SidebarGroupContent className="relative">
              <Label htmlFor="nav-search" className="sr-only">搜索菜单</Label>
              <SidebarInput id="nav-search" type="search" placeholder="搜索菜单" className="pl-8" value={query} onChange={(event) => setQuery(event.target.value)} />
              <Search aria-hidden="true" className="pointer-events-none absolute left-2 top-1/2 size-4 -translate-y-1/2 select-none opacity-50" />
            </SidebarGroupContent>
          </SidebarGroup>
        </form>
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="主导航">
          {groups.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => {
                    const active = isActive(item, pathname, search)
                    return (
                      <SidebarMenuItem key={item.to}>
                        <SidebarMenuButton
                          render={<Link to={item.to} />}
                          isActive={active}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setOpenMobile(false)}
                        >
                          <item.icon aria-hidden="true" />
                          <span>{item.label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
          {groups.length === 0 && <p role="status" className="px-4 py-2 text-sm text-muted-foreground">没有匹配的菜单</p>}
        </nav>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
