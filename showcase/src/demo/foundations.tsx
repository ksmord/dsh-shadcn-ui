// Foundations：neutral 色板色块（取自上游 themes.ts 的 oklch 值）
const swatches = [
  { name: "background", light: "oklch(1 0 0)", dark: "oklch(0.145 0 0)" },
  { name: "foreground", light: "oklch(0.145 0 0)", dark: "oklch(0.985 0 0)" },
  { name: "primary", light: "oklch(0.205 0 0)", dark: "oklch(0.922 0 0)" },
  { name: "secondary", light: "oklch(0.97 0 0)", dark: "oklch(0.269 0 0)" },
  { name: "muted", light: "oklch(0.97 0 0)", dark: "oklch(0.269 0 0)" },
  { name: "accent", light: "oklch(0.97 0 0)", dark: "oklch(0.269 0 0)" },
  { name: "destructive", light: "oklch(0.577 0.245 27.325)", dark: "oklch(0.704 0.191 22.216)" },
  { name: "border", light: "oklch(0.922 0 0)", dark: "oklch(1 0 0 / 10%)" },
]

export default function FoundationsDemo() {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {swatches.map((s) => (
        <div key={s.name} className="overflow-hidden rounded-lg border">
          <div className="grid h-14 grid-cols-2">
            <div
              className="border-r"
              style={{ background: s.light }}
            />
            <div style={{ background: s.dark }} />
          </div>
          <div className="px-2 py-1.5">
            <p className="text-xs font-medium">{s.name}</p>
            <p className="truncate text-[10px] text-muted-foreground">{s.light}</p>
          </div>
        </div>
      ))}
      <div className="col-span-2 rounded-lg border bg-muted p-3 sm:col-span-4">
        <p className="font-mono text-xs text-muted-foreground">
          --radius: 0.625rem · 圆角 10px · oklch 变量直接取自上游 themes.ts（neutral）
        </p>
      </div>
    </div>
  )
}
