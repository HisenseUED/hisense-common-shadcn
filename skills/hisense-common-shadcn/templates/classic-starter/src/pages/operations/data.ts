export const filters = ["组织", "技术栈", "云服务商", "项目类型", "环境"] as const
export type Filter = (typeof filters)[number]

type Environment = {
  domain: string
  platform: string
  环境: "生产" | "预发" | "测试" | "已过期"
  health: "在线" | "异常"
  latency: number
  uptime: string
}

export type Project = {
  组织: string
  name: string
  技术栈: string
  云服务商: string
  项目类型: string
  rows: Environment[]
}

export const projects: Project[] = [
  {
    组织: "视像科技",
    name: "画质管理平台",
    技术栈: "React",
    云服务商: "私有云",
    项目类型: "管理后台",
    rows: [
      {
        domain: "picture.hisense.example.com/admin",
        platform: "Next.js",
        环境: "已过期",
        health: "异常",
        latency: 86,
        uptime: "8 天 23 小时",
      },
    ],
  },
  {
    组织: "智慧家居",
    name: "设备分析",
    技术栈: "Vue",
    云服务商: "阿里云",
    项目类型: "数据看板",
    rows: [
      {
        domain: "iot.hisense.example.com/analytics",
        platform: "Vue",
        环境: "生产",
        health: "在线",
        latency: 246,
        uptime: "9 天 23 小时",
      },
      {
        domain: "beta.hisense.example.com/analytics",
        platform: "Nuxt",
        环境: "预发",
        health: "在线",
        latency: 110,
        uptime: "9 天 23 小时",
      },
    ],
  },
  {
    组织: "营销中心",
    name: "门店看板",
    技术栈: "Node.js",
    云服务商: "腾讯云",
    项目类型: "数据看板",
    rows: [
      {
        domain: "store.hisense.example.com/board",
        platform: "Node.js",
        环境: "生产",
        health: "在线",
        latency: 25,
        uptime: "10 天 23 小时",
      },
      {
        domain: "test.hisense.example.com/board",
        platform: "Node.js",
        环境: "测试",
        health: "在线",
        latency: 42,
        uptime: "2 天 6 小时",
      },
    ],
  },
  {
    组织: "人力资源部",
    name: "培训中心",
    技术栈: "React",
    云服务商: "私有云",
    项目类型: "管理后台",
    rows: [],
  },
]

export const summary = { servers: 12, uptime: "99.93%", updated: "09:30:00" }
