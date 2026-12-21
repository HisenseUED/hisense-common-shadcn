import { useId, useLayoutEffect, useRef, useState } from "react"
import { ChevronDown, X, type LucideIcon } from "lucide-react"

import { RecommendationList, type RecommendationListItem } from "@/agent-ui/conversation"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export type RecommendationCategory = {
  id: string
  label: string
  icon: LucideIcon
  items: readonly (RecommendationListItem & { expert?: string })[]
}

export type RecommendationCategoriesProps = {
  categories: readonly RecommendationCategory[]
  onSelect: (item: RecommendationCategory["items"][number], category: RecommendationCategory) => void
  className?: string
  moreLabel?: string
}

const categoryClass = "group/category h-11 gap-1.5 rounded-full px-3 font-normal min-[660px]:h-9"

export function RecommendationCategories({ categories, onSelect, className, moreLabel = "更多" }: RecommendationCategoriesProps) {
  const [category, setCategory] = useState<string | null>(null)
  const listId = useId()
  const selected = categories.find((item) => item.id === category)

  return <div className={className} aria-label="推荐任务">
    <CategoryChips
      categories={categories}
      category={category}
      listId={listId}
      moreLabel={moreLabel}
      onSelect={(id) => setCategory(category === id ? null : id)}
    />
    <div id={listId}>
      {selected && <div key={selected.id} role="region" aria-label={`${selected.label}推荐指令`} className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-2 motion-safe:duration-200 motion-safe:ease-out motion-reduce:animate-none">
        <RecommendationList
          className="mt-5 max-[659px]:[&_button]:min-h-11 max-[659px]:[&_button>span.flex-1]:whitespace-normal"
          items={selected.items}
          arrowDirection="up-left"
          onSelect={(item) => onSelect(item, selected)}
        />
      </div>}
    </div>
  </div>
}

type CategoryChipsProps = {
  categories: readonly RecommendationCategory[]
  category: string | null
  listId: string
  moreLabel: string
  onSelect: (id: string) => void
}

function CategoryChips({ categories, category, listId, moreLabel, onSelect }: CategoryChipsProps) {
  const rowRef = useRef<HTMLDivElement>(null)
  const measureRef = useRef<HTMLDivElement>(null)
  const [count, setCount] = useState(categories.length)

  useLayoutEffect(() => {
    const row = rowRef.current
    const measure = measureRef.current
    if (!row || !measure) return
    const update = () => {
      const widths = Array.from(measure.children, (element) => element.getBoundingClientRect().width)
      const chips = widths.slice(0, -1)
      const gap = parseFloat(getComputedStyle(row).columnGap)
      const available = row.getBoundingClientRect().width
      if (chips.reduce((sum, width) => sum + width, 0) + (chips.length - 1) * gap <= available) {
        setCount(chips.length)
        return
      }
      // 只有整行放不下时，才给最后一个测量按钮（更多）预留空间。
      let used = widths[widths.length - 1]
      let fit = 0
      for (const width of chips) {
        if (used + width + gap > available) break
        used += width + gap
        fit++
      }
      setCount(fit)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(row)
    observer.observe(measure)
    return () => observer.disconnect()
  }, [categories, moreLabel])

  const chip = (item: RecommendationCategory, measuring = false) => {
    const Icon = item.icon
    const active = category === item.id
    return <Button key={item.id} variant={active ? "selected" : "outline"} className={categoryClass} aria-pressed={active} aria-expanded={active} aria-controls={measuring ? undefined : listId} onClick={() => onSelect(item.id)}>
      <span className="relative size-4 shrink-0">
        <Icon aria-hidden="true" className={active ? "size-4 group-hover/category:invisible group-focus-visible/category:invisible" : "size-4"} />
        {active && <X aria-hidden="true" className="invisible absolute inset-0 size-4 group-hover/category:visible group-focus-visible/category:visible" />}
      </span>
      {item.label}
    </Button>
  }
  const hidden = categories.slice(count)
  const hiddenSelected = hidden.some((item) => item.id === category)

  return <div className="relative">
    <div aria-hidden="true" inert className="pointer-events-none invisible absolute inset-0 overflow-hidden">
      <div ref={measureRef} className="flex w-max gap-2">
        {categories.map((item) => chip(item, true))}
        <Button variant="outline" className={categoryClass}>{moreLabel}<ChevronDown className="size-4" /></Button>
      </div>
    </div>
    <div ref={rowRef} className="flex min-w-0 flex-nowrap justify-center gap-2" role="group" aria-label="推荐指令分类">
      {categories.slice(0, count).map((item) => chip(item))}
      {hidden.length > 0 && <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant={hiddenSelected ? "selected" : "outline"} className={categoryClass} />}>
          {moreLabel}<ChevronDown className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" side="bottom" className="w-max max-w-(--available-width)">
          {hidden.map((item) => {
            const Icon = item.icon
            return <DropdownMenuItem key={item.id} onClick={() => onSelect(item.id)}>
              <Icon aria-hidden="true" />{item.label}{item.id === category && <span className="ml-auto shrink-0 text-xs text-muted-foreground">已选</span>}
            </DropdownMenuItem>
          })}
        </DropdownMenuContent>
      </DropdownMenu>}
    </div>
  </div>
}
