import { EllipsisVertical, Search, X, type LucideIcon } from "lucide-react"
import { useEffect, useRef, type ReactNode } from "react"
import { toast } from "sonner"
import { IconButton } from "@/components/icon-button"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Kbd } from "@/components/ui/kbd"

export function SearchField({
  label,
  value,
  onChange,
  shortcut = false,
  clearable = false,
  placeholder = label,
  id,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  shortcut?: boolean
  clearable?: boolean
  placeholder?: string
  id?: string
}) {
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (!shortcut) return
    function focus(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener("keydown", focus)
    return () => window.removeEventListener("keydown", focus)
  }, [shortcut])
  return (
    <InputGroup className="min-w-0 flex-1">
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupInput
        className="text-sm"
        ref={input}
        id={id}
        type={clearable ? "text" : "search"}
        role="searchbox"
        inputMode="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {clearable && value && (
        <InputGroupAddon align="inline-end">
          <IconButton
            type="button"
            variant="ghost"
            size="icon-xs"
            label="清除搜索"
            onClick={() => {
              onChange("")
              input.current?.focus()
            }}
          >
            <X aria-hidden="true" />
          </IconButton>
        </InputGroupAddon>
      )}
      {shortcut && !value && (
        <InputGroupAddon align="inline-end">
          <Kbd>⌘ K</Kbd>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}

export function MoreActions({ name, nameId, actions }: { name: string; nameId: string; actions: string[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <IconButton label="更多操作" aria-describedby={nameId} variant="ghost" size="icon-sm">
            <EllipsisVertical />
          </IconButton>
        }
      />
      <DropdownMenuContent align="end">
        {actions.map((action) => (
          <DropdownMenuItem key={action} onClick={() => toast(`演示操作 · ${action} · ${name}`)}>
            {action}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function ListEmpty({ icon: Icon, title, description, children, className = "border" }: {
  icon: LucideIcon
  title: string
  description: string
  children?: ReactNode
  className?: string
}) {
  return (
    <Empty className={className}>
      <EmptyHeader role="status">
        <EmptyMedia variant="icon"><Icon aria-hidden="true" /></EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {children && <EmptyContent className="flex-row flex-wrap justify-center">{children}</EmptyContent>}
    </Empty>
  )
}

export function NoResults({ reset }: { reset: () => void }) {
  return (
    <ListEmpty icon={Search} title="没有匹配的结果" description="试试其他关键词，或清除搜索和筛选条件。">
      <Button size="sm" variant="outline" onClick={reset}>重置搜索和筛选</Button>
    </ListEmpty>
  )
}
