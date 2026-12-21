import { useState } from "react"

import { ConversationSurface, type ProductBlockAction } from "@/agent-ui/conversation"
import { type AppConfig, type ArtifactTarget, type ConversationScene, type ImmersiveConversationTurn, type ImmersiveDraftSceneFactory, type ProductIdentity, type WelcomeExpert } from "@/agent-ui/immersive/contracts"
import type { ComposerInputController, ComposerSendHandler } from "./composer"
import { MobileComposer } from "./mobile-composer"
import { ConversationFlow, type ProductBlockRenderer } from "./conversation-flow"
import { useDemoPlayback } from "./use-demo-playback"
import { splitSentContext } from "./message-context"

export type ConversationSectionProps = {
  /** 追问时生成新一轮场景（与桌面一致：命中剧本或生成任务需求记录） */
  createDraftScene: ImmersiveDraftSceneFactory
  /** 追问后把完整场景回写给壳层，切换会话再回来不丢轮次 */
  onSceneChange?: (scene: ConversationScene) => void
  input?: ComposerInputController
  sending?: boolean
  /** Host owns scene/messages when provided; false/rejection preserves input. */
  onSend?: ComposerSendHandler
  approvalStatus?: "pending" | "approved" | "rejected"
  /** PC Composer 参数，移动端 Composer 不使用，保留以兼容公共接口 */
  composerExpertOptions?: readonly string[]
  composerExpertVisualKeys?: Readonly<Record<string, WelcomeExpert['visualKey']>>
  experts: readonly WelcomeExpert[]
  onMoreExperts?: () => void
  identity: ProductIdentity
  initialDraft?: string
  onApprovalDecision?: (status: "approved" | "rejected") => void
  onOpenArtifact: (target: ArtifactTarget) => void
  onProductBlockAction?: (action: ProductBlockAction) => void
  renderProductBlock?: ProductBlockRenderer
  scene: ConversationScene
  /** PC Composer 参数，移动端 Composer 不使用，保留以兼容公共接口 */
  showConnectorSelect?: boolean
}

/**
 * Agent 与 Copilot 共同使用的完整对话 section。
 * 它统一 rich Flow、rich Composer、消息追加、滚动与 footer；形态壳层只负责 Header、容器和 artifact adapter。
 */
export function ConversationSection({
  createDraftScene,
  onSceneChange,
  input,
  sending,
  onSend,
  approvalStatus,
  experts,
  onMoreExperts,
  identity,
  initialDraft = "",
  onApprovalDecision,
  onOpenArtifact,
  onProductBlockAction,
  renderProductBlock,
  scene,
}: ConversationSectionProps) {
  const [composerDraft, setComposerDraft] = useState(initialDraft)
  const [composerExpert, setComposerExpert] = useState<string | null>(null)
  const draft = input ? input.value.draft : composerDraft
  const setDraft = (value: string) => input ? input.onChange((previous) => ({ ...previous, draft: value })) : setComposerDraft(value)
  const expert = input ? input.value.expert : composerExpert
  const setExpert = (value: string | null) => input ? input.onChange((previous) => ({ ...previous, expert: value })) : setComposerExpert(value)
  const [currentScene, setCurrentScene] = useState(scene)
  const { scene: playbackScene, running } = useDemoPlayback(currentScene)
  const awaitingApproval = approvalStatus === "pending"
  const sendMessage = (content: string, expert?: string, attachments?: ImmersiveConversationTurn["user"]["attachments"]) => {
    if (awaitingApproval || running) return
    const next = createDraftScene(content, expert, attachments)
    const priorTurns = currentScene.turns.map((turn, index) =>
      index === currentScene.turns.length - 1 && turn.awaitingApproval && approvalStatus
        ? { ...turn, approvalDecision: approvalStatus }
        : turn,
    )
    const newTurns = next.turns.map((turn) => ({ ...turn, id: `${next.id}-${turn.id}` }))
    const updated = { ...currentScene, id: next.id, turns: [...priorTurns, ...newTurns] }
    setCurrentScene(updated)
    onSceneChange?.(updated)
  }

  const handleProductBlockAction = (action: ProductBlockAction) => {
    if (action.type === "follow-up-select") {
      if (input) input.onChange(previous => ({ ...previous, draft: action.content }))
      else setComposerDraft(action.content)
    }
    if (action.type === "confirm-decision" && awaitingApproval) {
      if (action.decision === "confirm") onApprovalDecision?.("approved")
      if (action.decision === "cancel") onApprovalDecision?.("rejected")
    }
    onProductBlockAction?.(action)
  }

  const guardedRenderer = renderProductBlock
    ? ((block: Parameters<NonNullable<AppConfig["renderProductBlock"]>>[0], context: Parameters<NonNullable<AppConfig["renderProductBlock"]>>[1]) => {
        if (block.type === "follow-up-suggestions" && !context.isLatestTurn) return null
        return renderProductBlock(block, context)
      })
    : undefined

  return (
    <ConversationSurface
      scrollKey={`${currentScene.id}-${playbackScene.turns.at(-1)?.execution.status}`}
      // 移动端设计稿隐藏「以上内容由AI生成」
      disclaimer={false}
      scrollButtonTitle={false}
      footer={
        <>

        <MobileComposer
          experts={experts}
          onMoreExperts={onMoreExperts}
          sending={sending}
          disabled={awaitingApproval || running}
          placeholder={running ? "正在执行，请稍候" : undefined}
          showRecommendations={false}
          draft={draft}
          onDraftChange={setDraft}
          selectedExpert={expert}
          onSelectedExpertChange={setExpert}
          onSend={(message, context) => {
            if (onSend) return onSend(message, context)
            const { content, attachments, expert: sentExpert } = splitSentContext(message, context)
            sendMessage(content, sentExpert, attachments)
            setDraft("")
          }}
        />
        </>
      }
    >
      <p className="sr-only" role="status" aria-live="polite">{playbackScene.turns.at(-1)?.execution.summary}</p>
      <div role="log" aria-label="对话记录" aria-live="polite" aria-busy={running}>
      <ConversationFlow
        key={`${currentScene.id}-${running}`}
        approvalStatus={approvalStatus}
        scene={playbackScene}
        identity={identity}
        experts={experts}
        renderProductBlock={guardedRenderer}
        onProductBlockAction={handleProductBlockAction}
        onOpenArtifact={onOpenArtifact}
        onRegenerate={(turn) => sendMessage(turn.user.content, turn.expert, turn.user.attachments)}
        regenerateDisabled={awaitingApproval || running}
      />
      </div>
    </ConversationSurface>
  )
}
