"use client"

import { useFrame } from "@react-three/fiber"
import { useEffect, useMemo, useRef } from "react"
import { CanvasTexture, SRGBColorSpace, type Group } from "three"

type Vec = [number, number, number]

export function Sign({ text, width, position }: { text: string; width: number; position: Vec }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas")
    canvas.width = 1024
    canvas.height = 160
    const ctx = canvas.getContext("2d")!
    ctx.fillStyle = "#f5f5f5"
    ctx.fillRect(0, 0, 1024, 160)
    ctx.fillStyle = "#141414"
    ctx.font = "600 68px sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(text, 512, 84, 980)
    const t = new CanvasTexture(canvas)
    t.colorSpace = SRGBColorSpace
    return t
  }, [text])

  return (
    <mesh position={position}>
      <planeGeometry args={[width, width * (160 / 1024)]} />
      <meshBasicMaterial map={texture} />
    </mesh>
  )
}

export function Box({ size, color, position, turn = 0 }: { size: Vec; color: string; position: Vec; turn?: number }) {
  return (
    <mesh position={position} rotation={[0, turn, 0]}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} />
    </mesh>
  )
}

/* Animation clock that stays frozen for visitors who prefer reduced motion */
export function useShowtime(play: (t: number) => void) {
  const still = useRef(false)
  useEffect(() => {
    still.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  }, [])
  useFrame(({ clock }) => play(still.current ? 0 : clock.elapsedTime))
}

/* ── CN/CP: a model railway ─────────────────────────────────── */
const RX = 2.4
const RZ = 1.2
const TOP = 0.9

const onTrack = (a: number, scale = 1) => ({
  x: Math.cos(a) * RX * scale,
  z: Math.sin(a) * RZ * scale,
  heading: Math.atan2(-Math.sin(a) * RX, Math.cos(a) * RZ),
})

// engine, then bronze, silver and gold crates: the medallion layers
const CARS = ["#e23838", "#b07a3f", "#c9ccd1", "#e8c14a"]

export function Railway() {
  const cars = useRef<(Group | null)[]>([])
  useShowtime((t) => {
    cars.current.forEach((car, i) => {
      if (!car) return
      const { x, z, heading } = onTrack(t * 0.5 - i * 0.27)
      car.position.set(x, TOP + 0.08, z)
      car.rotation.y = heading
    })
  })

  return (
    <>
      <Box size={[6, 0.12, 3.6]} color="#4a5a3a" position={[0, TOP - 0.06, 0]} />
      {[[-2.8, -1.6], [2.8, -1.6], [-2.8, 1.6], [2.8, 1.6]].map(([x, z]) => (
        <Box key={`${x}${z}`} size={[0.15, 0.8, 0.15]} color="#222222" position={[x, 0.4, z]} />
      ))}
      {Array.from({ length: 70 }, (_, i) => {
        const { x, z, heading } = onTrack((i / 70) * Math.PI * 2)
        return <Box key={i} size={[0.36, 0.02, 0.08]} color="#5b4331" position={[x, TOP + 0.01, z]} turn={heading} />
      })}
      {[0.95, 1.05].flatMap((scale) =>
        Array.from({ length: 100 }, (_, i) => {
          const { x, z, heading } = onTrack((i / 100) * Math.PI * 2, scale)
          return <Box key={`${scale}-${i}`} size={[0.025, 0.03, 0.17]} color="#b9bcc2" position={[x, TOP + 0.035, z]} turn={heading} />
        }),
      )}
      <Box size={[0.6, 0.4, 0.5]} color="#8a2f2f" position={[-1.3, TOP + 0.2, 0]} />
      <Sign text="CN / CP API" width={1} position={[-1.3, TOP + 0.6, 0]} />
      {[0, 1, 2].map((i) => (
        <Box key={i} size={[0.7, 0.09, 0.5]} color="#d8d8d8" position={[1.3, TOP + 0.08 + i * 0.14, 0]} />
      ))}
      <Sign text="Query-ready tables" width={1.2} position={[1.3, TOP + 0.65, 0]} />
      {CARS.map((color, i) => (
        <group key={color} ref={(g) => { cars.current[i] = g }}>
          <Box size={[0.26, 0.08, 0.42]} color="#222222" position={[0, 0.04, 0]} />
          <Box size={[0.22, 0.2, i === 0 ? 0.4 : 0.3]} color={color} position={[0, 0.18, 0]} />
          {i === 0 && <Box size={[0.24, 0.16, 0.14]} color={color} position={[0, 0.34, -0.12]} />}
        </group>
      ))}
    </>
  )
}

