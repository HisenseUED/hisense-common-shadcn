import { FlaskConical } from "lucide-react"
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { IconButton } from "@/components/icon-button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"

/**
 * Demo-only controls (simulated states and similar switches that are not part of the real page)
 * live in a drawer opened from the header instead of on the page itself.
 * A page renders <DemoSettings>…</DemoSettings>; the header button only appears while such a page is shown.
 */
type DemoSettingsContextValue = {
  count: number
  register: () => () => void
  open: boolean
  setOpen: (open: boolean) => void
  target: HTMLElement | null
  setTarget: (element: HTMLElement | null) => void
}
const DemoSettingsContext = createContext<DemoSettingsContextValue | null>(null)

export function DemoSettingsProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(0)
  const [open, setOpen] = useState(false)
  const [target, setTarget] = useState<HTMLElement | null>(null)
  const register = useCallback(() => {
    setCount((current) => current + 1)
    return () => setCount((current) => current - 1)
  }, [])
  const value = useMemo(() => ({ count, register, open, setOpen, target, setTarget }), [count, register, open, target])
  return <DemoSettingsContext.Provider value={value}>{children}</DemoSettingsContext.Provider>
}

export function DemoSettingsTrigger() {
  const context = useContext(DemoSettingsContext)
  if (!context?.count) return null
  const { open, setOpen, setTarget } = context
  return (
    <>
      <IconButton type="button" variant="ghost" size="icon-sm" label="演示设置" side="bottom" onClick={() => setOpen(true)}>
        <FlaskConical aria-hidden="true" />
      </IconButton>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full sm:max-w-sm">
          <SheetHeader>
            <SheetTitle>演示设置</SheetTitle>
            <SheetDescription>用于预览页面在不同情况下的样子，不属于页面的真实功能。</SheetDescription>
          </SheetHeader>
          <div ref={setTarget} className="space-y-6 px-4" />
        </SheetContent>
      </Sheet>
    </>
  )
}

export function DemoSettings({ children }: { children: ReactNode }) {
  const context = useContext(DemoSettingsContext)
  const register = context?.register
  useEffect(() => register?.(), [register])
  return context?.open && context.target ? createPortal(children, context.target) : null
}
