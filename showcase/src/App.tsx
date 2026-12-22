import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"

import FoundationsDemo from "@/demo/foundations"
import ButtonsBadgesDemo from "@/demo/buttons-badges"
import CardsAlertsDemo from "@/demo/cards-alerts"
import FormsDemo from "@/demo/forms"
import DataDemo from "@/demo/data"
import NavigationDemo from "@/demo/navigation"
import OverlaysDemo from "@/demo/overlays"

function Section({
  id,
  title,
  desc,
  children,
}: {
  id: string
  title: string
  desc: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="px-4 py-6">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">{desc}</p>
      <div className="mt-4">{children}</div>
    </section>
  )
}

export default function App() {
  const [dark, setDark] = React.useState(() =>
    document.documentElement.classList.contains("dark")
  )

  React.useEffect(() => {
    const onTheme = (event: Event) => {
      const detail = (event as CustomEvent<{ dark?: boolean }>).detail
      setDark(!!detail?.dark)
    }
    window.addEventListener("dsh-canvas-theme", onTheme)
    return () => window.removeEventListener("dsh-canvas-theme", onTheme)
  }, [])

  const toggleTheme = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle("dark", next)
    localStorage.setItem("dsh-theme", next ? "dark" : "light")
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold tracking-tight">
              shadcn/ui × DSH Go
            </h1>
            <p className="truncate text-xs text-muted-foreground">
              registry b37b8de · 62 components
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="切换明暗模式"
            onClick={toggleTheme}
          >
            {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl divide-y">
        <Section id="foundations" title="Foundations" desc="色板 · CSS 变量 · 令牌">
          <FoundationsDemo />
        </Section>
        <Section id="buttons" title="Buttons & Badges" desc="按钮变体与徽标">
          <ButtonsBadgesDemo />
        </Section>
        <Section id="cards" title="Cards & Alerts" desc="卡片容器与提示条">
          <CardsAlertsDemo />
        </Section>
        <Section id="forms" title="Forms" desc="输入 / 选择 / 开关 / 滑杆">
          <FormsDemo />
        </Section>
        <Section id="data" title="Data" desc="表格 · 进度 · 头像">
          <DataDemo />
        </Section>
        <Section id="navigation" title="Navigation" desc="选项卡与手风琴">
          <NavigationDemo />
        </Section>
        <Section id="overlays" title="Overlays" desc="对话框 · 菜单 · 气泡提示">
          <OverlaysDemo />
        </Section>
      </main>

      <footer className="px-4 pb-8 pt-4 text-center text-xs text-muted-foreground">
        上游 MIT · shadcn-ui/ui · 本地离线渲染
      </footer>
    </div>
  )
}
