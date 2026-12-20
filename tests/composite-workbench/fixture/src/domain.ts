import type { ContextItem, ComposerInputState } from '@/components/agent-layout/composer'
import type { ConversationScene, ArtifactTarget, ExecutionData } from '@/agent-ui/immersive/contracts'
export type Page = 'home' | 'business' | 'professional'
export type Quote = { taskId: string; objectId: string; version: number; text: string }
export type Task = {
  id: string; conversationId: string; source: Page; objectId: string; condition: string
  input: ComposerInputState; sentContext: ContextItem[]; messages: string[]
  phase: 'draft' | 'running' | 'completed' | 'pending' | 'approved' | 'rejected'
  progress: number; executionCount: number; applyCount: number; version: number; report: string
  quoteHistory: Quote[]; quote: Quote | null; proposal: { baseVersion: number; text: string } | null
  notice: string
}
export const originalReport = '团队结构保持稳定，建议继续观察关键岗位的薪酬竞争力。'
export function newTask(id: string, source: Page, objectId: string, condition: string): Task {
  return { id, conversationId: `conversation-${id}`, source, objectId, condition, input: { draft: '', expert: '数据分析专家', uploads: [], connectors: [] }, sentContext: [], messages: [], phase: 'draft', progress: 0, executionCount: 0, applyCount: 0, version: 1, report: originalReport, quoteHistory: [], quote: null, proposal: null, notice: '' }
}
export const steps = ['读取分析条件', '对比样本', '生成报告']
export function reportTarget(task: Task): ArtifactTarget {
  return { type: 'file-preview', title: `${task.objectId}分析报告`, fileName: `${task.id}.md`, content: `# 分析报告\n\n对象：${task.objectId}；条件：${task.condition}；版本：${task.version}\n\n${task.report}` }
}
export function taskScene(task: Task): ConversationScene {
  const execution: ExecutionData = { status: task.phase === 'running' ? 'running' : 'completed', summary: task.phase === 'running' ? '正在分析' : '分析已完成', flat: false, steps: steps.map((title, index) => ({ id: `${task.id}-step-${index}`, title, status: task.phase === 'running' ? (index < task.progress ? 'completed' : index === task.progress ? 'running' : 'pending') : 'completed' })) }
  return { id: task.conversationId, turns: task.messages.map((message, index) => ({
    id: `${task.id}-turn-${index}`, user: { content: message, timestamp: '11月02日 09:00', attachments: index === 0 ? task.sentContext.filter(item => item.type === 'upload').map(item => ({ id: item.id, name: item.label, size: item.size ?? 0, target: item.target })) : [] },
    expert: task.input.expert ?? undefined, execution,
    assistant: { content: index === 0 ? (task.phase === 'running' ? '正在按当前对象与条件执行分析。' : `已完成 ${task.objectId} 分析，条件为 ${task.condition}。请查看报告。`) : '已生成修改建议；确认应用后才会更新报告。', timestamp: '11月02日 09:01', ...(index === 0 && task.phase !== 'running' ? { attachments: [{ id: `${task.id}-report`, name: '分析报告.md', size: task.report.length, target: reportTarget(task) }] } : {}) },
    ...(index === task.messages.length - 1 && task.phase === 'pending' ? {
      awaitingApproval: true,
      productBlock: { id: `${task.id}-approval-${index}`, type: 'confirm-card', data: { riskLevel: 'high', question: '是否应用这份修改建议？', fields: [{ key: 'object', label: '对象', value: task.objectId }, { key: 'action', label: '动作', value: '更新报告结论' }, { key: 'impact-scope', label: '影响范围', value: '当前任务的报告' }, { key: 'consequence', label: '后果', value: '确认后更新结论并增加版本' }, { key: 'operator', label: '操作人', value: '演示用户' }], actions: [{ id: 'approve', label: '确认应用', decision: 'confirm', tone: 'destructive' }, { id: 'reject', label: '取消修改', decision: 'cancel', tone: 'secondary' }] } },
      approvalOutcomes: { approved: { execution: { ...execution, summary: '修改已应用' }, assistant: { content: '报告已更新。', timestamp: '11月02日 09:02' } }, rejected: { execution: { ...execution, summary: '修改已取消' }, assistant: { content: '原报告保留。', timestamp: '11月02日 09:02' } } },
    } : {}),
  })) }
}
