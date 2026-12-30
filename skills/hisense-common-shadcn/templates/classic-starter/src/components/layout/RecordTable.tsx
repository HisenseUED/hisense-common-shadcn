import type { ComponentProps, ReactNode } from "react"
import { Table, TableBody, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"

export const recordTableFrame = "overflow-hidden rounded-xl border bg-card"

export function RecordTable({ header, children, className, ...props }: ComponentProps<typeof Table> & { header: ReactNode }) {
  return (
    <Table {...props} className={cn("border-separate border-spacing-0 [&_tr]:border-b-0 [&_td]:h-10 [&_td]:py-1.5", className)}>
      {/* Keep the header opaque when rows scroll under it, including frozen columns. */}
      <TableHeader className="sticky top-0 z-20 bg-card [&_th]:border-b [&_th]:bg-card [&_th]:bg-[linear-gradient(var(--muted),var(--muted))]">
        <TableRow className="hover:bg-transparent">{header}</TableRow>
      </TableHeader>
      <TableBody className="[&_tr:not(:last-child)_td]:border-b">{children}</TableBody>
    </Table>
  )
}
