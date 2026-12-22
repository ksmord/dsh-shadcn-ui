import { ArrowRight, Loader2, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

export default function ButtonsBadgesDemo() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button>主要按钮</Button>
        <Button variant="secondary">次级按钮</Button>
        <Button variant="outline">描边按钮</Button>
        <Button variant="ghost">幽灵按钮</Button>
        <Button variant="destructive">危险操作</Button>
        <Button variant="link">链接按钮</Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" className="h-8">
          <Plus /> 小尺寸
        </Button>
        <Button disabled>
          <Loader2 className="animate-spin" /> 加载中
        </Button>
        <Button>
          继续 <ArrowRight />
        </Button>
      </div>
      <Separator />
      <div className="flex flex-wrap gap-2">
        <Badge>徽标</Badge>
        <Badge variant="secondary">次级</Badge>
        <Badge variant="outline">描边</Badge>
        <Badge variant="destructive">危险</Badge>
      </div>
    </div>
  )
}
