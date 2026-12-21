import type { ReactNode } from "react"

/** Page title row shared by the classic pages: title, optional description and actions. */
export function PageHeader({ title, titleId, description, actions, children }: {
  title: ReactNode
  titleId?: string
  description?: ReactNode
  actions?: ReactNode
  /** Extra content under the title, such as status badges or metadata. */
  children?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 id={titleId} className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-2 text-sm text-muted-foreground">{description}</p>}
        {children}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
