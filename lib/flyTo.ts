const DURATION_MS = 1600

// Native smooth scroll has no speed setting, so ease the position ourselves
export function flyTo(top: number) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo({ top, behavior: "instant" })
    return
  }
  const from = window.scrollY
  const start = performance.now()
  let frame = 0

  // Any input from the visitor takes the wheel back
  const inputs = ["wheel", "touchstart", "keydown", "pointerdown"] as const
  const stop = () => {
    cancelAnimationFrame(frame)
    inputs.forEach((type) => window.removeEventListener(type, stop))
  }
  inputs.forEach((type) => window.addEventListener(type, stop, { passive: true }))

  const step = (now: number) => {
    const t = Math.min(Math.max((now - start) / DURATION_MS, 0), 1)
    const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
    window.scrollTo({ top: from + (top - from) * eased, behavior: "instant" })
    if (t < 1) frame = requestAnimationFrame(step)
    else stop()
  }
  frame = requestAnimationFrame(step)
}
