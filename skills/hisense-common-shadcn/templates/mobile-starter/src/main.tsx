import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { lazy, Suspense } from 'react'
import { appConfig } from '@/components/agent-layout/app-config'
import App from './App.tsx'

const showHost = appConfig.hostPreview.enabled && new URLSearchParams(window.location.search).get('preview') !== 'web'
const HostPreview = lazy(() => import('@/preview/host-preview-layout').then(({ HostPreviewLayout }) => ({ default: HostPreviewLayout })))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {showHost ? <Suspense><HostPreview /></Suspense> : <App />}
  </StrictMode>,
)
