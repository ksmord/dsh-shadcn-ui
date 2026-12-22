// DSH Go offline canvas bridge (window.dshCanvas injected by CanvasServer's boot script).
// Calling ready() is the required handshake: without it CanvasHost's 5s readyTimeout
// records a readyTimeout fault; the second fault trips the 5-minute circuit breaker.
export interface DshCanvasTheme {
  dark?: boolean
  textScale?: number
  tokens?: Record<string, string>
}

interface DshCanvasApi {
  ready(height?: number): void
  onTheme(fn: (theme: DshCanvasTheme) => void): () => void
}

declare global {
  interface Window {
    dshCanvas?: DshCanvasApi
  }
}

export function connectDshCanvas(): void {
  const api = window.dshCanvas
  if (!api) return
  api.onTheme((theme) => {
    document.documentElement.classList.toggle("dark", !!theme?.dark)
    window.dispatchEvent(new CustomEvent("dsh-canvas-theme", { detail: theme }))
  })
  api.ready(document.documentElement.scrollHeight)
}
