import { FolderOpen, FolderKanban, Server, Settings, type LucideIcon } from "lucide-react"

export type FaqTopic = {
  id: string
  title: string
  icon: LucideIcon
  questions: { question: string; answer: string }[]
}

export const topics: FaqTopic[] = [
  {
    id: "projects",
    title: "项目管理",
    icon: FolderKanban,
    questions: [
      {
        question: "如何新建项目？",
        answer: "打开基础列表，点击顶栏右侧的「新建项目」。填写项目名称、部门和负责人等信息，点击「创建项目」后即可在列表中查看。",
      },
      {
        question: "怎么查找某个部门的项目？",
        answer: "在基础列表中点击「筛选」，选择部门。也可以在搜索框输入部门名称，或按项目编号、名称、负责人查找。",
      },
      {
        question: "如何修改项目进度？",
        answer: "在基础列表中点击项目行的「更多操作」，选择「编辑」，填写 0 到 100 的整数，点击「保存修改」。也可以在基础详情页的顶栏点击「编辑」。",
      },
      {
        question: "怎样只导出选中的项目？",
        answer: "勾选需要导出的项目，点击顶栏的「导出」，选择「导出所选」。切换分页时，已勾选的项目会保留。",
      },
      {
        question: "如何隐藏暂时用不到的列？",
        answer: "点击基础列表上方的「列设置」，取消勾选需要隐藏的列。再次勾选即可恢复显示。",
      },
    ],
  },
  {
    id: "files",
    title: "文件管理",
    icon: FolderOpen,
    questions: [
      {
        question: "怎样查看文件夹里的文件？",
        answer: "在文件列表中点击文件夹名称，进入该文件夹。点击顶栏标题左侧的返回按钮即可回到文件列表。",
      },
      {
        question: "如何切换文件的展示方式？",
        answer: "在「全部文件」标题右侧选择网格视图或列表视图。切换时会保留搜索词、筛选条件和星标。",
      },
      {
        question: "怎么快速找到常用文件？",
        answer: "点击文件旁的星形图标添加星标。打开「筛选」，在星标选项中选择「已加星标」，即可只查看这些文件。",
      },
      {
        question: "为什么清除筛选后仍然只看到当前文件夹的内容？",
        answer: "文件夹内的搜索和筛选只作用于当前文件夹。要查找其他文件夹的内容，请先返回文件列表。",
      },
    ],
  },
  {
    id: "systems",
    title: "系统运维",
    icon: Server,
    questions: [
      {
        question: "如何查看异常环境？",
        answer: "打开系统列表，点击「筛选」，在健康状态中选择「异常」。列表会按项目分组显示符合条件的环境。",
      },
      {
        question: "可以按域名查找服务器吗？",
        answer: "可以。在系统列表的搜索框输入域名或项目名称。按 Ctrl + K 或 ⌘ K 可以快速定位搜索框。",
      },
      {
        question: "如何按域名排序？",
        answer: "点击环境表格中的「域名」表头切换排序方向，箭头表示当前顺序。排序在各项目分组内生效。",
      },
      {
        question: "怎么收起暂时不用查看的项目？",
        answer: "点击项目组标题左侧的箭头或项目名称即可收起环境列表，再次点击可展开。",
      },
    ],
  },
  {
    id: "account",
    title: "账号设置",
    icon: Settings,
    questions: [
      {
        question: "如何更新个人资料？",
        answer: "打开系统设置，在「个人资料」中修改姓名、邮箱或所属部门，点击顶栏的「保存更改」。",
      },
      {
        question: "怎样关闭项目周报通知？",
        answer: "在系统设置的「通知」分区关闭「项目周报」，然后保存更改。其他通知可单独设置。",
      },
      {
        question: "在哪里设置二次验证？",
        answer: "在系统设置的「安全」分区选择短信验证码或身份验证器应用，保存后即可完成本次演示设置。",
      },
      {
        question: "如何撤销尚未保存的修改？",
        answer: "在系统设置顶栏点击「放弃更改」，即可恢复到最近一次保存的内容。",
      },
      {
        question: "没有访问权限时该怎么办？",
        answer: "请联系管理员申请相应权限，并提供要访问的页面名称。也可以从无权限页面进入账号设置，核对个人资料。",
      },
    ],
  },
]
