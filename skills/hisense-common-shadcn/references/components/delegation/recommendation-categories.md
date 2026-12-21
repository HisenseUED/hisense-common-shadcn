---
name: agent-ux-recommendation-categories
description: "按可用宽度折叠分类，展开一组可选的推荐指令。"
user-invocable: false
meta:
  id: recommendation-categories
  kind: component
  layer: delegation
  title: 推荐分类 RecommendationCategories
  exported: true
  source: packages/ui/src/immersive/agent-layout/recommendation-categories.tsx
  whenToUse: [需要按分类浏览推荐指令, 可用宽度会随侧栏变化]
  whenNotToUse: [无分类的跟进建议, 多选筛选器]
  composeWith: [RecommendationList, Button, DropdownMenu, Composer]
  composeBoundary: [组件管理分类展开和折叠, 宿主处理草稿与专家选择]
  pitfalls: [选择指令后直接发送, 用显示文案作为不稳定的 id]
  designRules: [design.md#12-能力识别与低成本表达, design.md#31-意图输入]
---

# 推荐分类 RecommendationCategories

## 选型

适合在输入框下方按类别提供指令。按需接入，沉浸式模板的新对话页保留现有推荐区。无需分类的指令可直接使用 [RecommendationList](../conversation/recommendation-list.md)。

## 事实源与 API

共享包从 `@hisense-common-shadcn/ui/immersive` 导出组件、`RecommendationCategory` 和 `RecommendationCategoriesProps`。在 immersive-starter 中可从 `@/agent-ui/immersive` 导入。

| 属性 | 用法 |
|---|---|
| `categories` | 只读分类数组。每类提供稳定且唯一的 `id`、`label`、Lucide 图标组件 `icon` 和只读的 `items`。每条指令提供组内唯一的 `id`、`content`，可选短标签 `label` 和专家标识 `expert`，均为字符串。 |
| `onSelect(item, category)` | 选择指令时返回原始条目与分类。宿主可据此填入草稿、切换专家，组件不发送消息。 |
| `className?` | 外层布局样式。 |
| `moreLabel?` | 溢出菜单的按钮文字，默认为“更多”。 |

## 最小用法

```tsx
import { FileText } from "lucide-react"
import { RecommendationCategories } from "@/agent-ui/immersive"

export function DraftSuggestions({ setDraft }: { setDraft: (value: string) => void }) {
  return <RecommendationCategories
    className="mt-8"
    categories={[{
      id: "writing", label: "文档写作", icon: FileText,
      items: [{ id: "weekly", label: "周报", content: "整理本周进展和下周计划" }],
    }]}
    onSelect={(item) => setDraft(item.content)}
  />
}
```

## 结构、状态与无障碍

按钮组保持单行。组件用 `ResizeObserver` 监听容器与测量行，放不下的尾部分类进入下拉菜单。选中隐藏分类时，“更多”使用 `selected` 样式，菜单项显示“已选”。

分类按钮用 `aria-pressed` 和 `aria-expanded` 表达状态，`aria-controls` 关联列表。悬停或键盘聚焦已选分类时图标变为 X，再次激活即可收起。展开区域通过 `role="region"` 和分类名称标识，遵循系统减弱动效偏好。

## 组合边界

组件将原始条目交给 `RecommendationList`，使用 `arrowDirection="up-left"` 指向上方输入框。分类数据和图标由宿主提供，选择分类只切换列表，选择指令才触发 `onSelect`。
