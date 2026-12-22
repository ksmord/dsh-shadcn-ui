import * as React from "react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export default function FormsDemo() {
  const [slider, setSlider] = React.useState([40])
  const [model, setModel] = React.useState("")
  const [env, setEnv] = React.useState("prod")

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="name">会话名称</Label>
        <Input id="name" placeholder="例如：本地调试会话" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">备注</Label>
        <Textarea id="notes" rows={3} placeholder="写点什么…" />
      </div>

      <div className="space-y-2">
        <Label>默认模型</Label>
        <Select value={model} onValueChange={setModel}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="选择一个模型" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="glm">GLM 5.3F</SelectItem>
            <SelectItem value="dp">DeepSeek 4.1F</SelectItem>
            <SelectItem value="qwen">Qwen 3.8F</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-3">
        <Switch id="auto" defaultChecked />
        <Label htmlFor="auto">自动保存</Label>
      </div>

      <div className="flex items-start gap-3">
        <Checkbox id="terms" defaultChecked />
        <div className="space-y-0.5">
          <Label htmlFor="terms">接受本地许可</Label>
          <p className="text-xs text-muted-foreground">仅在设备内生效</p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>温度</Label>
          <span className="text-sm tabular-nums text-muted-foreground">
            {slider[0].toFixed(1)}
          </span>
        </div>
        <Slider
          value={slider}
          onValueChange={setSlider}
          max={100}
          step={1}
          aria-label="温度"
        />
      </div>

      <div className="space-y-2">
        <Label>运行环境</Label>
        <RadioGroup value={env} onValueChange={setEnv} className="flex gap-4">
          <div className="flex items-center gap-2">
            <RadioGroupItem value="prod" id="env-prod" />
            <Label htmlFor="env-prod">正式</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="test" id="env-test" />
            <Label htmlFor="env-test">测试</Label>
          </div>
        </RadioGroup>
      </div>
    </div>
  )
}
