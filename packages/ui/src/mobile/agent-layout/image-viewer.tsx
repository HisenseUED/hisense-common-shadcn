import { useState } from "react"
import { Minus, Plus, RotateCw } from "lucide-react"

import { MediaViewer, ViewerAction } from "./media-viewer"
import type { ImageView } from "./panel-types"

const ZOOM_STEPS = [0.5, 0.75, 1, 1.5, 2, 3]

export function ImageViewer({ onClose, view }: { onClose: () => void; view: ImageView }) {
  const [zoomIndex, setZoomIndex] = useState(2)
  const [rotation, setRotation] = useState(0)
  const [aspectRatio, setAspectRatio] = useState(1)
  const quarterTurn = rotation % 180 !== 0
  const zoom = ZOOM_STEPS[zoomIndex]
  const displayedRatio = quarterTurn ? 1 / aspectRatio : aspectRatio
  const zoomOut = () => setZoomIndex((index) => Math.max(0, index - 1))
  const zoomIn = () => setZoomIndex((index) => Math.min(ZOOM_STEPS.length - 1, index + 1))

  return <MediaViewer
    {...view}
    onClose={onClose}
    onKeyDown={(event) => {
      if (event.key === "+" || event.key === "=") zoomIn()
      if (event.key === "-") zoomOut()
    }}
    tools={<>
      <ViewerAction label="缩小" disabled={zoomIndex === 0} onClick={zoomOut}><Minus className="size-6" /></ViewerAction>
      <ViewerAction label="重置缩放" onClick={() => setZoomIndex(2)}>{Math.round(zoom * 100)}%</ViewerAction>
      <ViewerAction label="放大" disabled={zoomIndex === ZOOM_STEPS.length - 1} onClick={zoomIn}><Plus className="size-6" /></ViewerAction>
      <ViewerAction label="旋转" onClick={() => setRotation((angle) => (angle + 90) % 360)}><RotateCw className="size-6" /></ViewerAction>
    </>}
  >
    <div className="absolute inset-0 flex overflow-auto overscroll-contain">
      <div
        className="relative m-auto shrink-0 overflow-hidden"
        style={{
          width: `calc(min(100cqw, 100cqh * ${displayedRatio}) * ${zoom})`,
          aspectRatio: displayedRatio,
        }}
      >
        <img
          src={view.src}
          alt={view.alt ?? view.title}
          draggable={false}
          className="absolute top-1/2 left-1/2 max-w-none select-none object-contain"
          onLoad={({ currentTarget }) => {
            if (currentTarget.naturalHeight) setAspectRatio(currentTarget.naturalWidth / currentTarget.naturalHeight)
          }}
          style={{
            width: quarterTurn ? `${displayedRatio ** -1 * 100}%` : "100%",
            height: quarterTurn ? `${displayedRatio * 100}%` : "100%",
            transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
          }}
        />
      </div>
    </div>
  </MediaViewer>
}
