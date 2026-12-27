import { type ReactNode, useLayoutEffect, useRef, useState } from "react"

// This is the minimum card width needed to keep the value and badge on one line.
const MIN_CARD_WIDTH = 220
const GRID_GAP = 16
const COLUMN_CLASSES = { 1: "grid-cols-1", 2: "grid-cols-2", 4: "grid-cols-4" }

function getColumnCount(width: number): keyof typeof COLUMN_CLASSES {
  if (width >= 4 * MIN_CARD_WIDTH + 3 * GRID_GAP) return 4
  if (width >= 2 * MIN_CARD_WIDTH + GRID_GAP) return 2
  return 1
}

export function MetricGrid({ children }: { children: ReactNode }) {
  const gridRef = useRef<HTMLDivElement>(null)
  const [columnCount, setColumnCount] = useState<keyof typeof COLUMN_CLASSES>(4)

  useLayoutEffect(() => {
    const grid = gridRef.current
    if (!grid) return

    setColumnCount(getColumnCount(grid.getBoundingClientRect().width))

    const observer = new ResizeObserver(([entry]) => {
      setColumnCount(getColumnCount(entry.contentRect.width))
    })
    observer.observe(grid)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={gridRef} className={`grid gap-4 ${COLUMN_CLASSES[columnCount]}`}>
      {children}
    </div>
  )
}
