import { lazy, StrictMode, Suspense } from "react"
import { createRoot } from "react-dom/client"
import { HashRouter, Route, Routes } from "react-router-dom"
import { AppShell } from "@/components/layout/AppShell"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { APP_NAME } from "@/config/app"
import "./index.css"

// Each page loads on demand so heavy dependencies (recharts, forms) stay out of the first screen.
const DashboardPage = lazy(() => import("@/pages/dashboard/DashboardPage").then((m) => ({ default: m.DashboardPage })))
const ListPage = lazy(() => import("@/pages/examples/ListPage").then((m) => ({ default: m.ListPage })))
const DetailPage = lazy(() => import("@/pages/examples/DetailPage").then((m) => ({ default: m.DetailPage })))
const FormPage = lazy(() => import("@/pages/examples/FormPage").then((m) => ({ default: m.FormPage })))
const SettingsPage = lazy(() => import("@/pages/examples/SettingsPage").then((m) => ({ default: m.SettingsPage })))
const LoginPage = lazy(() => import("@/pages/auth/LoginPage").then((m) => ({ default: m.LoginPage })))
const StatusPage = lazy(() => import("@/pages/status/StatusPage").then((m) => ({ default: m.StatusPage })))

document.title = APP_NAME

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <TooltipProvider delayDuration={0}>
      <HashRouter>
        <Routes>
          <Route path="login" element={<Suspense><LoginPage /></Suspense>} />
          <Route element={<AppShell />}>
            <Route index element={<DashboardPage />} />
            <Route path="examples/list" element={<ListPage />} />
            <Route path="examples/projects/:id" element={<DetailPage />} />
            <Route path="examples/form" element={<FormPage />} />
            <Route path="examples/settings" element={<SettingsPage />} />
            <Route path="status/forbidden" element={<StatusPage type="forbidden" />} />
            <Route path="status/coming-soon" element={<StatusPage type="coming-soon" />} />
            <Route path="*" element={<StatusPage type="not-found" />} />
          </Route>
        </Routes>
      </HashRouter>
    </TooltipProvider>
    <Toaster theme="light" position="top-right" />
  </StrictMode>,
)
