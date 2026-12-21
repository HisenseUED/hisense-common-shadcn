export type HomeRecommendation = { name: string; title: string; prompt: string; expert?: string }

export const homeRecommendationCategories: { id: "hr" | "travel" | "office" | "data" | "knowledge"; label: string; items: HomeRecommendation[] }[] = [
  { id: "office", label: "日常办公", items: [{ name: "项目周报", title: "整理项目进展", prompt: "整理本周项目进展并生成周报" }] },
  { id: "travel", label: "差旅出行", items: [{ name: "出差申请", title: "准备申请并请求确认", prompt: "下周去上海出差，帮我发起申请" }] },
  { id: "data", label: "数据分析", items: [{ name: "行业调研", title: "生成行业研究报告", prompt: "帮我写个行业调研报告吧" }] },
  { id: "hr", label: "团队协作", items: [{ name: "会议准备", title: "起草项目会的议程", prompt: "起草项目推进会的议程" }] },
  { id: "knowledge", label: "知识学习", items: [{ name: "概念梳理", title: "了解项目复盘方法", prompt: "梳理常见的项目复盘方法" }] },
]
