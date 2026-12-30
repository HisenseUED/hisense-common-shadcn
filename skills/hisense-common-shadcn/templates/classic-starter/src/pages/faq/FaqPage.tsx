import { CircleQuestionMark, Search } from "lucide-react"
import { useLayoutEffect, useRef, useState } from "react"
import { ListEmpty, SearchField } from "@/components/layout/ExampleControls"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { PanelTrigger } from "@/components/layout/PanelTrigger"
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible"
import { SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { topics, type FaqTopic } from "./data"

function QuestionGroup({ topic }: { topic: FaqTopic }) {
  const Icon = topic.icon
  return (
    <Card className="gap-2 pb-1">
      <CardHeader>
        <h2 className="flex items-center gap-2 text-base font-medium">
          <Icon className="size-4 text-primary-8" aria-hidden="true" />
          {topic.title}
        </h2>
      </CardHeader>
      <CardContent className="divide-y px-0">
        {topic.questions.map(({ question, answer }) => (
          <Collapsible key={question}>
            <h3>
              <PanelTrigger>{question}</PanelTrigger>
            </h3>
            <CollapsibleContent className="px-4 pb-4 text-sm/relaxed text-muted-foreground">
              {answer}
            </CollapsibleContent>
          </Collapsible>
        ))}
      </CardContent>
    </Card>
  )
}

// 按扣除页面两侧内边距后的可用宽度切换菜单和 Tabs。
const menuLayoutWidth = 736

export default function FaqPage() {
  const container = useRef<HTMLDivElement>(null)
  const questions = useRef<HTMLDivElement>(null)
  const [menuLayout, setMenuLayout] = useState(false)
  useLayoutEffect(() => {
    const element = container.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      setMenuLayout(entry.contentRect.width >= menuLayoutWidth)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const [topicId, setTopicId] = useState("all")
  const [query, setQuery] = useState("")
  useLayoutEffect(() => {
    questions.current?.scrollTo(0, 0)
  }, [topicId, query])

  const keyword = query.trim().toLowerCase()
  const matches = topics.map((topic) => ({
    ...topic,
    questions: topic.questions.filter(({ question, answer }) =>
      question.toLowerCase().includes(keyword) || answer.toLowerCase().includes(keyword),
    ),
  }))
  const total = matches.reduce((count, topic) => count + topic.questions.length, 0)
  const tabs = [
    { id: "all", title: "全部问题", icon: CircleQuestionMark, count: total },
    ...matches.map(({ id, title, icon, questions }) => ({ id, title, icon, count: questions.length })),
  ]
  const visible = matches.filter(({ id, questions }) =>
    questions.length > 0 && (topicId === "all" || topicId === id),
  )

  function reset() {
    setQuery("")
    setTopicId("all")
    document.getElementById("faq-search")?.focus()
  }

  const search = (
    <div role="search" aria-label="问题搜索" className="flex min-w-0">
      <SearchField id="faq-search" label="搜索常见问题" placeholder="搜索问题或答案" value={query} onChange={setQuery} clearable />
    </div>
  )
  const results = visible.length > 0 ? (
    visible.map((topic) => <QuestionGroup key={topic.id} topic={topic} />)
  ) : (
    <ListEmpty icon={Search} title="没有匹配的问题" description="试试其他关键词，或查看全部问题。">
      <Button size="sm" variant="outline" onClick={reset}>重置搜索和筛选</Button>
    </ListEmpty>
  )

  return (
    <div ref={container} data-page-fill className="min-w-0 md:flex md:min-h-0 md:flex-1 md:flex-col">
      <PageHeader title="常见问题" description="按主题筛选，或搜索问题和答案。点击问题可展开或收起答案。内容为示例。" />
      {menuLayout ? (
        <div className="-m-6 grid min-h-0 flex-1 grid-cols-[12.5rem_minmax(0,1fr)]">
          <div className="overflow-y-auto border-r px-3 py-6">
            <SidebarMenu aria-label="问题主题">
              {tabs.map(({ id, title, icon: Icon, count }) => (
                <SidebarMenuItem key={id}>
                  <SidebarMenuButton
                    type="button"
                    isActive={topicId === id}
                    aria-pressed={topicId === id}
                    aria-label={`${title} ${count} 个问题`}
                    onClick={() => setTopicId(id)}
                  >
                    <Icon aria-hidden="true" />
                    <span>{title}</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge aria-hidden="true">{count}</SidebarMenuBadge>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </div>
          <div ref={questions} className="min-w-0 space-y-4 overflow-y-auto p-6">
            {search}
            {results}
          </div>
        </div>
      ) : (
        <Tabs value={topicId} onValueChange={setTopicId} className="min-w-0 gap-4">
          <TabsList aria-label="问题主题" className="max-w-full flex-wrap justify-start p-0.5 group-data-horizontal/tabs:h-auto">
            {tabs.map(({ id, title, count }) => (
              <TabsTrigger key={id} value={id} className="flex-none px-2 group-data-horizontal/tabs:h-7">
                {title}
                <span className="text-xs tabular-nums">{count}</span>
              </TabsTrigger>
            ))}
          </TabsList>
          {search}
          {tabs.map(({ id }) => (
            <TabsContent key={id} value={id} className="space-y-4">
              {id === topicId && results}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  )
}
