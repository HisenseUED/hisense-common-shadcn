import type { MobileAppConfig } from "./mobile-config"
import { lazy, Suspense } from "react"
import type { Conversation } from "./sidebar"
import type { ContextItem } from "./composer"
import type { ArtifactTarget } from "@/agent-ui/immersive/contracts"

const ConversationPage = lazy(() => import("./conversation-page").then(({ ConversationPage }) => ({ default: ConversationPage })))
const NewConversationPage = lazy(() => import("./new-conversation-page").then(({ NewConversationPage }) => ({ default: NewConversationPage })))

type ChatWorkspaceProps = {
  initialDraft: string
  config: MobileAppConfig
  createDraftScene: import("@/agent-ui/immersive/contracts").ImmersiveDraftSceneFactory
  onSceneChange: (conversation: Conversation, scene: NonNullable<Conversation["scene"]>) => void
  onDelete: (conversation: Conversation) => void
  activeConversation: Conversation | null
  activeConversationPinned: boolean
  isSidebarDocked: boolean
  onNewChat: () => void
  onPinnedChange: (conversation: Conversation, pinned: boolean) => void
  onRename: (conversation: Conversation) => void
  onOpenArtifact: (target: ArtifactTarget) => void
  onApprovalStatusChange: (conversation: Conversation, status: "approved" | "rejected") => void
  onOpenSidebar: () => void
  onStartConversation: (message: string, context: ContextItem[]) => void
}

export function ChatWorkspace({
  config,
  initialDraft,
  createDraftScene,
  onSceneChange,
  onDelete,
  activeConversation,
  activeConversationPinned,
  isSidebarDocked,
  onNewChat,
  onPinnedChange,
  onRename,
  onOpenArtifact,
  onApprovalStatusChange,
  onOpenSidebar,
  onStartConversation,
}: ChatWorkspaceProps) {
  return (
    <section className="flex min-w-0 flex-1 flex-col bg-background pb-[max(var(--host-bottom-inset,0px),env(safe-area-inset-bottom))]">
      <Suspense fallback={<div role="status" className="grid flex-1 place-items-center text-sm text-muted-foreground">正在加载对话…</div>}>
        {activeConversation ? (
          <ConversationPage
            config={config}
            createDraftScene={createDraftScene}
            onSceneChange={onSceneChange}
            onDelete={onDelete}
            conversation={activeConversation}
            pinned={activeConversationPinned}
            isSidebarDocked={isSidebarDocked}
            onNewChat={onNewChat}
            onOpenSidebar={onOpenSidebar}
            onOpenArtifact={onOpenArtifact}
            onApprovalStatusChange={onApprovalStatusChange}
            onPinnedChange={onPinnedChange}
            onRename={onRename}
          />
        ) : (
          <NewConversationPage
            initialDraft={initialDraft}
            config={config}
            isSidebarDocked={isSidebarDocked}
            onOpenSidebar={onOpenSidebar}
            onStartConversation={onStartConversation}
          />
        )}
      </Suspense>
    </section>
  )
}
