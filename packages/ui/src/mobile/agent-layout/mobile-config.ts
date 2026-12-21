import type { AppConfig } from "@/agent-ui/immersive/contracts"

export type MobileAppConfig = AppConfig & {
  hostPreview: { enabled: boolean }
  onMoreExperts?: () => void
}
