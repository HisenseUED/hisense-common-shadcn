import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { Download, X } from "lucide-react"
import { toast } from "sonner"
import type { ComponentProps, ReactNode } from "react"

import { Dialog, DialogClose, DialogPortal, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { IconButton } from "./icon-button"

export const viewerButtonClass = "grid h-14 min-w-14 touch-manipulation select-none place-items-center rounded-full text-white active:bg-white/15 focus-visible:outline-2 focus-visible:outline-white disabled:opacity-40"

export function MediaViewer({ title, fileName, onClose, tools, children, onKeyDown }: {
  title: string
  fileName: string
  onClose: () => void
  tools?: ReactNode
  children: ReactNode
  onKeyDown?: ComponentProps<"div">["onKeyDown"]
}) {
  const downloadIcon = <Download className="size-6" />

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogPortal>
        <DialogPrimitive.Popup className="fixed inset-y-0 inset-x-0 z-60 mx-auto w-full max-w-(--mobile-design-width) flex flex-col bg-black text-white outline-none" onKeyDown={onKeyDown}>
          <header className="shrink-0 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2">
            <DialogTitle className="sr-only">{title}</DialogTitle>
            <p className="wrap-anywhere text-center text-sm text-white/85">{fileName}</p>
          </header>
          <div className="relative min-h-0 flex-1 [container-type:size]">
            {children}
          </div>
          <footer className="flex shrink-0 flex-wrap items-center justify-center px-2 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom),var(--host-bottom-inset,0px))]">
            {tools}
            {/* 媒体下载只作交互示意，与桌面一致 */}
            <ViewerAction label="下载" onClick={() => toast.info("媒体下载为演示操作")}>{downloadIcon}</ViewerAction>
            <DialogClose render={<IconButton className={viewerButtonClass} aria-label="关闭"><X className="size-6" /></IconButton>} />
          </footer>
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  )
}

export function ViewerAction({ children, disabled, label, onClick }: { children: ReactNode; disabled?: boolean; label: string; onClick: () => void }) {
  return <button type="button" className={cn(viewerButtonClass, "text-sm tabular-nums")} aria-label={label} disabled={disabled} onClick={onClick}>{children}</button>
}
