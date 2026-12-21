import { Bot, CalendarClock, File, FileText, Globe, Presentation, TableProperties, FolderOpen, MessageSquarePlus, MessageSquareText, Plug, Puzzle, type LucideIcon, Blocks } from "lucide-react"

export type ContextType =
  | "upload"
  | "文件库"
  | "最近的对话"
  | "专家"
  | "技能"
  | "连接器"

export const navigationIcons = {
  newConversation: MessageSquarePlus,
  capabilityHub: Blocks,
  scheduledTask: CalendarClock,
  fileLibrary: FolderOpen,
} satisfies Record<string, LucideIcon>

export const contextIcons: Record<ContextType, LucideIcon> = {
  upload: FileText,
  文件库: FolderOpen,
  最近的对话: MessageSquareText,
  专家: Bot,
  技能: Puzzle,
  连接器: Plug,
}

export const artifactIcons = { online: Globe, file: File }

export function fileArtifactIcon(fileName: string): LucideIcon {
  if (/\.(doc|docx|docm|dot|dotx|dotm)$/i.test(fileName)) return FileText
  if (/\.(xls|xlsx|xlsm|xlsb|xlt|xltx|xltm|csv|tsv)$/i.test(fileName)) return TableProperties
  if (/\.(ppt|pptx|pptm|pps|ppsx|ppsm|pot|potx|potm)$/i.test(fileName)) return Presentation
  return artifactIcons.file
}
