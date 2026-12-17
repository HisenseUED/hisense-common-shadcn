import { Menu, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Link, NavLink, Outlet, useLocation } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { APP_NAME } from "@/config/app"
import { cn } from "@/lib/utils"

const navigation = [
  { to: "/", label: "首页" },
  { to: "/examples/list", label: "列表示例" },
  { to: "/examples/form", label: "表单示例" },
]

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const content = useRef<HTMLElement>(null)
  const path = useLocation().pathname
  const previousPath = useRef(path)

  useEffect(() => {
    if (previousPath.current !== path) {
      previousPath.current = path
      setMenuOpen(false)
      content.current?.focus()
    }
  }, [path])

  return (
    <>
      <header className="border-b bg-background">
        <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-x-4 px-4 md:grid-cols-3 md:px-8">
          <Link to="/" onClick={() => setMenuOpen(false)} className="flex min-h-16 w-fit items-center gap-3 rounded-sm font-semibold">
            <img src={`${import.meta.env.BASE_URL}hisense-logo.svg`} alt="Hisense" className="w-[76px]" />
            <span className="border-l pl-3 text-sm">{APP_NAME}</span>
          </Link>
          <Button
            ref={menuButton}
            type="button"
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={menuOpen ? "收起导航" : "展开导航"}
            aria-controls="main-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
          <nav
            id="main-navigation"
            aria-label="主导航"
            className={cn("col-span-2 gap-1 pb-3 md:col-span-1 md:flex md:justify-center md:pb-0", menuOpen ? "flex flex-col md:flex-row" : "hidden")}
            onKeyDown={(event) => {
              if (event.key === "Escape" && menuOpen) {
                setMenuOpen(false)
                menuButton.current?.focus()
              }
            }}
          >
            {navigation.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end
                onClick={() => {
                  if (menuOpen && to === path) menuButton.current?.focus()
                  setMenuOpen(false)
                }}
                className={({ isActive }) => cn(
                  "app-nav-link relative whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium hover:bg-accent",
                  isActive ? "bg-accent text-accent-foreground" : "text-muted-foreground",
                )}
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div aria-hidden="true" className="hidden md:block" />
        </div>
      </header>
      <main ref={content} tabIndex={-1} className="outline-none focus-visible:outline-none focus-visible:ring-0 mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
        <Outlet />
      </main>
    </>
  )
}
