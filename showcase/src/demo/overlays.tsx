import * as React from "react"
import { Settings, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function OverlaysDemo() {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex flex-wrap items-center gap-3">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">打开对话框</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>新建会话</DialogTitle>
              <DialogDescription>
                为本地画布创建一个新的调试会话。
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 py-2">
              <Label htmlFor="session-name">名称</Label>
              <Input id="session-name" placeholder="例如：画布演示" />
            </div>
            <DialogFooter className="gap-2">
              <Button variant="ghost">取消</Button>
              <Button>创建</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Settings /> 下拉菜单
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-44">
            <DropdownMenuLabel>操作</DropdownMenuLabel>
            <DropdownMenuItem>
              <User /> 个人资料
            </DropdownMenuItem>
            <DropdownMenuItem>导出会话</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">删除会话</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="气泡提示">
              ?
            </Button>
          </TooltipTrigger>
          <TooltipContent>长按可查看提示</TooltipContent>
        </Tooltip>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        点击试一试：对话框 / 下拉菜单 / 气泡提示均为 Radix 真实交互。
      </p>
    </TooltipProvider>
  )
}
