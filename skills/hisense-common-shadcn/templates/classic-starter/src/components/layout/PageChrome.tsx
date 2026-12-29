import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import { useLocation } from "react-router-dom"
import { getPageTitle } from "@/config/navigation"

function useChromeSlots() {
  const [back, setBack] = useState<HTMLDivElement | null>(null)
  const [title, setTitle] = useState<HTMLDivElement | null>(null)
  const [actions, setActions] = useState<HTMLDivElement | null>(null)
  const [count, setCount] = useState(0)
  const register = useCallback(() => {
    setCount((current) => current + 1)
    return () => setCount((current) => current - 1)
  }, [])
  return useMemo(() => ({
    back, setBack, title, setTitle, actions, setActions, count, register,
  }), [back, title, actions, count, register])
}

const PageChromeContext = createContext<ReturnType<typeof useChromeSlots> | null>(null)

export function PageChromeProvider({ children }: { children: ReactNode }) {
  const slots = useChromeSlots()
  return <PageChromeContext.Provider value={slots}>{children}</PageChromeContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function usePageChrome() {
  const slots = useContext(PageChromeContext)
  if (!slots) throw new Error("PageChromeProvider is missing")
  return slots
}

export function PageChromeSlots({ children, secondary }: { children: ReactNode; secondary: ReactNode }) {
  const { pathname, search } = useLocation()
  const { setBack, setTitle, setActions, count } = usePageChrome()
  return (
    <>
      <div className="flex min-w-0 flex-1 items-center gap-2 max-sm:basis-full">
        {children}
        <div ref={setBack} className="empty:hidden" />
        <div ref={setTitle} className="flex min-w-0 flex-1 items-center gap-1">
          {count === 0 && (
            <h1 className="min-w-0 truncate text-base font-semibold">{getPageTitle(pathname, search)}</h1>
          )}
        </div>
      </div>
      <div className="ml-auto flex items-center gap-2 max-sm:gap-1 has-[>div:empty:only-child]:hidden">
        {secondary}
        <div ref={setActions} className="flex items-center gap-2 empty:hidden max-sm:gap-1 max-sm:[&>button]:gap-1 max-sm:[&>button]:px-2" />
      </div>
    </>
  )
}
