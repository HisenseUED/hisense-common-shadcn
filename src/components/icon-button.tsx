// All icon-only buttons without visible text must use IconButton.
import * as React from "react"

import { Button, type ButtonProps } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export const IconButton = React.forwardRef<
  HTMLButtonElement,
  ButtonProps & { label: string; side?: "top" | "right" | "bottom" | "left" }
>(({ label, side, ...props }, ref) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button ref={ref} size="icon" aria-label={label} {...props} />
    </TooltipTrigger>
    <TooltipContent side={side ?? "top"}>{label}</TooltipContent>
  </Tooltip>
))
IconButton.displayName = "IconButton"
