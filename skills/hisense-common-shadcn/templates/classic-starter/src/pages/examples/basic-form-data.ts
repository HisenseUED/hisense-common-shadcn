import { Bold, Italic, Underline } from "lucide-react"

export const countries = ["中国", "日本", "新加坡", "德国", "英国", "美国", "加拿大", "澳大利亚"]
export const frameworks = ["React", "Vue", "Angular", "Svelte", "Next.js", "Nuxt", "Flutter"]
export const interests = ["产品设计", "前端开发", "后端开发", "数据分析", "人工智能", "项目管理"]
export const genders = ["男", "女", "其他", "不愿透露"]
export const formats = [
  { label: "加粗", icon: Bold },
  { label: "斜体", icon: Italic },
  { label: "下划线", icon: Underline },
]
export const palettes = [
  { label: "配色一", color: "bg-chart-1" },
  { label: "配色二", color: "bg-chart-2" },
  { label: "配色三", color: "bg-chart-3" },
  { label: "配色四", color: "bg-chart-4" },
  { label: "配色五", color: "bg-chart-5" },
]
export const meetingTimes = Array.from({ length: 21 }, (_, index) => {
  const hour = String(8 + Math.floor(index / 2)).padStart(2, "0")
  return `${hour}:${index % 2 === 0 ? "00" : "30"}`
})
