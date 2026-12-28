import { Fragment, Suspense, useEffect, useRef, type CSSProperties } from "react"
import { PanelLeft } from "lucide-react"
import { Link, Outlet, useLocation } from "react-router-dom"
import { IconButton } from "@/components/icon-button"
import { AppSidebar } from "@/components/layout/AppSidebar"
import { DemoSettingsProvider, DemoSettingsTrigger } from "@/components/layout/DemoSettings"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarInset, SidebarProvider, useSidebar } from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { getBreadcrumbs } from "@/config/navigation"

export function AppShell() {
  const { pathname, search } = useLocation()
  const content = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const previousPath = useRef(pathname)
  const crumbs = getBreadcrumbs(pathname, search)

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname
      // Desktop scrolls the area below the header; mobile scrolls the document.
      window.scrollTo(0, 0)
      scroller.current?.scrollTo(0, 0)
      content.current?.focus({ preventScroll: true })
    }
  }, [pathname])

  return (
    <SidebarProvider style={{ "--sidebar-width": "220px" } as CSSProperties}>
      <DemoSettingsProvider>
      <AppSidebar />
      <SidebarInset className="min-w-0 md:peer-data-[variant=inset]:m-0 md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-0 md:peer-data-[variant=inset]:peer-data-[state=collapsed]:rounded-l-none md:peer-data-[variant=inset]:peer-data-[state=collapsed]:border-l-0 md:peer-data-[variant=inset]:rounded-l-lg md:peer-data-[variant=inset]:rounded-r-none md:peer-data-[variant=inset]:border md:peer-data-[variant=inset]:border-r-0 md:peer-data-[variant=inset]:shadow-none md:peer-data-[variant=inset]:h-svh md:peer-data-[variant=inset]:overflow-hidden">
        <header className="sticky top-0 z-10 flex h-12 shrink-0 items-center gap-2 border-b bg-background px-4">
          <SidebarToggle />
          <Separator orientation="vertical" className="mr-2 data-vertical:h-4 data-vertical:self-center" />
          <Breadcrumb>
            <BreadcrumbList>
              {crumbs.map((crumb, index) => {
                const last = index === crumbs.length - 1
                // On small screens only the current page is shown.
                const hidden = last ? undefined : "hidden md:inline-flex"
                return (
                  <Fragment key={crumb.label}>
                    <BreadcrumbItem className={hidden}>
                      {last ? (
                        <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                      ) : crumb.to ? (
                        <BreadcrumbLink render={<Link to={crumb.to} />}>{crumb.label}</BreadcrumbLink>
                      ) : (
                        crumb.label
                      )}
                    </BreadcrumbItem>
                    {!last && <BreadcrumbSeparator className="hidden md:block" />}
                  </Fragment>
                )
              })}
            </BreadcrumbList>
          </Breadcrumb>
          <div className="ml-auto flex items-center gap-1">
            <DemoSettingsTrigger />
          </div>
        </header>
        <div ref={scroller} className="flex min-h-0 flex-1 flex-col md:overflow-y-auto">
          <div ref={content} tabIndex={-1} className="w-full flex-1 px-4 py-4 outline-none md:p-6 md:has-[[data-page-fill]]:flex md:has-[[data-page-fill]]:min-h-0 md:has-[[data-page-fill]]:flex-col">
            <Suspense fallback={<PageSkeleton />}>
              <Outlet />
            </Suspense>
          </div>
        </div>
      </SidebarInset>
      </DemoSettingsProvider>
    </SidebarProvider>
  )
}

function SidebarToggle() {
  const { toggleSidebar } = useSidebar()
  return (
    <IconButton type="button" variant="ghost" size="icon-sm" className="-ml-1" label="展开或收起侧边栏" side="bottom" onClick={toggleSidebar}>
      <PanelLeft aria-hidden="true" />
    </IconButton>
  )
}

function PageSkeleton() {
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">正在加载页面…</span>
      <Skeleton aria-hidden="true" className="h-9 w-48" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((n) => <Skeleton key={n} aria-hidden="true" className="h-32" />)}
      </div>
      <Skeleton aria-hidden="true" className="h-72" />
    </div>
  )
}
