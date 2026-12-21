import { MediaViewer } from "./media-viewer"
import type { VideoView } from "./panel-types"

export function VideoPlayer({ view, onClose }: { view: VideoView; onClose: () => void }) {
  return (
    <MediaViewer {...view} onClose={onClose}>
      <video
        className="absolute inset-0 size-full bg-black object-contain"
        aria-label={view.title}
        src={view.src}
        poster={view.poster}
        controls
        controlsList="nodownload"
        playsInline
        preload="metadata"
      />
    </MediaViewer>
  )
}
