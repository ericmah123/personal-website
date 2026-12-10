/* Spiral arms; CSS spins them to swallow the page (in) or spit out the museum (out) */
const ARMS = Array.from({ length: 6 }, (_, arm) => {
  const points = Array.from({ length: 40 }, (_, i) => {
    const angle = (arm / 6) * Math.PI * 2 + i * 0.16
    const radius = i * 2.6
    return `${(Math.cos(angle) * radius).toFixed(1)},${(Math.sin(angle) * radius).toFixed(1)}`
  })
  return `M${points.join(" L")}`
})

export default function Whirlpool({ direction }: { direction: "in" | "out" }) {
  return (
    <div className={`whirlpool whirlpool-${direction}`} aria-hidden="true">
      <svg viewBox="-60 -60 120 120" preserveAspectRatio="xMidYMid slice">
        {ARMS.map((d) => <path key={d} d={d} />)}
      </svg>
    </div>
  )
}
