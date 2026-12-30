import { format } from "date-fns"
import { zhCN } from "date-fns/locale"
import { CalendarDays } from "lucide-react"
import type { ComponentProps } from "react"
import type { DateRange } from "react-day-picker"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

type DatePickerProps = Pick<ComponentProps<typeof Button>, "id" | "ref" | "onBlur" | "disabled" | "aria-invalid" | "aria-describedby"> & {
  placeholder: string
  calendarProps?: Pick<ComponentProps<typeof Calendar>, "captionLayout" | "startMonth" | "endMonth" | "disabled">
} & (
  | { mode: "single"; value: Date | null; onChange: (value: Date | null) => void }
  | { mode: "range"; value: DateRange | null; onChange: (value: DateRange | null) => void }
)

function formatRange(range: DateRange | null) {
  if (!range?.from) return null
  const start = format(range.from, "yyyy/M/d")
  const end = range.to ? format(range.to, "yyyy/M/d") : "请选择结束日期"
  return `${start} — ${end}`
}

export function DatePicker({ placeholder, calendarProps, ...props }: DatePickerProps) {
  const { id, ref, onBlur, disabled, value, mode } = props
  const text = mode === "single"
    ? value && format(value, "yyyy 年 M 月 d 日", { locale: zhCN })
    : formatRange(value)

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            id={id}
            ref={ref}
            onBlur={onBlur}
            disabled={disabled}
            aria-invalid={props["aria-invalid"]}
            aria-describedby={props["aria-describedby"]}
            type="button"
            variant="outline"
            data-empty={!text}
            className="w-full justify-start text-left font-normal data-[empty=true]:text-muted-foreground"
          />
        }
      >
        <CalendarDays aria-hidden="true" />
        <span className="truncate">{text || placeholder}</span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        {mode === "single" ? (
          <Calendar
            {...calendarProps}
            mode="single"
            locale={zhCN}
            defaultMonth={value ?? undefined}
            selected={value ?? undefined}
            onSelect={(date) => props.onChange(date ?? null)}
          />
        ) : (
          <Calendar
            {...calendarProps}
            mode="range"
            locale={zhCN}
            defaultMonth={value?.from}
            selected={value ?? undefined}
            onSelect={(range) => props.onChange(range?.from ? range : null)}
          />
        )}
      </PopoverContent>
    </Popover>
  )
}
