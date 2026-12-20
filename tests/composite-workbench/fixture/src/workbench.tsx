import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ConversationSection } from '@/agent-ui/copilot'
import type { ArtifactTarget } from '@/agent-ui/immersive/contracts'
import { Procurement } from './procurement'
import { ControlledProbe } from './controlled-probe'
import { renderProductBlock } from '@/components/agent-layout/product-block-renderer'
import { newTask, reportTarget, taskScene, type Task, type Page } from './domain'

export function App() {
  const [narrow, setNarrow] = useState(() => matchMedia('(max-width: 1000px)').matches)
  useEffect(() => { const media = matchMedia('(max-width: 1000px)'); const change = () => setNarrow(media.matches); media.addEventListener('change', change); return () => media.removeEventListener('change', change) }, [])
  const [tasks, setTasks] = useState<Task[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [page, setPage] = useState<Page>('business')
  const [position, setPosition] = useState<'sidebar' | 'floating' | 'collapsed' | 'full'>('collapsed')
  const [objectId, setObjectId] = useState('团队 A')
  const [condition, setCondition] = useState('本季度')
  const [failNavigation, setFailNavigation] = useState(false)
  const [invalidObject, setInvalidObject] = useState(false)
  const [notice, setNotice] = useState('')
  const [preview, setPreview] = useState<ArtifactTarget | null>(null)
  const nextId = useRef(0)
  const askButton = useRef<HTMLButtonElement>(null)
  const scheduled = useRef(new Map<string, ReturnType<typeof setTimeout>>())
  const active = tasks.find(task => task.id === activeId)
  const update = (id: string, change: (task: Task) => Task) => setTasks(items => items.map(task => task.id === id ? change(task) : task))
  useEffect(() => {
    tasks.filter(task => task.phase === 'running').forEach(task => {
      if (scheduled.current.has(task.id)) return
      scheduled.current.set(task.id, setTimeout(() => {
        setTasks(items => items.map(item => item.id === task.id && item.phase === 'running' ? { ...item, progress: item.progress + 1, phase: item.progress >= 2 ? 'completed' : 'running' } : item))
        scheduled.current.delete(task.id)
      }, 600))
    })
  }, [tasks])
  useEffect(() => { const timers = scheduled.current; return () => timers.forEach(clearTimeout) }, [])
  function create(source: Page, full: boolean) {
    const task = newTask(`task-${++nextId.current}`, source, objectId, condition)
    setTasks(items => [...items, task]); setActiveId(task.id); setPosition(full ? 'full' : 'sidebar'); setNotice('')
  }
  function returnToSource() {
    if (failNavigation) { setNotice('返回失败。当前任务与输入已保留，请关闭故障注入后重试。'); return }
    if (invalidObject) { setNotice('来源对象已失效。当前对话保留，请重新选择对象。'); return }
    setPage(active?.source ?? 'business'); setPosition(narrow ? 'collapsed' : 'sidebar'); setNotice('')
    requestAnimationFrame(() => askButton.current?.focus())
  }
  const pageLabels: Record<Page, string> = { home: '统一入口', business: '业务工作区', professional: '专业分析' }
  if (location.pathname === '/procurement') return <Procurement />
  if (location.pathname === '/controlled-probe') return <ControlledProbe />
  if (location.pathname === '/probe') return <Probe />
  return <div className={`workbench ${position === 'full' ? 'full' : ''}`}>
    <header className="app-header"><strong>组织服务工作台</strong><span>组合契约验证 · 纯前端 mock</span></header>
    <nav aria-label="全局导航" inert={position === 'full'} hidden={position === 'full'}>
      {(Object.keys(pageLabels) as Page[]).map(value => <Button key={value} variant={page === value ? 'secondary' : 'ghost'} onClick={() => { setPage(value); setNotice('') }}>{pageLabels[value]}</Button>)}
      <h2>历史任务</h2>
      {tasks.map(task => <Button key={task.id} variant="ghost" onClick={() => { setActiveId(task.id); setPosition('full') }}>{task.id} · {task.objectId}</Button>)}
    </nav>
    <main className="business" hidden={position === 'full'} inert={position === 'full' || (narrow && position !== 'collapsed')}>
      <h1>{pageLabels[page]}</h1>
      <div className="filters">
        <label>业务对象<select aria-label="业务对象" value={objectId} onChange={event => setObjectId(event.target.value)}><option>团队 A</option><option>团队 B</option></select></label>
        <label>分析条件<select aria-label="分析条件" value={condition} onChange={event => setCondition(event.target.value)}><option>本季度</option><option>上季度</option></select></label>
      </div>
      <p>同一分析能力可从统一入口或专业页面发起。页面切换不会替换已有任务的对象。</p>
      <Button ref={askButton} onClick={() => active ? setPosition('sidebar') : create(page, page === 'home')}>{active ? '继续当前对话' : page === 'home' ? '从统一入口新建分析' : page === 'professional' ? '从专业入口新建分析' : '分析当前对象'}</Button>
      {active && <Button variant="outline" onClick={() => create(page, page === 'home')}>新建独立分析</Button>}
      <div className="business-scroll" aria-label="业务内容" tabIndex={0}>
        <section className="report-card">
          <h2>业务报告</h2>
          {active && active.phase !== 'draft' && active.phase !== 'running' ? <><p>报告对象：{active.objectId} · v{active.version}</p><p data-testid="business-report">{active.report}</p>
            <Button variant="outline" onClick={() => setPreview(reportTarget(active))}>预览报告</Button>
            <Button variant="outline" onClick={() => { update(active.id, task => ({ ...task, quoteHistory: task.quote ? [...task.quoteHistory, task.quote] : task.quoteHistory, quote: { taskId: task.id, objectId: task.objectId, version: task.version, text: task.report }, input: { ...task.input, draft: '请优化这段结论' } })); setPosition('sidebar') }}>引用结论继续修改</Button>
            <Button variant="outline" onClick={() => update(active.id, task => ({ ...task, version: task.version + 1, report: '人工修改：保留关键岗位专项观察。' }))}>人工编辑并保存报告</Button>
          </> : <p>选择对象发起分析，完成后将在这里展示报告。</p>}
        </section>
        {Array.from({ length: 10 }, (_, index) => <p key={index}>业务记录 {index + 1}：供验证返回后的滚动位置恢复。</p>)}
      </div>
      <details><summary>验证故障注入</summary><label><input type="checkbox" checked={failNavigation} onChange={event => setFailNavigation(event.target.checked)} />模拟返回失败</label><label><input type="checkbox" checked={invalidObject} onChange={event => setInvalidObject(event.target.checked)} />模拟来源对象失效</label></details>
    </main>
    <div className={`conversation-host ${position}`} hidden={position === 'collapsed'} inert={position === 'collapsed'}>
      <header className="conversation-header"><h2>{position === 'full' ? '完整对话' : '辅助对话'}</h2>
        {position === 'full' ? <Button onClick={returnToSource}>返回来源页面</Button> : <><Button variant="outline" onClick={() => setPosition('full')}>展开完整对话</Button><Button variant="outline" onClick={() => setPosition(position === 'floating' ? 'sidebar' : 'floating')}>{position === 'floating' ? '停靠侧边' : '浮动显示'}</Button><Button variant="ghost" onClick={() => setPosition('collapsed')}>关闭助手</Button></>}
      </header>
      {notice && <div><p role="alert">{notice}</p>{failNavigation && <Button onClick={() => { setFailNavigation(false); setNotice('导航已恢复，请重试返回。') }}>恢复导航</Button>}{invalidObject && <Button onClick={() => { setPosition('collapsed'); setPage('business'); setInvalidObject(false); setNotice('') }}>返回工作区重新选择</Button>}</div>}
      {tasks.filter(task => task.id === activeId && position !== 'collapsed').map(task => <section key={`${task.id}-${position}`} aria-label={`任务 ${task.id}`} className="task" hidden={task.id !== activeId} inert={task.id !== activeId}>
        <div className="task-meta"><p>任务：{task.id} · 会话：{task.conversationId}</p><p>对象：{task.objectId} · 条件：{task.condition} · 来源：{pageLabels[task.source]}</p><p role="status" aria-label="任务状态">状态：{task.phase} · 执行次数：{task.executionCount} · 应用次数：{task.applyCount}</p>{task.phase === 'draft' || task.phase === 'running' ? <p>报告尚未生成</p> : <p>报告版本：{task.version} · {task.report}</p>}</div>
        {task.notice && <p className="feedback" role={task.notice.includes("冲突") ? "alert" : "status"} aria-label="操作反馈">{task.notice}</p>}
        {task.proposal && <p aria-label="修改建议">待应用：{task.proposal.text}（基于 v{task.proposal.baseVersion}）</p>}
        {task.notice.includes('版本冲突') && <Button onClick={() => update(task.id, item => ({ ...item, phase: 'completed', proposal: null, quoteHistory: item.quote ? [...item.quoteHistory, item.quote] : item.quoteHistory, quote: { taskId: item.id, objectId: item.objectId, version: item.version, text: item.report }, input: { ...item.input, draft: '请基于最新版本优化结论' }, notice: '已刷新引用，请重新发送请求。' }))}>重新引用最新版本</Button>}
        {task.quoteHistory.map((quote, index) => <blockquote key={index} aria-label="历史引用快照" className="quote">来源：{quote.objectId} · v{quote.version}<p>{quote.text}</p></blockquote>)}
        {task.quote && <blockquote aria-label="引用快照" className="quote">来源：{task.quote.objectId} · v{task.quote.version}<p>{task.quote.text}</p></blockquote>}
        <ConversationSection input={{ value: task.input, onChange: value => update(task.id, item => ({ ...item, input: typeof value === "function" ? value(item.input) : value })) }} sending={task.phase === 'running'} scene={taskScene(task)} identity={{ name: '组织助手', avatar: 'bot' }} experts={[{ id: 'data', label: '数据分析专家', visualKey: 'data' }]} approvalStatus={task.phase === 'pending' ? 'pending' : task.phase === 'approved' ? 'approved' : task.phase === 'rejected' ? 'rejected' : undefined} renderProductBlock={renderProductBlock} showConnectorSelect={false} onSend={(message, context) => { if (task.phase === 'pending' || task.phase === 'running') return false; update(task.id, item => {
          if (item.phase === 'pending' || item.phase === 'running') return { ...item, notice: '当前任务仍在执行，请完成后再发起新请求。' }
          if (item.quote) return { ...item, messages: [...item.messages, message], phase: 'pending', proposal: { baseVersion: item.quote.version, text: '建议优先复核关键岗位薪酬竞争力，并明确后续观察周期。' }, notice: '' }
          return { ...item, messages: [...item.messages, message], sentContext: context, draft: '', phase: 'running', progress: 0, executionCount: item.executionCount + 1, notice: '' }
        }) }} onApprovalDecision={decision => update(task.id, item => {
          if (item.phase !== 'pending' || !item.proposal) return item
          if (decision === 'rejected') return { ...item, phase: 'rejected', proposal: null, notice: '已取消修改，原报告保留。' }
          if (item.proposal.baseVersion !== item.version) return { ...item, notice: '版本冲突：报告已被修改，未应用建议。请重新引用最新版本。' }
          return { ...item, report: item.proposal.text, version: item.version + 1, phase: 'approved', applyCount: item.applyCount + 1, proposal: null, notice: '修改已应用。' }
        })} onOpenArtifact={setPreview} />
      </section>)}
    </div>
    <Dialog open={preview !== null} onOpenChange={open => { if (!open) setPreview(null) }}><DialogContent><DialogHeader><DialogTitle>{preview?.title}</DialogTitle></DialogHeader><pre className="preview">{preview?.type === 'file-preview' ? preview.content : ''}</pre></DialogContent></Dialog>
  </div>
}
function Probe() {
  const [draft, setDraft] = useState('初始草稿')
  const [generation, setGeneration] = useState(0)
  return <div className="probe"><Button onClick={() => setDraft('宿主更新后的草稿')}>更新 initialDraft</Button><Button onClick={() => setGeneration(value => value + 1)}>卸载并重建对话区</Button><ConversationSection key={generation} initialDraft={draft} scene={{ id: 'probe', turns: [] }} identity={{ name: '组织助手', avatar: 'bot' }} experts={[]} onOpenArtifact={() => {}} /></div>
}
