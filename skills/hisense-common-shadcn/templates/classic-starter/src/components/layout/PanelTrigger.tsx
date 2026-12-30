import type { ComponentProps } from "react"
import { ChevronDown } from "lucide-react"
import { CollapsibleTrigger } from "@/components/ui/collapsible"
import { cn } from "@/lib/utils"

export function PanelTrigger({ children, className, ...props }: ComponentProps<typeof CollapsibleTrigger>) {
  return (
    <CollapsibleTrigger
      className={cn(
        "group flex min-h-11 w-full items-center justify-between gap-3 px-4 py-2 text-left text-sm font-medium outline-none",
        "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        className,
      )}
      {...props}
    >
      <span className="min-w-0 underline-offset-2 [text-decoration-skip-ink:none] group-hover:underline">{children}</span>
      <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none" />
    </CollapsibleTrigger>
  )
}
