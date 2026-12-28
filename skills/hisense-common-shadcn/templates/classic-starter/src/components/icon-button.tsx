import type { ComponentProps } from "react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

type IconButtonProps = Omit<ComponentProps<typeof Button>, "size" | "aria-label"> & {
  label: string
  tooltip?: string
  side?: ComponentProps<typeof TooltipContent>["side"]
  size?: Extract<ComponentProps<typeof Button>["size"], `icon${string}`>
}

export function IconButton({ label, tooltip = label, side = "top", size = "icon", ...props }: IconButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button {...props} size={size} aria-label={label} />} />
      <TooltipContent side={side}>{tooltip}</TooltipContent>
    </Tooltip>
  )
}
