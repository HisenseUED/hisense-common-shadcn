import type { MobileAppConfig } from "./mobile-config"
import { NavAttentionContext } from "./mobile-header"
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { SidebarProvider } from "@/components/ui/sidebar"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { ArtifactPanel, ImageViewer, MediaFallback } from "./lazy-artifacts"
import { ChatWorkspace } from "./chat-workspace"
import type { Conversation } from "./sidebar"
import { matchTrigger } from "@/agent-ui/script-engine/match"
import type { ImmersiveAgentAppProps, ImmersiveConversationMeta, ImmersiveConversationScene, MessageAttachment } from "@/agent-ui/immersive/contracts"
import { splitSentContext } from "./message-context"
import { usePreloadMarkdown } from "./use-preload-markdown"
import { embeddedInHost, HOST_BACK, isHostBridgeMessage, readStoredDarkMode, reportBackState, reportTabBar, THEME } from "@/preview/host-bridge"
import { type ArtifactTarget, type MediaView, type PanelView } from "./panel-types"
import { rem } from "@/lib/design-scale"

const AgentSidebar = lazy(() => import("./sidebar").then(({ AgentSidebar }) => ({ default: AgentSidebar })))
const VideoPlayer = lazy(() => import("./video-player").then(({ VideoPlayer }) => ({ default: VideoPlayer })))

/**
 * 审批态由场景末轮派生：末轮 `awaitingApproval` 即为「待批准」。
 * 只有末轮生效，因为待批准会阻断新指令；写在中间轮的 `awaitingApproval` 属于数据错误（由 check-scripts 拦截）。
 * 会话 meta 里显式给出的 approved/rejected 优先，用于表达"已决策完成"的历史会话。
 */
function deriveApprovalStatus(scene: ImmersiveConversationScene | undefined, explicit?: "pending" | "approved" | "rejected") {
  if (explicit) return explicit
  return scene?.turns.at(-1)?.awaitingApproval ? ("pending" as const) : undefined
}

/**
 * 新对话的自然语言入口：先按 trigger 命中预写场景，未命中才回退到 createDraftScene。
 * 命中时把首轮用户消息替换成用户**实际输入**（含其真实附件），后续轮保持剧本——
 * 否则用户会看到一段自己没说过的话，像是发错了对话。
 * 场景 id 需要换成新的，避免与侧栏已有会话的 scene id 冲突。
 */
function resolveSceneForInput(content: string, scenes: readonly ImmersiveConversationScene[], attachments?: MessageAttachment[]): ImmersiveConversationScene | null {
  const matched = matchTrigger(content, scenes)
  if (!matched?.turns.length) return null
  const [first, ...rest] = matched.turns
  return {
    ...matched,
    id: `${matched.id}-${Date.now()}`,
    turns: [{ ...first, user: { ...first.user, content, attachments: attachments?.length ? attachments : first.user.attachments } }, ...rest],
  }
}

/** 移动端壳层提供给工作台首页的操作：打开共用会话抽屉、进入 Agent 模式新对话页。 */
export type HomePageActions = {
  openSidebar: () => void
  startNewConversation: (draft?: string) => void
  /** 有需要用户关注的会话：待回复、待批准，或已完成但尚未查看（与侧栏状态口径一致） */
  hasAttention: boolean
}

type AgentShellProps = Omit<ImmersiveAgentAppProps, "config"> & {
  config: MobileAppConfig
  /**
   * 移动端扩展：工作台首页与 Agent 模式是两个独立页面，但共用同一个会话抽屉。
   * 提供后默认先显示首页；从抽屉点「新对话」或某条会话进入 Agent 模式；宿主 header 的返回按钮逐层返回到首页。
   */
  renderHome?: (actions: HomePageActions) => ReactNode
}

