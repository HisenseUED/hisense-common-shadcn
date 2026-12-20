import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ConversationSection } from '@/agent-ui/copilot'
import { renderProductBlock } from '@/components/agent-layout/product-block-renderer'
import type { ComposerInputState } from '@/components/agent-layout/composer'
import type { ConversationScene, ExecutionData } from '@/agent-ui/immersive/contracts'

const execution: ExecutionData = { status: 'completed', summary: '已准备申请草稿，等待人工确认', steps: [] }
export function Procurement() {
  const [input, setInput] = useState<ComposerInputState>({ draft: '', expert: null, uploads: [], connectors: [] })
  const [quantity, setQuantity] = useState(2)
  const [phase, setPhase] = useState<'draft' | 'pending' | 'approved' | 'rejected'>('draft')
  const [message, setMessage] = useState('')
  const [submissions, setSubmissions] = useState(0)
  const [position, setPosition] = useState<'side' | 'full' | 'closed'>('side')
  const [attempt, setAttempt] = useState(0)
  const scene: ConversationScene = { id: 'purchase-17', turns: message ? [{ id: `purchase-turn-${attempt}`, user: { content: message }, execution, assistant: { content: `采购申请 PR-17：办公显示器 ${quantity} 台。确认后才提交演示申请。`, timestamp: '11月02日 10:00' }, awaitingApproval: true,
    productBlock: { id: `purchase-confirm-${attempt}`, type: 'confirm-card', data: { riskLevel: 'high', question: '是否提交采购申请？', fields: [{ key: 'object', label: '对象', value: '采购申请 PR-17' }, { key: 'action', label: '动作', value: '提交审批' }, { key: 'impact-scope', label: '影响范围', value: `办公显示器 ${quantity} 台` }, { key: 'consequence', label: '后果', value: '提交到演示审批流程' }, { key: 'operator', label: '操作人', value: '演示采购员' }], actions: [{ id: 'confirm', label: '提交申请', decision: 'confirm', tone: 'destructive' }, { id: 'cancel', label: '暂不提交', decision: 'cancel', tone: 'secondary' }] } },
    approvalOutcomes: { approved: { execution, assistant: { content: `采购申请已提交，数量 ${quantity} 台。`, timestamp: '11月02日 10:01' } }, rejected: { execution, assistant: { content: '采购申请未提交，草稿保留。', timestamp: '11月02日 10:01' } } },
  }] : [] }
  return <div className={`procurement ${position === 'full' ? 'purchase-full' : ''}`}>
    <main hidden={position === 'full'}>
      <h1>采购申请工作区</h1><p>申请 PR-17 · 办公显示器 · 纯前端演示</p>
      <label>采购数量<input type="number" min={1} aria-label="采购数量" value={quantity} disabled={phase === 'approved'} onChange={event => setQuantity(Math.max(1, Number(event.target.value)))} /></label>
      <p role="status" aria-label="采购状态">状态：{phase} · 数量：{quantity} · 提交次数：{submissions}</p>
      <Button onClick={() => setPosition('side')}>继续采购对话</Button>
    </main>
    {position !== 'closed' && <section key={position} aria-label="采购对话" className="purchase-chat">
      <header className="conversation-header"><h2>采购助手</h2><Button onClick={() => setPosition(position === 'full' ? 'side' : 'full')}>{position === 'full' ? '返回采购申请' : '展开采购对话'}</Button><Button onClick={() => setPosition('closed')}>关闭采购对话</Button></header>
      <ConversationSection input={{ value: input, onChange: setInput }} scene={scene} identity={{ name: '采购助手', avatar: 'bot' }} experts={[]} approvalStatus={phase === 'draft' ? undefined : phase} showConnectorSelect={false} renderProductBlock={renderProductBlock} onOpenArtifact={() => {}} onSend={value => {
        if (phase === 'pending' || phase === 'approved') return false
        const count = value.match(/(\d+)\s*台/)
        if (count) setQuantity(Math.max(1, Number(count[1])))
        setMessage(value); setPhase('pending'); setAttempt(value => value + 1)
      }} onApprovalDecision={decision => {
        if (phase !== 'pending') return
        setPhase(decision)
        if (decision === 'approved') setSubmissions(value => value + 1)
      }} />
    </section>}
  </div>
}
