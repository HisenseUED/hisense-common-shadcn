import { ArrowLeft, CircleQuestionMark } from "lucide-react"
import { useLayoutEffect, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { Link } from "react-router-dom"
import { IconButton } from "@/components/icon-button"
import { usePageChrome } from "@/components/layout/PageChrome"

export function PageHeader({
  title, titleId, description, actions, children, backTo, backLabel = "返回", placement = "chrome",
}: {
  title: ReactNode
  titleId?: string
  description?: string
  actions?: ReactNode
  children?: ReactNode
  backTo?: string
  backLabel?: string
  placement?: "chrome" | "body"
}) {
  const { back, title: titleTarget, actions: actionsTarget, register } = usePageChrome()
  useLayoutEffect(() => {
    if (placement === "chrome" && titleTarget) return register()
  }, [placement, titleTarget, register])

  if (placement === "body") {
    return (
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 id={titleId} className="break-words text-xl font-semibold tracking-tight">{title}</h2>
          {description && <p className="mt-2 text-sm text-muted-foreground">{description}</p>}
          {children}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    )
  }

  return (
    <>
      {backTo && back && createPortal(
        <IconButton variant="ghost" label={backLabel} side="bottom" nativeButton={false} render={<Link role="link" to={backTo} />}>
          <ArrowLeft aria-hidden="true" />
        </IconButton>,
        back,
      )}
      {titleTarget && createPortal(
        <>
          <h1 id={titleId} className="min-w-0 truncate text-base font-semibold">{title}</h1>
          {description && (
            <IconButton type="button" variant="ghost" size="icon-sm" label="页面说明" aria-description={description}
              tooltip={description} side="bottom" className="text-muted-foreground">
              <CircleQuestionMark className="size-3.5" aria-hidden="true" />
            </IconButton>
          )}
        </>,
        titleTarget,
      )}
      {actions && actionsTarget && createPortal(actions, actionsTarget)}
      {children}
    </>
  )
}
