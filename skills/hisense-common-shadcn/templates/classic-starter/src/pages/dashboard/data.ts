export const metrics = [
  { label: "在建项目总预算", value: "¥284.5 万", change: "+12%", previous: "¥254.2 万", rising: true, improved: true },
  { label: "按期交付率", value: "86.4%", change: "-2.5%", previous: "88.9%", rising: false, improved: false },
  { label: "进行中项目", value: "14", change: "+2", previous: "12", rising: true, improved: true },
  { label: "任务完成率", value: "91.2%", change: "+1.6%", previous: "89.6%", rising: true, improved: true },
]

export const taskCompletions = [34, 38, 31, 47, 42, 51, 44, 40, 58, 46, 43, 49].map((completed, index) => ({
  month: `${index + 1}月`,
  completed,
}))

export const taskRanges = [3, 6, 12]

export const meetingTimes = ["08:45", "09:00", "10:00", "10:20"]
export const deliveryGoal = { delivered: 12, goal: 18 }
