import React from "react"
import { createRoot } from "react-dom/client"
import App from "./App"
import { connectDshCanvas } from "./dsh-canvas"

// CSS 由 build.mjs 通过 @tailwindcss/cli 单独编译后内联

// 明暗模式：localStorage 记忆，默认跟随系统
const stored = localStorage.getItem("dsh-theme")
const prefersDark =
  window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
if (stored === "dark" || (stored === null && prefersDark)) {
  document.documentElement.classList.add("dark")
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

// DSH Go 离线画布握手：不调 ready() 会被 5s readyTimeout 记 fault，第二次熔断。
connectDshCanvas()
