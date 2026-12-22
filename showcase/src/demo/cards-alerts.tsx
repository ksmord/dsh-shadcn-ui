import { AlertCircle, CheckCircle2, Info } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

export default function CardsAlertsDemo() {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>会话统计</CardTitle>
          <CardDescription>最近 7 天的本地会话概览</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="text-2xl font-semibold tabular-nums">128</p>
            <p className="text-xs text-muted-foreground">会话</p>
          </div>
          <div>
            <p className="text-2xl font-semibold tabular-nums">3,204</p>
            <p className="text-xs text-muted-foreground">消息</p>
          </div>
          <div>
            <p className="text-2xl font-semibold tabular-nums">42</p>
            <p className="text-xs text-muted-foreground">插件</p>
          </div>
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <Button variant="ghost" size="sm">
            稍后
          </Button>
          <Button size="sm">查看详情</Button>
        </CardFooter>
      </Card>

      <div className="space-y-2">
        <Alert>
          <Info className="size-4" />
          <AlertTitle>提示</AlertTitle>
          <AlertDescription>画布为单文件离线渲染，无任何外链请求。</AlertDescription>
        </Alert>
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>构建失败</AlertTitle>
          <AlertDescription>示例：危险提示条使用 destructive 变体。</AlertDescription>
        </Alert>
        <Alert>
          <CheckCircle2 className="size-4" />
          <AlertTitle>全部通过</AlertTitle>
          <AlertDescription>示例：默认信息提示条，含图标与说明文字。</AlertDescription>
        </Alert>
      </div>

      <div className="space-y-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-20 w-full rounded-lg" />
      </div>
    </div>
  )
}