/* ── Data Storefront: a shop that hands over a box and unlocks the door ── */
const GOODS = ["#e8a045", "#5aa9e6", "#7bc67e", "#c58be0"]

export function Shop() {
  const parcel = useRef<Group>(null)
  const door = useRef<Group>(null)
  const open = useRef<Group>(null)
  const shut = useRef<Group>(null)

  useShowtime((t) => {
    const beat = (t % 6) / 6
    const fly = Math.min(beat / 0.45, 1)
    // the parcel arcs from shelf to counter, then the access door swings open
    parcel.current?.position.set(-1 + fly * 0.6, 1.75 - fly * 0.57 + Math.sin(fly * Math.PI) * 0.5, -0.6 + fly * 1.4)
    const granted = beat > 0.55
    if (door.current) door.current.rotation.y = granted ? -Math.min((beat - 0.55) * 8, 1.5) : 0
    if (open.current) open.current.visible = granted
    if (shut.current) shut.current.visible = !granted
  })

  return (
    <>
      <Box size={[3.2, 2.6, 0.1]} color="#2f4858" position={[-0.6, 1.3, -0.9]} />
      {[1.1, 1.6, 2.1].map((y, row) => (
        <group key={y}>
          <Box size={[2.8, 0.06, 0.4]} color="#8a6b4a" position={[-0.6, y, -0.65]} />
          {GOODS.map((color, i) => (
            <Box key={color} size={[0.35, 0.3, 0.3]} color={GOODS[(i + row) % 4]} position={[-1.65 + i * 0.7, y + 0.18, -0.65]} />
          ))}
        </group>
      ))}
      <Box size={[3.2, 1, 0.6]} color="#8a6b4a" position={[-0.6, 0.5, 0.8]} />
      {Array.from({ length: 8 }, (_, i) => (
        <Box key={i} size={[0.4, 0.08, 1.2]} color={i % 2 ? "#f5f5f5" : "#e23838"} position={[-2 + i * 0.4, 2.75, -0.35]} />
      ))}
      <group ref={parcel}>
        <Box size={[0.35, 0.35, 0.35]} color="#e8c14a" position={[0, 0, 0]} />
      </group>

      {/* hinge on the left edge of the doorway */}
      <group ref={door} position={[1.25, 0, 0]}>
        <Box size={[0.9, 1.9, 0.08]} color="#6b4f3a" position={[0.45, 0.95, 0]} />
      </group>
      <group ref={shut}><Sign text="ACCESS LOCKED" width={1.2} position={[1.7, 2.15, 0.05]} /></group>
      <group ref={open} visible={false}><Sign text="ACCESS GRANTED ✓" width={1.2} position={[1.7, 2.15, 0.05]} /></group>
    </>
  )
}

/* ── MMA predictor: two fighters in an octagon ─────────────── */
function Fighter({ color }: { color: string }) {
  return (
    <>
      <Box size={[0.4, 0.55, 0.25]} color={color} position={[0, 0.75, 0]} />
      <Box size={[0.3, 0.3, 0.3]} color="#e0b48c" position={[0, 1.2, 0]} />
      <Box size={[0.13, 0.48, 0.16]} color="#222222" position={[-0.12, 0.24, 0]} />
      <Box size={[0.13, 0.48, 0.16]} color="#222222" position={[0.12, 0.24, 0]} />
    </>
  )
}

