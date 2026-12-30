import { ListFilter, X } from "lucide-react"
import { useId, useState, type ReactNode } from "react"
import { IconButton } from "@/components/icon-button"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { SearchField } from "./ExampleControls"

type FilterField = {
  id: string
  label: string
  options: readonly string[]
  value: string | null
  setValue: (value: string | null) => void
}

export function FilterToolbar({ tabs, fields, onReset, search, children }: {
  tabs?: ReactNode
  fields: FilterField[]
  onReset: () => void
  search: {
    id: string
    label: string
    placeholder?: string
    value: string
    onChange: (value: string) => void
    shortcut?: boolean
  }
  children?: ReactNode
}) {
  const [filtersOpen, setFiltersOpen] = useState(false)
  const filterPanelId = useId()
  const activeFilterCount = fields.filter(({ value }) => value !== null).length

  return (
    <>
      <div role="toolbar" aria-label="列表操作" className="flex flex-wrap items-center gap-2">
        <div className="flex max-w-full flex-wrap items-center gap-2">
          {tabs}
          <Button
            type="button"
            variant="outline"
            className="aria-expanded:border-foreground/40 dark:aria-expanded:border-foreground/40 dark:aria-expanded:bg-muted motion-reduce:transition-none"
            aria-label={activeFilterCount > 0 ? `筛选，已启用 ${activeFilterCount} 个筛选条件` : "筛选"}
            aria-expanded={filtersOpen}
            aria-controls={filterPanelId}
            onClick={() => setFiltersOpen((open) => !open)}
          >
            <ListFilter aria-hidden="true" />
            <span className="tabular-nums">
              筛选{activeFilterCount > 0 && ` ${activeFilterCount}`}
            </span>
          </Button>
          {children}
        </div>
        <div role="search" aria-label="列表搜索" className="ml-auto flex w-64 max-w-full items-center">
          <SearchField {...search} clearable />
        </div>
      </div>
      <div id={filterPanelId} role="group" aria-label="筛选条件" hidden={!filtersOpen} className="shrink-0 rounded-xl border bg-muted p-4">
        {filtersOpen && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {fields.map(({ id, label, options, value, setValue }) => (
              <div key={id} className="flex min-w-0 flex-col gap-2">
                <Label htmlFor={id}>{label}</Label>
                <div className="relative">
                  <Select value={value} onValueChange={setValue}>
                    <SelectTrigger
                      id={id}
                      className={cn("w-full bg-background", value && "relative pr-9 [&>svg]:absolute [&>svg]:right-2")}
                    >
                      <SelectValue placeholder="请选择" />
                    </SelectTrigger>
                    <SelectContent>
                      {options.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {value && (
                    <IconButton
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      label={`清除${label}`}
                      className="absolute top-1/2 right-7 -translate-y-1/2"
                      onClick={() => {
                        setValue(null)
                        document.getElementById(id)?.focus()
                      }}
                    >
                      <X aria-hidden="true" />
                    </IconButton>
                  )}
                </div>
              </div>
            ))}
            <Button type="button" variant="outline" className="self-end justify-self-start disabled:text-muted-foreground disabled:opacity-100" disabled={activeFilterCount === 0} onClick={onReset}>
              重置
            </Button>
          </div>
        )}
      </div>
    </>
  )
}
