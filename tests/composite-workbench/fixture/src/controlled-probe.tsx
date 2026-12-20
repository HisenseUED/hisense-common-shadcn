import { useRef, useState } from 'react'
import { ConversationSection } from '@/agent-ui/copilot'
import type { ComposerInputState, ContextItem } from '@/components/agent-layout/composer'
import { Button } from '@/components/ui/button'

export function ControlledProbe() {
  const [input, setInput] = useState<ComposerInputState>({ draft: '', expert: '数据分析专家', uploads: [], connectors: [] })
  const [generation, setGeneration] = useState(0)
  const [mode, setMode] = useState('accept')
  const [sending, setSending] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [received, setReceived] = useState<{ message: string; context: ContextItem[] } | null>(null)
  const finish = useRef<(() => void) | null>(null)
  return <div className="probe">
    <div className="filters">
      <Button onClick={() => setGeneration(value => value + 1)}>卸载并重建受控对话区</Button>
      <Button onClick={() => setInput(value => ({ ...value, draft: '请阅读 [[文件库:智能体产品交互设计指南.pdf]] 并总结', connectors: ['GitHub'] }))}>填入带引用草稿</Button>
      <label>发送行为<select aria-label="发送行为" value={mode} onChange={event => setMode(event.target.value)}><option value="accept">接受</option><option value="reject">不接受</option><option value="throw">失败</option><option value="async">异步接受</option></select></label>
      <Button disabled={!sending} onClick={() => finish.current?.()}>完成异步请求</Button>
    </div>
    <output aria-label="发送次数">{attempts}</output>
    <output aria-label="发送上下文">{JSON.stringify(received)}</output>
    <ConversationSection key={generation} input={{ value: input, onChange: setInput }} sending={sending} showConnectorSelect scene={{ id: 'controlled', turns: [] }} identity={{ name: '组织助手', avatar: 'bot' }} experts={[]} onOpenArtifact={() => {}} onSend={async (message, context) => {
      setAttempts(value => value + 1)
      if (mode === 'reject') return false
      if (mode === 'throw') throw new Error('模拟网络失败')
      if (mode === 'async') {
        setSending(true)
        await new Promise<void>(resolve => { finish.current = resolve })
        setSending(false)
        finish.current = null
      }
      setReceived({ message, context })
    }} />
  </div>
}