export function Octagon() {
  const red = useRef<Group>(null)
  const white = useRef<Group>(null)
  const jab = useRef<Group>(null)
  const pick = useRef<Group>(null)
  const winner = useRef<Group>(null)
  const confetti = useRef<(Group | null)[]>([])

  // 8 second bout: trade jabs, haymaker at 4s, then the count and the celebration
  useShowtime((time) => {
    const t = time % 8
    const down = t > 4.25
    const swing = t > 3.9 && t < 4.5
    const punch = swing ? 1 : down ? 0 : Math.max(Math.sin(t * 5), 0) ** 4
    const fall = Math.min(Math.max((t - 4.25) / 0.45, 0), 1)

    red.current?.position.set(-0.55 + punch * 0.2, 0.4 + Math.abs(Math.sin(t * (down ? 9 : 6))) * (down ? 0.3 : 0.06), 0)
    // the winner raises the glove overhead
    jab.current?.position.set(down && !swing ? 0.1 : 0.25 + punch * 0.45, down && !swing ? 1.65 : swing ? 1.15 : 0.95, 0)
    if (white.current) {
      // knocked back, spinning flat onto the canvas with a little arc
      white.current.position.set(0.55 + fall * 0.15 + (down ? 0 : punch * 0.15), 0.4 + fall * 0.15 + Math.sin(fall * Math.PI) * 0.5, 0)
      white.current.rotation.z = down ? -fall * (Math.PI / 2) : -punch * 0.25
    }
    if (pick.current) pick.current.visible = !down
    if (winner.current) {
      winner.current.visible = down
      winner.current.scale.setScalar(1 + Math.abs(Math.sin(t * 6)) * 0.08)
    }
    confetti.current.forEach((bit, i) => {
      if (!bit) return
      bit.visible = down
      bit.position.set(((i * 37) % 31) / 9 - 1.7, 3 - (((t - 4.25) * 0.9 + i * 0.13) % 2.6), ((i * 53) % 29) / 10 - 1.4)
      bit.rotation.set(t * 3 + i, t * 2 + i, 0)
    })
  })

  return (
    <>
      <mesh position={[0, 0.2, 0]} rotation={[0, Math.PI / 8, 0]}>
        <cylinderGeometry args={[2, 2.1, 0.4, 8]} />
        <meshStandardMaterial color="#bdb6aa" />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8
        const mid = a + Math.PI / 8
        return (
          <group key={i}>
            <Box size={[0.09, 1, 0.09]} color="#222222" position={[Math.sin(a) * 1.9, 0.9, Math.cos(a) * 1.9]} />
            {[0.75, 1.05, 1.35].map((y) => (
              <Box key={y} size={[1.45, 0.03, 0.03]} color="#444444" position={[Math.sin(mid) * 1.76, y, Math.cos(mid) * 1.76]} turn={mid} />
            ))}
          </group>
        )
      })}
      <group ref={red}>
        <Fighter color="#e23838" />
        <group ref={jab} position={[0.25, 0.95, 0]}>
          <Box size={[0.22, 0.2, 0.2]} color="#e23838" position={[0, 0, 0]} />
        </group>
      </group>
      <group ref={white}><Fighter color="#f5f5f5" /></group>
      <group ref={pick}><Sign text="The model picks: RED" width={2.4} position={[0, 2.35, 0]} /></group>
      <group ref={winner} position={[0, 2.45, 0]} visible={false}>
        <Sign text="K.O.!  WINNER: RED" width={3.2} position={[0, 0, 0]} />
      </group>
      {Array.from({ length: 40 }, (_, i) => (
        <group key={i} ref={(g) => { confetti.current[i] = g }} visible={false}>
          <Box size={[0.09, 0.05, 0.01]} color={["#e23838", "#e8a045", "#f5f5f5", "#5aa9e6"][i % 4]} position={[0, 0, 0]} />
        </group>
      ))}
    </>
  )
}

/* ── EmploiFirst: applicants queueing for one desk ─────────── */
const APPLICANTS = ["#5aa9e6", "#7bc67e", "#c58be0", "#e8a045", "#e23838"]

export function HiringQueue() {
  const people = useRef<(Group | null)[]>([])

  useShowtime((t) => {
    people.current.forEach((person, i) => {
      if (!person) return
      // everyone steps up one place every two seconds; the front one loops to the back
      const turn = t / 2 + i
      const place = (Math.floor(turn) + Math.min((turn % 1) * 2.5, 1)) % APPLICANTS.length
      const hop = place > 4 ? 0 : Math.abs(Math.sin(Math.min((turn % 1) * 2.5, 1) * Math.PI)) * 0.18
      person.position.set(-2.4 + place * 0.75, hop, 0)
    })
  })

  return (
    <>
      <Box size={[0.8, 0.1, 1.2]} color="#8a6b4a" position={[1.8, 0.8, 0]} />
      <Box size={[0.7, 0.75, 1.1]} color="#5b4331" position={[1.8, 0.38, 0]} />
      <Box size={[0.08, 0.35, 0.5]} color="#222222" position={[1.8, 1.05, 0]} />
      <Box size={[0.5, 0.1, 0.5]} color="#e23838" position={[2.4, 0.5, 0]} />
      <Box size={[0.1, 0.7, 0.5]} color="#e23838" position={[2.65, 0.85, 0]} />
      {APPLICANTS.map((color, i) => (
        <group key={color} ref={(g) => { people.current[i] = g }}>
          <mesh position={[0, 0.5, 0]}>
            <capsuleGeometry args={[0.2, 0.45, 4, 12]} />
            <meshStandardMaterial color={color} />
          </mesh>
          <mesh position={[0, 1.15, 0]}>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshStandardMaterial color="#e0b48c" />
          </mesh>
          {/* résumé in hand */}
          <Box size={[0.02, 0.3, 0.22]} color="#ffffff" position={[0.24, 0.65, 0.1]} />
        </group>
      ))}
      <Sign text="NOW HIRING (1 seat)" width={1.8} position={[1.8, 2, 0]} />
    </>
  )
}
