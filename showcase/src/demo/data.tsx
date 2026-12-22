import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const rows = [
  { name: "构建管线", owner: "engineer-a", size: "258 KB", pct: 82 },
  { name: "组件适配", owner: "engineer-b", size: "96 KB", pct: 64 },
  { name: "主题解析", owner: "engineer-c", size: "41 KB", pct: 95 },
]

export default function DataDemo() {
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span>画布构建</span>
          <span className="tabular-nums text-muted-foreground">82%</span>
        </div>
        <Progress value={82} />
        <div className="flex items-center justify-between text-sm">
          <span>适配器单测</span>
          <span className="tabular-nums text-muted-foreground">45%</span>
        </div>
        <Progress value={45} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Avatar>
          <AvatarFallback>DS</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>FJ</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback className="bg-primary text-primary-foreground">
            GO
          </AvatarFallback>
        </Avatar>
        <p className="text-sm text-muted-foreground">Avatar · 首字母回退</p>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>任务</TableHead>
              <TableHead>负责人</TableHead>
              <TableHead className="text-right">体积</TableHead>
              <TableHead className="w-24 text-right">进度</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.name}>
                <TableCell className="font-medium">{r.name}</TableCell>
                <TableCell className="text-muted-foreground">{r.owner}</TableCell>
                <TableCell className="text-right tabular-nums">{r.size}</TableCell>
                <TableCell className="text-right tabular-nums">{r.pct}%</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
