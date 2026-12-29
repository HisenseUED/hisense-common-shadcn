// Mock data shared by the dashboard, list, detail and form templates.

export const statuses = ["进行中", "草稿", "已暂停", "已完成"] as const
export type ProjectStatus = (typeof statuses)[number]

export const priorities = ["高", "中", "低"] as const
export type Priority = (typeof priorities)[number]

export const healths = ["正常", "需关注", "有风险", "暂停"] as const
export type ProjectHealth = (typeof healths)[number]

export type Project = {
  id: string
  name: string
  department: string
  owner: string
  status: ProjectStatus
  priority: Priority
  health: ProjectHealth
  budget: number
  progress: number
  created: string
  updated: string
  email: string
  description: string
}

type Row = [
  id: string, name: string, department: string, owner: string, status: ProjectStatus,
  priority: Priority, progress: number, created: string, updated: string, health: ProjectHealth, budget: number,
]

const rows: Row[] = [
  ["P-101", "售后服务工作台", "客户服务", "王晓明", "进行中", "高", 68, "2026-09-02", "2026-12-05", "正常", 42_000],
  ["P-102", "门店巡检", "零售运营", "李静", "进行中", "中", 45, "2026-09-15", "2026-12-04", "需关注", 18_500],
  ["P-103", "设备资产台账", "信息技术", "张磊", "草稿", "低", 10, "2026-11-20", "2026-12-04", "有风险", 63_000],
  ["P-104", "渠道订单管理", "渠道运营", "刘洋", "进行中", "高", 82, "2026-07-08", "2026-12-03", "正常", 126_400],
  ["P-105", "产品培训中心", "人才发展", "陈芳", "草稿", "中", 5, "2026-11-28", "2026-12-02", "需关注", 58_900],
  ["P-106", "用户反馈看板", "产品体验", "赵敏", "进行中", "中", 57, "2026-08-19", "2026-12-01", "正常", 31_200],
  ["P-107", "区域活动排期", "市场运营", "孙浩", "已暂停", "低", 30, "2026-08-01", "2026-11-28", "暂停", 15_600],
  ["P-108", "备件库存查询", "供应链", "周婷", "进行中", "高", 74, "2026-06-12", "2026-11-26", "正常", 147_900],
  ["P-109", "安装预约调度", "客户服务", "吴刚", "已完成", "高", 100, "2026-04-03", "2026-11-25", "正常", 52_400],
  ["P-110", "经销商结算", "财务管理", "郑丽", "进行中", "高", 63, "2026-07-21", "2026-11-24", "有风险", 122_800],
  ["P-111", "新品上市计划", "市场运营", "孙浩", "进行中", "中", 39, "2026-09-30", "2026-11-22", "需关注", 75_000],
  ["P-112", "质量追溯平台", "质量管理", "黄伟", "进行中", "高", 51, "2026-08-11", "2026-11-21", "有风险", 168_000],
  ["P-113", "员工入职流程", "人力资源", "林娜", "已完成", "中", 100, "2026-03-17", "2026-11-20", "正常", 39_500],
  ["P-114", "仓储温控监测", "供应链", "周婷", "已暂停", "中", 22, "2026-07-05", "2026-11-18", "暂停", 88_000],
  ["P-115", "会员积分体系", "零售运营", "李静", "草稿", "低", 0, "2026-11-15", "2026-11-17", "正常", 74_600],
  ["P-116", "合同审批", "法务合规", "何军", "进行中", "中", 70, "2026-06-28", "2026-11-15", "正常", 92_000],
  ["P-117", "服务网点地图", "客户服务", "王晓明", "已完成", "低", 100, "2026-02-10", "2026-11-12", "正常", 28_000],
  ["P-118", "采购需求池", "供应链", "马超", "进行中", "中", 48, "2026-08-25", "2026-11-10", "需关注", 56_500],
  ["P-119", "能耗分析报表", "信息技术", "张磊", "已暂停", "低", 15, "2026-09-09", "2026-11-08", "暂停", 45_000],
  ["P-120", "客户回访计划", "客户服务", "吴刚", "进行中", "低", 34, "2026-10-12", "2026-11-05", "有风险", 32_000],
  ["P-121", "门店陈列标准", "零售运营", "罗佳", "已完成", "中", 100, "2026-05-06", "2026-11-03", "正常", 38_000],
  ["P-122", "研发需求管理", "产品研发", "高峰", "进行中", "高", 59, "2026-07-14", "2026-11-01", "正常", 114_000],
  ["P-123", "费用报销", "财务管理", "郑丽", "草稿", "中", 8, "2026-10-28", "2026-10-30", "需关注", 67_500],
  ["P-124", "供应商评估", "供应链", "马超", "进行中", "中", 41, "2026-09-18", "2026-10-27", "需关注", 62_000],
]

export const projects: Project[] = rows.map(([id, name, department, owner, status, priority, progress, created, updated, health, budget]) => ({
  id,
  name,
  department,
  owner,
  status,
  priority,
  health,
  budget,
  progress,
  created,
  updated,
  email: `${id.toLowerCase()}@example.com`,
  description: `${name}用于支撑${department}的日常业务，统一数据口径并减少线下沟通。`,
}))

export const departments = [...new Set(projects.map(({ department }) => department))]

export const ownerOptions = [...new Set(projects.map(({ owner }) => owner))]

export type ProjectFields = Pick<Project, "name" | "department" | "owner" | "status" | "progress" | "email" | "description">
export type ProjectStore = {
  projects: Project[]
  saveProject: (fields: ProjectFields, project?: Project) => void
}

/** Only user edits change the sample data. The project number and dates are managed here. */
export function saveProjectData(current: Project[], fields: ProjectFields, today: string, project?: Project) {
  if (project) {
    return current.map((item) => item.id === project.id ? { ...item, ...fields, updated: today } : item)
  }
  const nextNumber = Math.max(...current.map(({ id }) => Number(id.slice(2)))) + 1
  const created: Project = {
    ...fields,
    id: `P-${nextNumber}`,
    created: today,
    updated: today,
    priority: "中",
    health: "正常",
    budget: 0,
  }
  return [created, ...current]
}

export type Task = { id: string; title: string; owner: string; due: string; done: boolean }

const taskTitles = ["需求确认", "原型评审", "接口联调", "用户测试", "上线准备"]

/** Related tasks for the detail page, derived from the project so every record has data. */
export function getTasks(project: Project): Task[] {
  const doneCount = Math.round((project.progress / 100) * taskTitles.length)
  return taskTitles.map((title, index) => ({
    id: `${project.id}-T${index + 1}`,
    title,
    owner: index % 2 === 0 ? project.owner : "张磊",
    due: `2026-12-${String(8 + index * 4).padStart(2, "0")}`,
    done: index < doneCount,
  }))
}

export type Activity = { id: string; time: string; actor: string; action: string }

export function getActivities(project: Project): Activity[] {
  return [
    { id: "a3", time: `${project.updated} 16:20`, actor: project.owner, action: `将进度更新为 ${project.progress}%` },
    { id: "a2", time: `${project.updated} 10:05`, actor: "张磊", action: "补充了接口文档" },
    { id: "a1", time: `${project.created} 09:30`, actor: project.owner, action: "创建了项目" },
  ]
}

export function formatDate(value: string) {
  const [, month, day] = value.split("-").map(Number)
  return `${month}月${day}日`
}