export function AgentShell({ config, scenes, initialPinnedConversations = [], initialConversations = [], createDraftScene, renderHome }: AgentShellProps) {
  usePreloadMarkdown()
  const createNextScene: typeof createDraftScene = (content, expert, attachments) => {
    const matched = resolveSceneForInput(content, scenes, attachments)
    if (!matched) return createDraftScene(content, expert, attachments)
    if (!expert) return matched
    const [first, ...rest] = matched.turns
    return { ...matched, turns: [{ ...first, expert }, ...rest] }
  }
  const scenesById = Object.fromEntries(scenes.map((scene) => [scene.id, scene]))
  const withDerivedApproval = (item: ImmersiveConversationMeta): Conversation => {
    const scene = scenesById[item.id]
    return { ...item, scene, approvalStatus: deriveApprovalStatus(scene, item.approvalStatus) }
  }
  const [newDraft, setNewDraft] = useState("")
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null)
  const [pinnedConversations, setPinnedConversations] = useState<Conversation[]>(() => initialPinnedConversations.map(withDerivedApproval))
  const [conversations, setConversations] = useState<Conversation[]>(() => initialConversations.map(withDerivedApproval))
  const [renamingConversation, setRenamingConversation] = useState<Conversation | null>(null)
  const [deletingConversation, setDeletingConversation] = useState<Conversation | null>(null)
  const [renameTitle, setRenameTitle] = useState("")
  const [readConversationIds, setReadConversationIds] = useState<Set<string>>(() => new Set())
  const [darkMode, setDarkMode] = useState(readStoredDarkMode)
  // 移动端：在宿主壳内时主题由宿主 header 控制，产品只跟随（ADR 0010）
  const hostControlsTheme = embeddedInHost()
  const [homeVisible, setHomeVisible] = useState(Boolean(renderHome))
  const [sidebarDrawerOpen, setSidebarDrawerOpen] = useState(false)
  const [panelView, setPanelView] = useState<PanelView | null>(null)
  const [mediaView, setMediaView] = useState<MediaView | null>(null)
  const [panelVisible, setPanelVisible] = useState(false)
  const drawerTouchStart = useRef<number | null>(null)
  const panelCloseTimer = useRef<ReturnType<typeof window.setTimeout> | null>(null)

  const panelOpen = Boolean(panelView)
  const sidebarConversationId = homeVisible ? null : activeConversation?.id ?? null

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode)
    window.localStorage.setItem("theme", darkMode ? "dark" : "light")
  }, [darkMode])

  useEffect(() => () => {
    if (panelCloseTimer.current !== null) window.clearTimeout(panelCloseTimer.current)
  }, [])

  const cancelPanelClose = () => {
    if (panelCloseTimer.current === null) return
    window.clearTimeout(panelCloseTimer.current)
    panelCloseTimer.current = null
  }

  const changePinnedState = (conversation: Conversation, pinned: boolean) => {
    if (pinned) {
      setConversations((items) => items.filter((item) => item.id !== conversation.id))
      setPinnedConversations((items) => [conversation, ...items])
      toast.success("对话已置顶")
    } else {
      setPinnedConversations((items) => items.filter((item) => item.id !== conversation.id))
      setConversations((items) => [conversation, ...items])
      toast.success("已取消置顶")
    }
  }

  const deleteConversation = () => {
    if (!deletingConversation) return
    const id = deletingConversation.id
    setPinnedConversations((items) => items.filter((item) => item.id !== id))
    setConversations((items) => items.filter((item) => item.id !== id))
    setReadConversationIds((ids) => {
      const next = new Set(ids)
      next.delete(id)
      return next
    })
    if (activeConversation?.id === id) openConversation(null)
    setDeletingConversation(null)
    toast.success("对话已删除")
  }
  const startRenaming = (conversation: Conversation) => {
    setRenamingConversation(conversation)
    setRenameTitle(conversation.title)
  }

  const saveRenamedConversation = () => {
    const title = renameTitle.trim()
    if (!renamingConversation || !title) return
    const rename = (items: Conversation[]) => items.map((item) => item.id === renamingConversation.id ? { ...item, title } : item)
    setPinnedConversations(rename)
    setConversations(rename)
    setActiveConversation((current) => current?.id === renamingConversation.id ? { ...current, title } : current)
    setRenamingConversation(null)
    toast.success("标题已修改")
  }

  const activeConversationPinned = Boolean(activeConversation && pinnedConversations.some((item) => item.id === activeConversation.id))

  const updateApprovalStatus = (conversation: Conversation, approvalStatus: "approved" | "rejected") => {
    const update = (items: Conversation[]) => items.map((item) => item.id === conversation.id ? { ...item, approvalStatus } : item)
    setPinnedConversations(update)
    setConversations(update)
    setActiveConversation((current) => current?.id === conversation.id ? { ...current, approvalStatus } : current)
  }

  /** 执行 Badge 的统一入口：图片走蒙层查看器，其余产物进独立面板容器 */
  const openArtifact = (target: ArtifactTarget) => {
    if (target.type === "image" || target.type === "video") setMediaView(target)
    else openPanel(target)
  }

  const openPanel = (view: PanelView) => {
    cancelPanelClose()
    setPanelVisible(true)
    setPanelView(view)
  }

  const closePanel = (immediate = false) => {
    cancelPanelClose()
    setPanelVisible(false)
    const clearPanel = () => {
      setPanelView(null)
      panelCloseTimer.current = null
    }
    if (immediate) {
      clearPanel()
      return
    }
    // 保留现有容器直到 CSS 收起动画结束，避免布局和内容瞬间消失。
    panelCloseTimer.current = window.setTimeout(clearPanel, 200)
  }

  /**
   * 切换对话的唯一入口：独立面板的内容只属于某个对话，
   * 因此换对话或回到新对话页时必须收起面板，避免残留上一个对话的产物。
   */
  const openConversation = (conversation: Conversation | null, draft = "") => {
    setHomeVisible(false)
    setNewDraft(draft)
    setActiveConversation(conversation)
    setMediaView(null)
    closePanel(true)
    if (conversation) setReadConversationIds((ids) => new Set(ids).add(conversation.id))
  }

  const openSidebar = () => setSidebarDrawerOpen(true)
  /** 回到工作台首页：产物只属于对话，返回时一并收起。 */
  const backToHome = () => {
    setMediaView(null)
    closePanel(true)
    setHomeVisible(true)
  }
  /**
   * 宿主 header 返回：先关最上层（媒体查看器 → 制品面板 → 抽屉），再回到工作台首页或新对话页。
   * 启动页本身没有可返回层级，交给宿主处理。
   */
  const canGoBack = Boolean(mediaView) || panelOpen || sidebarDrawerOpen || (renderHome ? !homeVisible : Boolean(activeConversation))
  const backRef = useRef<() => void>(() => {})
  backRef.current = () => {
    if (mediaView) setMediaView(null)
    else if (panelOpen) closePanel(true)
    else if (sidebarDrawerOpen) setSidebarDrawerOpen(false)
    else if (renderHome && !homeVisible) backToHome()
    else if (!renderHome && activeConversation) openConversation(null)
  }
  useEffect(() => {
    reportBackState(canGoBack)
  }, [canGoBack, renderHome])
  // 宿主底部飞书 Tab 栏只在工作台首页显示；新对话页、对话页隐藏
  useEffect(() => {
    reportTabBar(homeVisible)
    // 宿主隐藏 Tab 栏时把 Home Indicator 叠在网页底部，Agent 页预留 34px，避免输入框被横条压住
    document.documentElement.style.setProperty("--host-bottom-inset", !homeVisible && embeddedInHost() ? rem(34) : "0px")
  }, [homeVisible, renderHome])
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!isHostBridgeMessage(event) || event.source !== window.parent) return
      if (event.data.type === HOST_BACK) backRef.current()
      if (event.data.type === THEME) setDarkMode(event.data.dark)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented && !document.querySelector('[role="dialog"], [role="menu"]')) backRef.current()
    }
    window.addEventListener("message", onMessage)
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener("message", onMessage)
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [])
  const hasAttention = [...pinnedConversations, ...conversations].some((item) =>
    item.waitingForReply || item.approvalStatus === "pending" || Boolean(item.unread && !readConversationIds.has(item.id)),
  )
  return (
    <>
    <NavAttentionContext value={hasAttention}>
    <TooltipProvider delay={150}>
      <SidebarProvider
        className="mx-auto h-dvh min-h-0 min-w-0 max-w-(--mobile-design-width) overflow-hidden bg-background-mobile"
      >
        <main className="relative flex h-full w-full overflow-hidden">
        <div className="flex min-w-0 flex-1" inert={sidebarDrawerOpen || panelOpen || Boolean(mediaView)}>
          {homeVisible && renderHome ? (
            <div className="min-w-0 flex-1 overflow-y-auto">
              {renderHome({ openSidebar, startNewConversation: (draft) => openConversation(null, draft), hasAttention })}
            </div>
          ) : (
          <ChatWorkspace
            config={config}
            initialDraft={newDraft}
            createDraftScene={createNextScene}
            onSceneChange={(conversation, scene) => {
              const updated = { scene, approvalStatus: deriveApprovalStatus(scene) }
              const update = (items: Conversation[]) => items.map((item) => item.id === conversation.id ? { ...item, ...updated } : item)
              setConversations(update)
              setPinnedConversations(update)
              setActiveConversation((current) => current?.id === conversation.id ? { ...current, ...updated } : current)
            }}
            onDelete={setDeletingConversation}
            activeConversation={activeConversation}
            isSidebarDocked={false}
            onNewChat={() => openConversation(null)}
            onPinnedChange={changePinnedState}
            onRename={startRenaming}
            activeConversationPinned={activeConversationPinned}
            onOpenArtifact={openArtifact}
            onApprovalStatusChange={updateApprovalStatus}
            onOpenSidebar={openSidebar}
            onStartConversation={(message, context) => {
              const { attachments, content, expert } = splitSentContext(message, context)
              // 标题去掉内联标签标记，只保留可读文本
              const title = content.replace(/\[\[[^:\]]+:([^\]]+)\]\]/g, "$1").trim() || attachments[0]?.name || context[0]?.label || "新对话"
              const scene = createNextScene(content, expert, attachments)
              const newConversation: Conversation = {
                id: `draft-${Date.now()}`,
                title: title.slice(0, 36),
                initialMessage: content,
                expert,
                scene,
                approvalStatus: deriveApprovalStatus(scene),
              }
              setConversations((items) => [newConversation, ...items])
              openConversation(newConversation)
            }}
          />
          )}
        </div>

        {sidebarDrawerOpen && (
          <div
            className="absolute inset-0 z-40 flex touch-pan-y"
            inert={panelOpen || Boolean(mediaView)}
            onPointerCancel={() => { drawerTouchStart.current = null }}
            onPointerDown={(event) => {
              drawerTouchStart.current = event.clientX
            }}
            onPointerUp={(event) => {
              if (
                drawerTouchStart.current !== null &&
                event.clientX - drawerTouchStart.current < -48
              ) {
                setSidebarDrawerOpen(false)
              }
              drawerTouchStart.current = null
            }}
          >
            <Suspense fallback={<div role="status" className="grid h-full w-80 place-items-center bg-sidebar text-sm text-muted-foreground">正在加载会话列表…</div>}>
              <AgentSidebar
                config={config}
                activeConversationId={sidebarConversationId}
                darkMode={darkMode}
                drawer
                onClose={() => setSidebarDrawerOpen(false)}
                onCollapse={() => setSidebarDrawerOpen(false)}
                onDarkModeChange={setDarkMode}
                showThemeToggle={!hostControlsTheme}
                newChatActive={!homeVisible && !activeConversation}
                onNewChat={() => {
                  openConversation(null)
                  setSidebarDrawerOpen(false)
                }}
                onPinnedChange={changePinnedState}
                onDelete={setDeletingConversation}
                onRename={startRenaming}
                onSelectConversation={(conversation) => {
                  openConversation(conversation)
                  setSidebarDrawerOpen(false)
                }}
                readConversationIds={readConversationIds}
                pinnedConversations={pinnedConversations}
                conversations={conversations}
                className="w-80 [--sidebar-width:320px]"
              />
            </Suspense>
            <button
              aria-label="关闭导航遮罩"
              className="flex-1 bg-black/40 backdrop-blur-[1px]"
              onClick={() => setSidebarDrawerOpen(false)}
            />
          </div>
        )}

        {panelOpen && (
          <div
            inert={Boolean(mediaView)}
            className={cn(
              "absolute inset-0 z-50 bg-background transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none starting:translate-x-4 starting:opacity-0",
              panelVisible ? "translate-x-0 opacity-100" : "translate-x-4 opacity-0 pointer-events-none",
            )}
          >
            <ArtifactPanel view={panelView} onClose={() => closePanel()} onNavigate={openPanel} />
          </div>
        )}

        <Dialog open={Boolean(renamingConversation)} onOpenChange={(open) => { if (!open) setRenamingConversation(null) }}>
          <DialogContent showCloseButton={false} className="w-[400px] gap-5 rounded-2xl bg-card p-5 shadow-xl sm:max-w-[400px]">
            <DialogHeader className="gap-4"><DialogTitle className="text-lg font-semibold">编辑标题</DialogTitle><DialogDescription className="sr-only">修改当前对话的标题</DialogDescription></DialogHeader>
            <form className="grid gap-5" onSubmit={(event) => { event.preventDefault(); saveRenamedConversation() }}>
              <label className="grid gap-2 text-sm text-muted-foreground">请输入新标题<Input autoFocus className="h-9 bg-muted/50 text-foreground" value={renameTitle} onChange={(event) => setRenameTitle(event.target.value)} onFocus={(event) => event.currentTarget.select()} /></label>
              <DialogFooter className="m-0 flex-row justify-end border-0 bg-transparent p-0">
                <DialogClose render={<Button type="button" variant="outline" className="h-9 min-w-18" />}>取消</DialogClose>
                <Button type="submit" className="h-9 min-w-18" disabled={!renameTitle.trim()}>确认</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        <Dialog open={Boolean(deletingConversation)} onOpenChange={(open) => { if (!open) setDeletingConversation(null) }}>
          <DialogContent showCloseButton={false} className="rounded-2xl sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle>删除对话？</DialogTitle>
              <DialogDescription className="break-words">确认删除“{deletingConversation?.title}”？删除后将从本次演示的对话列表移除。</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>取消</DialogClose>
              <Button variant="destructive" onClick={deleteConversation}>删除对话</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        {/* 用 src 作为挂载 key，切换图片时自然回到默认缩放 */}
        {mediaView?.type === "image" && <ImageViewer key={mediaView.src} view={mediaView} onClose={() => setMediaView(null)} />}
        {mediaView?.type === "video" && (
          <Suspense fallback={<MediaFallback onClose={() => setMediaView(null)} />}>
            <VideoPlayer key={mediaView.src} view={mediaView} onClose={() => setMediaView(null)} />
          </Suspense>
        )}
        </main>
      </SidebarProvider>
    </TooltipProvider>
    </NavAttentionContext>
    <Toaster theme={darkMode ? "dark" : "light"} position="top-center" />
    </>
  )
}
