import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { HashRouter, Route, Routes } from "react-router-dom"
import { AppShell } from "@/components/layout/AppShell"
import { Toaster } from "@/components/ui/sonner"
import { APP_NAME } from "@/config/app"
import { HomePage } from "@/pages/HomePage"
import { FormPage } from "@/pages/examples/FormPage"
import { ListPage } from "@/pages/examples/ListPage"
import "./index.css"

document.title = APP_NAME

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HashRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<HomePage />} />
          <Route path="examples/list" element={<ListPage />} />
          <Route path="examples/form" element={<FormPage />} />
          <Route path="*" element={<HomePage />} />
        </Route>
      </Routes>
    </HashRouter>
    <Toaster theme="light" position="top-right" />
  </StrictMode>,
)
