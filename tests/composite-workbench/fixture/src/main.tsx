import { createRoot } from 'react-dom/client'
import { TooltipProvider } from '@/components/ui/tooltip'
import { App } from './workbench'
import '../generated/src/styles/globals.css'
import './workbench.css'
createRoot(document.getElementById('root')!).render(<TooltipProvider><App /></TooltipProvider>)
