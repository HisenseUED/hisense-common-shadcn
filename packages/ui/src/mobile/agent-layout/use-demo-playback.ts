import { useEffect, useState } from "react"
import type { ConversationScene, ExecutionStepData } from "@/agent-ui/immersive/contracts"

const completedScenes = new Set<string>()

function stageStep(step: ExecutionStepData, index: number, progress: number): ExecutionStepData {
  if (index < progress) return { ...step, status: "completed" }
  return {
    ...step,
    status: index === progress ? "running" : "pending",
    actions: undefined,
    detail: undefined,
    reasoning: undefined,
  }
}

/** 历史对话直接完整显示，新对话按执行步骤播放最后一轮。 */
export function useDemoPlayback(scene: ConversationScene) {
  const lastTurn = scene.turns.at(-1)
  const execution = lastTurn?.execution
  const steps = execution ? [...execution.steps, ...(execution.tasks?.flatMap(task => task.steps) ?? [])] : []
  const total = steps.length
  const animate = /-\d{13}$/.test(scene.id) && !completedScenes.has(scene.id)
  const [state, setState] = useState({ id: scene.id, progress: animate ? 0 : total })
  const progress = state.id === scene.id ? state.progress : (animate ? 0 : total)

  useEffect(() => {
    if (progress >= total) {
      completedScenes.add(scene.id)
      return
    }
    if (!animate) return
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 800
    const timer = window.setTimeout(() => setState({ id: scene.id, progress: progress + 1 }), delay)
    return () => window.clearTimeout(timer)
  }, [animate, progress, total, scene.id])

  if (!lastTurn || !execution || !animate || progress >= total) return { scene, running: false }

  let offset = execution.steps.length
  const tasks = execution.tasks?.flatMap((task) => {
    const start = offset
    offset += task.steps.length
    if (start > progress) return []
    if (offset <= progress) return [task]
    return [{
      ...task,
      status: "running" as const,
      summary: steps[progress].title,
      steps: task.steps.map((step, index) => stageStep(step, start + index, progress)),
    }]
  })
  return {
    running: true,
    scene: {
      ...scene,
      turns: [...scene.turns.slice(0, -1), {
        ...lastTurn,
        assistant: undefined,
        productBlock: undefined,
        execution: {
          ...execution,
          status: "running",
          summary: steps[progress].title,
          duration: undefined,
          tasks,
          steps: execution.steps.map((step, index) => stageStep(step, index, progress)),
        },
      }],
    } satisfies ConversationScene,
  }
}
