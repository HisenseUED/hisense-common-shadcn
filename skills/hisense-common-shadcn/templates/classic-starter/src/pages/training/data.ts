export const metrics = [
  { label: "参训人数", value: "128", change: "+2.8%", improved: true, note: "覆盖 5 个培训班" },
  { label: "平均出勤率", value: "94.2%", change: "+1.1%", improved: true, note: "较上月提高 1.1 个百分点" },
  { label: "待批改作业", value: "81", change: "+6", improved: false, note: "63 份待处理 · 18 份逾期" },
  { label: "今日课程", value: "5", change: "+1", improved: true, note: "1 节进行中 · 3 节即将开始 · 1 节已取消" },
]

export const courses = [
  { time: "08:00 – 08:45", course: "电视画质调校", room: "研发 A 班 · 201 教室", status: "进行中" },
  { time: "09:00 – 09:45", course: "零售门店运营", room: "营销 B 班 · 302 教室", status: "即将开始" },
  { time: "10:00 – 10:45", course: "空调故障诊断", room: "服务 C 班 · 实训室", status: "即将开始" },
  { time: "11:00 – 11:45", course: "供应商质量管理", room: "采购 D 班 · 108 教室", status: "已取消" },
  { time: "12:00 – 12:45", course: "数据安全基础", room: "职能 E 班 · 机房", status: "即将开始" },
] as const

export const assignments = [
  { group: "A 班", submitted: 14, pending: 18, overdue: 2 },
  { group: "B 班", submitted: 22, pending: 7, overdue: 3 },
  { group: "C 班", submitted: 10, pending: 19, overdue: 5 },
  { group: "D 班", submitted: 17, pending: 15, overdue: 6 },
  { group: "E 班", submitted: 24, pending: 4, overdue: 2 },
]

export const performance = [
  { group: "A 班", start: 25, duration: 29, course: "画质调校", teacher: "王宁", score: 84 },
  { group: "B 班", start: 14, duration: 35, course: "门店运营", teacher: "孙琪", score: 78 },
  { group: "C 班", start: 27, duration: 38, course: "故障诊断", teacher: "李杰", score: 80 },
  { group: "D 班", start: 44, duration: 34, course: "质量管理", teacher: "张敏", score: 73 },
]

export const events = [
  { day: "02", title: "新员工入职培训", time: "08:30 – 12:30", type: "培训" },
  { day: "05", title: "产品讲师交流会", time: "14:00 – 17:00", type: "会议" },
  { day: "08", title: "售后技能大赛", time: "09:00 – 16:00", type: "竞赛" },
  { day: "11", title: "质量管理认证", time: "09:00 – 12:00", type: "考试" },
  { day: "14", title: "年度课程规划", time: "15:30 – 16:30", type: "会议" },
]
