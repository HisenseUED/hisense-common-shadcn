import { Suspense, useEffect, useRef, type CSSProperties } from "react"
import { PanelLeft } from "lucide-react"
import { Outlet, useLocation } from "react-router-dom"
import { IconButton } from "@/components/icon-button"
import { AppSidebar } from "@/components/layout/AppSidebar"
import { DemoSettingsProvider, DemoSettingsTrigger } from "@/components/layout/DemoSettings"
import { Separator } from "@/components/ui/separator"
import { SidebarInset, SidebarProvider, useSidebar } from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { PageChromeProvider, PageChromeSlots } from "@/components/layout/PageChrome"

export function AppShell() {
  const { pathname } = useLocation()
  const content = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const previousPath = useRef(pathname)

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
        <PageChromeProvider>
          <AppSidebar />
          <SidebarInset className="min-w-0 md:peer-data-[variant=inset]:m-0 md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-0 md:peer-data-[variant=inset]:peer-data-[state=collapsed]:rounded-l-none md:peer-data-[variant=inset]:peer-data-[state=collapsed]:border-l-0 md:peer-data-[variant=inset]:rounded-l-lg md:peer-data-[variant=inset]:rounded-r-none md:peer-data-[variant=inset]:border md:border-l-input md:peer-data-[variant=inset]:border-r-0 md:peer-data-[variant=inset]:shadow-none md:peer-data-[variant=inset]:h-svh md:peer-data-[variant=inset]:overflow-hidden">
            <header className="sticky top-0 z-10 flex h-auto min-h-12 shrink-0 flex-wrap items-center gap-x-2 gap-y-1 border-b border-b-input bg-background px-4 py-2 sm:h-12 sm:flex-nowrap sm:py-0">
              <PageChromeSlots secondary={<DemoSettingsTrigger />}>
                <SidebarToggle />
                <Separator orientation="vertical" className="mr-2 data-vertical:h-4 data-vertical:self-center" />
              </PageChromeSlots>
            </header>
            <div ref={scroller} className="flex min-h-0 flex-1 flex-col md:overflow-y-auto">
              <div ref={content} tabIndex={-1} className="w-full flex-1 px-4 py-4 outline-none md:p-6 md:has-[[data-page-fill]]:flex md:has-[[data-page-fill]]:min-h-0 md:has-[[data-page-fill]]:flex-col">
                <Suspense fallback={<PageSkeleton />}>
                  <Outlet />
                </Suspense>
              </div>
            </div>
          </SidebarInset>
        </PageChromeProvider>
      </DemoSettingsProvider>
    </SidebarProvider>
  )
}

function SidebarToggle() {
  const { toggleSidebar } = useSidebar()
  return (
    <IconButton type="button" variant="ghost" className="-ml-1" label="展开或收起侧边栏" side="bottom" onClick={toggleSidebar}>
      <PanelLeft aria-hidden="true" />
    </IconButton>
  )
}

function PageSkeleton() {
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">正在加载页面…</span>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((n) => <Skeleton key={n} aria-hidden="true" className="h-32" />)}
      </div>
      <Skeleton aria-hidden="true" className="h-72" />
    </div>
  )
}
