import { format } from "date-fns"
import { zhCN } from "date-fns/locale"
import type { DateRange } from "react-day-picker"

import { Calendar } from "@/components/ui/calendar"

type DateRangeCalendarProps = {
  range?: DateRange
  onChange: (value: { start: string; end: string }) => void
}

// 首次异步挂载时，Popover 可能已把焦点交给弹层本身。只在焦点仍留在这里时补上默认聚焦。
function restoreCalendarFocus(node: HTMLDivElement | null) {
  if (node && document.activeElement === node.parentElement) {
    node.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus({ preventScroll: true })
  }
}

export default function DateRangeCalendar({ range, onChange }: DateRangeCalendarProps) {
  return (
    <div ref={restoreCalendarFocus}>
      <Calendar
        mode="range"
        defaultMonth={range?.from}
        selected={range}
        onSelect={(nextRange) => {
          onChange({
            start: nextRange?.from ? format(nextRange.from, "yyyy-MM-dd") : "",
            end: nextRange?.to ? format(nextRange.to, "yyyy-MM-dd") : "",
          })
        }}
        locale={zhCN}
        numberOfMonths={2}
      />
    </div>
  )
}
