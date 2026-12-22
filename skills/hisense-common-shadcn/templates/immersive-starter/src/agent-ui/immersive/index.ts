export { ImmersiveAgentApp } from './agent-app'
export type {
  ImmersiveAgentAppProps,
  ImmersiveAppConfig,
  ImmersiveArtifactTarget,
  ImmersiveConversationMeta,
  ImmersiveConversationScene,
  ImmersiveConversationTurn,
  ImmersiveDraftSceneFactory,
  PanelView,
  ImageView,
  ProductConversationBlock,
  ImmersiveProductBlockRenderer,
} from './contracts'

export { LazyConversationSection as ConversationSection } from '@/components/agent-layout/lazy-conversation-section'
export type { ConversationSectionProps } from '@/components/agent-layout/conversation-section'
export type { ComposerInputState, ComposerInputUpdate, ComposerInputController, ComposerUpload, ComposerSendHandler, ContextItem } from '@/components/agent-layout/composer'
export { RecommendationCategories } from '@/components/agent-layout/recommendation-categories'
export type { RecommendationCategory, RecommendationCategoriesProps } from '@/components/agent-layout/recommendation-categories'
