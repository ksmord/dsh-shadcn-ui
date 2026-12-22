import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function NavigationDemo() {
  return (
    <div className="space-y-5">
      <Tabs defaultValue="overview">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">概览</TabsTrigger>
          <TabsTrigger value="components">组件</TabsTrigger>
          <TabsTrigger value="build">构建</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="text-sm text-muted-foreground">
          上游快照 b37b8de，new-york-v4 registry，62 个 UI 组件全部本地可用。
        </TabsContent>
        <TabsContent value="components" className="text-sm text-muted-foreground">
          本画布内置 22 个真实组件源码，含 button、card、dialog、dropdown-menu 等。
        </TabsContent>
        <TabsContent value="build" className="text-sm text-muted-foreground">
          esbuild 打包 + Tailwind v4，产物为单文件 dist/index.html。
        </TabsContent>
      </Tabs>

      <Accordion type="single" collapsible className="rounded-lg border px-4">
        <AccordionItem value="q1" className="border-b last:border-b-0">
          <AccordionTrigger>为什么是单文件 HTML？</AccordionTrigger>
          <AccordionContent>
            dsh-go 离线画布要求无外链网络访问，CSS 与 JS 全部内联，直接在 WebView 中打开。
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="q2" className="border-b last:border-b-0">
          <AccordionTrigger>组件是真实上游源码吗？</AccordionTrigger>
          <AccordionContent>
            是。22 个 tsx 从 upstream registry 原样复制，仅把 import 路径改为本项目别名。
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="q3" className="border-b last:border-b-0">
          <AccordionTrigger>暗色模式如何实现？</AccordionTrigger>
          <AccordionContent>
            html 根节点加 .dark 类，CSS 变量整体切换；偏好存 localStorage，默认跟随系统。
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}
