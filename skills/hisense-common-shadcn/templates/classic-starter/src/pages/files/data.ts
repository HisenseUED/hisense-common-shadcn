import { File, FileChartColumn, FileImage, FileText, FileArchive } from "lucide-react"

export const types = { PDF: File, 设计: FileImage, 表格: FileChartColumn, 文档: FileText, 压缩包: FileArchive }

export const folders = [
  { name: "品牌素材", count: 24, modified: "12 月 26 日", size: "1.8 GB" },
  { name: "产品设计", count: 38, modified: "12 月 25 日", size: "4.6 GB" },
  { name: "法务合同", count: 16, modified: "12 月 23 日", size: "840 MB" },
  { name: "市场调研", count: 11, modified: "12 月 21 日", size: "620 MB" },
  { name: "营销方案", count: 29, modified: "12 月 19 日", size: "2.3 GB" },
  { name: "团队资料", count: 18, modified: "12 月 16 日", size: "1.2 GB" },
]

export type FileEntry = {
  name: string
  type: keyof typeof types
  size: string
  modified: string
  owner: string
  folder?: string
  starred?: boolean
}

export const files: FileEntry[] = [
  {
    name: "电视产品路线图.pdf",
    folder: "产品设计",
    type: "PDF",
    size: "8.4 MB",
    modified: "12 月 27 日",
    owner: "王宁",
    starred: true,
  },
  { name: "智能家居设计规范.fig", folder: "产品设计", type: "设计", size: "24.1 MB", modified: "12 月 26 日", owner: "李洋" },
  { name: "双十二销售统计.xlsx", folder: "市场调研", type: "表格", size: "2.7 MB", modified: "12 月 25 日", owner: "张敏" },
  {
    name: "用户访谈纪要.docx",
    folder: "市场调研",
    type: "文档",
    size: "1.2 MB",
    modified: "12 月 24 日",
    owner: "李洋",
    starred: true,
  },
  { name: "新品发布素材.zip", folder: "品牌素材", type: "压缩包", size: "186 MB", modified: "12 月 23 日", owner: "王宁" },
  { name: "生产交接清单.pdf", type: "PDF", size: "940 KB", modified: "12 月 22 日", owner: "张敏" },
  { name: "季度费用预算.xlsx", type: "表格", size: "3.8 MB", modified: "12 月 21 日", owner: "王宁" },
  {
    name: "智慧家居原型.fig",
    folder: "产品设计",
    type: "设计",
    size: "18.6 MB",
    modified: "12 月 20 日",
    owner: "张敏",
    starred: true,
  },
  { name: "渠道合作协议.docx", folder: "法务合同", type: "文档", size: "620 KB", modified: "12 月 19 日", owner: "张敏" },
  { name: "产品上市计划.pdf", folder: "营销方案", type: "PDF", size: "4.2 MB", modified: "12 月 18 日", owner: "王宁" },
  { name: "品牌标识源文件.zip", folder: "品牌素材", type: "压缩包", size: "72 MB", modified: "12 月 17 日", owner: "李洋" },
]
