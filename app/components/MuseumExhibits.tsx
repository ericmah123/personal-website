"use client"

import { useFrame } from "@react-three/fiber"
import { useEffect, useMemo, useRef, useState } from "react"
import { BoxGeometry, CanvasTexture, SRGBColorSpace, type BufferGeometry, type Group } from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { KIOSKS } from "@/lib/museumMove"
import Person, { type Look } from "./MuseumPeople"

type Vec = [number, number, number]

const BRASS = "#a8843f"

/* a 2D drawing as a texture, for signs and labels */
export function useDrawing(width: number, height: number, draw: (ctx: CanvasRenderingContext2D, font: string) => void, key: string) {
  return useMemo(() => {
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    // next/font hashes the family name, so ask the page what it is using
    draw(canvas.getContext("2d")!, getComputedStyle(document.body).fontFamily)
    const t = new CanvasTexture(canvas)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
    return t
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` says when the drawing changes
  }, [key])
}

/* museum placard: cream lettering on a dark plate in a brass frame */
export function Sign({ text, width, position }: { text: string; width: number; position: Vec }) {
  const height = width * (160 / 1024)
  const face = useDrawing(1024, 160, (ctx, font) => {
    ctx.fillStyle = "#17130f"
    ctx.fillRect(0, 0, 1024, 160)
    ctx.strokeStyle = BRASS
    ctx.lineWidth = 5
    ctx.strokeRect(14, 14, 996, 132)
    ctx.fillStyle = "#f4ead5"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    // shrink long lines to fit instead of squashing the letters
    let size = 96
    do ctx.font = `600 ${size--}px ${font}`
    while (ctx.measureText(text).width > 940)
    ctx.fillText(text, 512, 86)
  }, text)

  return (
    <group position={position}>
      <Box size={[width + 0.03, height + 0.03, 0.02]} color={BRASS} position={[0, 0, -0.012]} metal />
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={face} toneMapped={false} />
      </mesh>
    </group>
  )
}

// shared by size: the rail track alone is hundreds of identical pieces
const shapes = new Map<string, BufferGeometry>()
function shape(size: Vec) {
  const key = size.join()
  let made = shapes.get(key)
  if (!made) {
    const thin = Math.min(...size)
    // soft edges on furniture-sized things only; walls stay crisp and slivers stay cheap
    made = thin >= 0.08 && Math.max(...size) < 3.5 ? new RoundedBoxGeometry(...size, 2, Math.min(0.025, thin / 4)) : new BoxGeometry(...size)
    shapes.set(key, made)
  }
  return made
}

export function Box({ size, color, position, turn = 0, metal, glow }: { size: Vec; color: string; position: Vec; turn?: number; metal?: boolean; glow?: boolean }) {
  return (
    <mesh position={position} rotation={[0, turn, 0]} geometry={shape(size)}>
      <meshStandardMaterial color={color} roughness={metal ? 0.35 : 0.75} metalness={metal ? 0.55 : 0} emissive={glow ? color : "#000000"} emissiveIntensity={glow ? 0.9 : 0} />
    </mesh>
  )
}

/** What looking at something offers: press E to `run` it, or to `open` a dialog. */
export interface Use { label: string; run?: () => void; open?: number }

/* `done` stamps the visitor's ticket */
export interface ShowProps { done: () => void; played: boolean }

export function Button({ text, label, run, position }: { text: string; label: string; run?: () => void; position: Vec }) {
  // no `run` means nothing to do right now, so no prompt
  return (
    <group position={position} userData={{ use: run && ({ label, run } satisfies Use) }}>
      <Box size={[0.26, 0.04, 0.26]} color="#17130f" position={[0, 0.02, 0]} />
      <Box size={[0.045, 1.1, 0.045]} color={BRASS} position={[0, 0.58, 0]} metal />
      <group position={[0, 1.18, 0]} rotation={[-0.4, 0, 0]}>
        <Box size={[0.58, 0.28, 0.08]} color="#17130f" position={[0, 0, 0]} />
        <mesh position={[0, 0.065, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.055, 0.04, 24]} />
          <meshStandardMaterial color="#e23838" emissive="#e23838" emissiveIntensity={run ? 0.7 : 0.05} />
        </mesh>
        <Sign text={text} width={0.56} position={[0, -0.075, 0.056]} />
      </group>
    </group>
  )
}

const at = ([, x, z]: readonly [number, number, number]): Vec => [x, 0, z]

function useStill() {
  const still = useRef(false)
  useEffect(() => {
    still.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  }, [])
  return still
}

/* Animation clock that stays frozen for visitors who prefer reduced motion */
export function useShowtime(play: (t: number) => void) {
  const still = useStill()
  useFrame(({ clock }) => play(still.current ? 0 : clock.elapsedTime))
}

/* Seconds since the visitor set something off (-1 before that); reduced motion skips to the end */
function useAct(play: (since: number, clock: number, delta: number, still: boolean) => void) {
  const still = useStill()
  const from = useRef<number | null>(null)
  useFrame(({ clock }, delta) => {
    const since = from.current === null ? -1 : still.current ? 60 : (performance.now() - from.current) / 1000
    play(since, still.current ? 0 : clock.elapsedTime, delta, still.current)
  })
  return {
    start: () => { from.current = performance.now() },
    reset: () => { from.current = null },
  }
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

// raw, then the medallion layers
const CARGO = ["#6f737a", "#b07a3f", "#c9ccd1", "#e8c14a"]
const STATIONS = ["BRONZE", "SILVER", "GOLD"]
const LAP = 8

export function Railway({ done }: ShowProps) {
  const cars = useRef<(Group | null)[]>([])
  const [stage, setStage] = useState(0)
  const [live, setLive] = useState(false)
  const run = useAct((since) => {
    const p = Math.min(Math.max(since, 0) / LAP, 1)
    cars.current.forEach((car, i) => {
      if (!car) return
      // anticlockwise along the front, from the API to the tables, wagons trailing
      const { x, z, heading } = onTrack(Math.PI - p * Math.PI + i * 0.27)
      car.position.set(x, TOP + 0.08, z)
      car.rotation.y = heading + Math.PI
    })
    setStage(Math.min(3, Math.floor(p * 4)))
    setLive(p === 1)
    if (p === 1) done()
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
      <Box size={[0.4, 0.45, 0.55]} color="#8a2f2f" position={[-2.78, TOP + 0.22, 0]} />
      <Sign text="CN / CP API" width={1.1} position={[-2.4, TOP + 0.95, 0]} />
      {[0, 1, 2].map((i) => (
        <Box key={i} size={[0.4, 0.09, 0.6]} color={live ? "#e8c14a" : "#d8d8d8"} position={[2.78, TOP + 0.06 + i * 0.13, 0]} />
      ))}
      <Sign text="Query-ready tables" width={1.3} position={[2.4, TOP + 0.95, 0]} />
      {STATIONS.map((name, i) => {
        const { x, z } = onTrack(Math.PI - ((i + 1) / 4) * Math.PI, 1.22)
        return (
          <group key={name} position={[x, TOP, z]}>
            <Box size={[0.05, 0.3, 0.05]} color={CARGO[i + 1]} position={[0, 0.15, 0]} />
            <Sign text={name} width={0.8} position={[0, 0.36, 0]} />
          </group>
        )
      })}
      <Sign text={live ? "DATA: LIVE ✓ just refreshed" : "DATA: STALE, send the train"} width={2.8} position={[0, 2.25, 0]} />
      <Button text="SEND TRAIN" label="Send the train" run={run.start} position={at(KIOSKS.train)} />
      {["engine", "first", "second", "third"].map((key, i) => (
        <group key={key} ref={(g) => { cars.current[i] = g }}>
          <Box size={[0.26, 0.08, 0.42]} color="#222222" position={[0, 0.04, 0]} />
          <Box size={[0.22, 0.2, i === 0 ? 0.4 : 0.3]} color={i === 0 ? "#e23838" : CARGO[stage]} position={[0, 0.18, 0]} />
          {i === 0 && <Box size={[0.24, 0.16, 0.14]} color="#e23838" position={[0, 0.34, -0.12]} />}
        </group>
      ))}
    </>
  )
}

/* ── Data Storefront: a shop that hands over a box and unlocks the door ── */
const SHELVES = [
  ["SALES", "FINANCE", "ASSETS", "SAFETY"],
  ["RAIL", "PIPELINES", "PEOPLE", "MAPS"],
  ["COSTS", "VENDORS", "PROJECTS", "OUTAGES"],
]
const GOODS = ["#c8873a", "#3f7fa8", "#4f8f66", "#8d65a8"]
const SHOP_STEPS = ["Pick a data product off the shelf", "Requesting access…", "Ticket created, awaiting approval", "APPROVED ✓ the door is open →"]
const PAPER = "#f4ead5"

/* a boxed data product with a printed front */
function Product({ name, color }: { name: string; color: string }) {
  const label = useDrawing(256, 192, (ctx, font) => {
    ctx.fillStyle = PAPER
    ctx.fillRect(0, 0, 256, 192)
    ctx.fillStyle = color
    // a little bar chart, different for every product
    for (let i = 0; i < 4; i++) {
      const tall = 30 + ((name.charCodeAt(i % name.length) * 7) % 60)
      ctx.fillRect(52 + i * 42, 112 - tall, 28, tall)
    }
    ctx.fillStyle = "#17130f"
    ctx.textAlign = "center"
    ctx.font = `700 36px ${font}`
    ctx.fillText(name, 128, 160, 236)
  }, name)

  return (
    <>
      <Box size={[0.44, 0.34, 0.28]} color={color} position={[0, 0, 0]} />
      <mesh position={[0, 0, 0.142]}>
        <planeGeometry args={[0.32, 0.24]} />
        <meshBasicMaterial map={label} toneMapped={false} />
      </mesh>
    </>
  )
}

// outlives a trip to another page, like the stamp that goes with it
const delivery = { name: SHELVES[0][0], color: GOODS[0] }

export function Shop({ done, played }: ShowProps) {
  const parcel = useRef<Group>(null)
  const slip = useRef<Group>(null)
  const stamp = useRef<Group>(null)
  const door = useRef<Group>(null)
  const [picked, setPicked] = useState({ ...delivery, x: 0, y: 0 })
  const [step, setStep] = useState(0)

  // pick a box: it lands on the counter, a ticket prints, the stamp slams, the door opens
  const request = useAct((since, _clock, delta, still) => {
    const fly = Math.min(Math.max(since, 0) / 1.2, 1)
    if (parcel.current) {
      parcel.current.visible = since >= 0
      parcel.current.position.set(
        picked.x + (-0.4 - picked.x) * fly,
        picked.y + (1.24 - picked.y) * fly + Math.sin(fly * Math.PI) * 0.4,
        -0.65 + fly * 1.45,
      )
    }
    if (slip.current) {
      slip.current.visible = since > 1.2
      slip.current.position.y = 1.08 + Math.min(Math.max(since - 1.2, 0) / 0.8, 1) * 0.28
    }
    if (stamp.current) {
      stamp.current.visible = since > 2 && since < 2.7
      stamp.current.position.z = 0.86 + Math.max(2.5 - since, 0) * 0.7
    }
    setStep(since < 0 ? 0 : since < 1.2 ? 1 : since < 2.5 ? 2 : 3)
    if (since > 3) done()
    // once opened it stays open, so nobody gets shut in the back room
    if (door.current) door.current.rotation.y += ((played ? -1.5 : 0) - door.current.rotation.y) * (still ? 1 : Math.min(delta * 5, 1))
  })

  const form = useDrawing(256, 256, (ctx, font) => {
    ctx.fillStyle = PAPER
    ctx.fillRect(0, 0, 256, 256)
    ctx.fillStyle = "#17130f"
    ctx.font = `700 26px ${font}`
    ctx.fillText("ACCESS REQUEST", 20, 42)
    ctx.fillStyle = "#8a8174"
    for (let y = 76; y < 230; y += 32) ctx.fillRect(20, y, y % 64 ? 216 : 150, 8)
  }, "form")
  const mark = useDrawing(256, 96, (ctx, font) => {
    ctx.strokeStyle = ctx.fillStyle = "#b3261e"
    ctx.lineWidth = 8
    ctx.strokeRect(6, 6, 244, 84)
    ctx.textAlign = "center"
    ctx.font = `800 36px ${font}`
    ctx.fillText("APPROVED", 128, 61)
  }, "mark")

  return (
    <>
      {/* the stall: lit shelves in a wooden frame */}
      <Box size={[3.2, 2.7, 0.1]} color="#16242c" position={[-0.6, 1.35, -0.9]} />
      {[-2.15, 0.95].map((x) => <Box key={x} size={[0.16, 3.3, 0.2]} color="#4a2f1d" position={[x, 1.65, -0.78]} />)}
      <Box size={[3.4, 0.5, 0.2]} color="#4a2f1d" position={[-0.6, 3.4, -0.78]} />
      <Sign text="DATA STOREFRONT" width={2.9} position={[-0.6, 3.4, -0.66]} />
      {SHELVES.map((names, row) => {
        const y = 1.08 + row * 0.5
        return (
          <group key={row}>
            <Box size={[2.9, 0.05, 0.42]} color="#7a5232" position={[-0.6, y, -0.65]} />
            <Box size={[2.8, 0.015, 0.02]} color="#ffcf87" position={[-0.6, y - 0.035, -0.45]} glow />
            {names.map((name, i) => {
              const color = GOODS[(i + row) % 4]
              const x = -1.65 + i * 0.7
              const run = () => {
                Object.assign(delivery, { name, color })
                setPicked({ name, color, x, y: y + 0.2 })
                request.start()
              }
              return (
                <group key={name} position={[x, y + 0.2, -0.65]} userData={{ use: { label: `Request ${name.toLowerCase()} data`, run } satisfies Use }}>
                  <Product name={name} color={color} />
                </group>
              )
            })}
          </group>
        )
      })}

      {/* striped awning with a scalloped edge */}
      {Array.from({ length: 8 }, (_, i) => {
        const x = -2 + i * 0.4
        const color = i % 2 ? PAPER : "#b3302c"
        return (
          <group key={i}>
            <Box size={[0.4, 0.05, 0.75]} color={color} position={[x, 3.02, -0.42]} />
            <mesh position={[x, 3, -0.04]}>
              <circleGeometry args={[0.17, 16, Math.PI, Math.PI]} />
              <meshStandardMaterial color={color} />
            </mesh>
          </group>
        )
      })}
      <Sign text={SHOP_STEPS[step]} width={2.3} position={[-0.6, 2.65, -0.4]} />

      {/* counter with a stone top, slats, a brass rail and a ticket printer */}
      <Box size={[3.1, 0.96, 0.52]} color="#3d2718" position={[-0.6, 0.48, 0.78]} />
      {Array.from({ length: 15 }, (_, i) => (
        <Box key={i} size={[0.09, 0.8, 0.03]} color="#6e4a2d" position={[-2 + i * 0.2, 0.52, 1.05]} />
      ))}
      <Box size={[3.1, 0.035, 0.035]} color={BRASS} position={[-0.6, 0.12, 1.08]} metal />
      <Box size={[3.3, 0.09, 0.62]} color="#d9d2c3" position={[-0.6, 1.01, 0.8]} />
      <Box size={[0.5, 0.14, 0.34]} color="#23262b" position={[0.5, 1.12, 0.8]} />
      <Box size={[0.38, 0.012, 0.05]} color="#050505" position={[0.5, 1.195, 0.8]} />
      <group ref={slip} position={[0.5, 1.08, 0.8]} visible={false}>
        <mesh>
          <planeGeometry args={[0.34, 0.34]} />
          <meshBasicMaterial map={form} toneMapped={false} />
        </mesh>
        {step === 3 && (
          <mesh position={[0.02, -0.03, 0.004]} rotation={[0, 0, 0.22]}>
            <planeGeometry args={[0.27, 0.1]} />
            <meshBasicMaterial map={mark} transparent toneMapped={false} />
          </mesh>
        )}
      </group>
      <group ref={stamp} position={[0.5, 1.34, 0.86]} visible={false}>
        <Box size={[0.2, 0.09, 0.05]} color="#b3261e" position={[0, 0, 0]} />
        <Box size={[0.06, 0.06, 0.12]} color="#4a2f1d" position={[0, 0, 0.08]} />
      </group>
      <group ref={parcel} visible={false}>
        <Product name={picked.name} color={picked.color} />
      </group>

      {/* partition with the access door; the back room is behind it */}
      {[[-3.3, 2.2], [1.125, 0.25], [3.425, 1.95]].map(([x, width]) => (
        <group key={x}>
          <Box size={[width, 3.2, 0.1]} color="#22393c" position={[x, 1.6, 0]} />
          <Box size={[width, 0.08, 0.13]} color={BRASS} position={[x, 1, 0]} metal />
        </group>
      ))}
      {[-2.2, 1.05].map((x) => <Box key={x} size={[0.1, 2.6, 0.9]} color="#22393c" position={[x, 1.3, -0.45]} />)}
      <Box size={[1.2, 1, 0.1]} color="#22393c" position={[1.85, 2.7, 0]} />
      {[1.22, 2.48].map((x) => <Box key={x} size={[0.08, 2.28, 0.16]} color={BRASS} position={[x, 1.14, 0]} metal />)}
      <Box size={[1.34, 0.08, 0.16]} color={BRASS} position={[1.85, 2.24, 0]} metal />
      {/* hinge on the left edge of the doorway */}
      <group ref={door} position={[1.25, 0, 0]}>
        <Box size={[1.18, 2.2, 0.07]} color="#4a2f1d" position={[0.6, 1.1, 0]} />
        <Box size={[0.7, 0.6, 0.09]} color="#9fd3d8" position={[0.6, 1.6, 0]} metal />
        <Box size={[0.7, 0.6, 0.09]} color="#6e4a2d" position={[0.6, 0.6, 0]} />
        <Box size={[0.07, 0.2, 0.15]} color={BRASS} position={[1.04, 1.05, 0]} metal />
      </group>
      <Box size={[0.16, 0.26, 0.06]} color="#17130f" position={[2.68, 1.2, 0.08]} />
      <Box size={[0.08, 0.05, 0.02]} color={played ? "#46d17a" : "#ff4b4b"} position={[2.68, 1.27, 0.115]} glow />
      <Sign text={played ? "ACCESS GRANTED ✓" : "ACCESS LOCKED"} width={1.2} position={[1.85, 2.45, 0.08]} />

      {/* back room: what you asked for, delivered */}
      <Box size={[0.8, 0.06, 0.34]} color={BRASS} position={[1.9, 0.03, -3.27]} metal />
      <Box size={[0.56, 0.85, 0.28]} color="#17130f" position={[1.9, 0.48, -3.27]} />
      <Box size={[0.6, 0.03, 0.3]} color="#ffcf87" position={[1.9, 0.92, -3.27]} glow />
      <group position={[1.9, 1.12, -3.27]} visible={played}><Product name={picked.name} color={picked.color} /></group>
      {[0.5, 3.3].map((x) => (
        <group key={x} position={[x, 0, -3.27]}>
          <Box size={[0.7, 2, 0.3]} color="#1b1e23" position={[0, 1, 0]} />
          {Array.from({ length: 8 }, (_, i) => (
            <group key={i}>
              <Box size={[0.6, 0.15, 0.02]} color="#30353d" position={[0, 0.3 + i * 0.21, 0.155]} />
              <Box size={[0.05, 0.03, 0.02]} color={i % 3 ? "#46d17a" : "#ffcf87"} position={[0.22, 0.3 + i * 0.21, 0.17]} glow />
            </group>
          ))}
        </group>
      ))}
      <Sign text="Access provisioned in Active Directory" width={1.5} position={[1.9, 1.9, -3.38]} />
    </>
  )
}

/* ── MMA predictor: a fight night in the octagon ───────────── */
const RED = "#c8202c"
const BLUE = "#1f4fbf"
const FIGHTERS: Record<"red" | "blue", Look> = {
  red: { skin: "#c68b63", hair: "#1c1410", bottom: RED, shorts: true, gloves: RED },
  blue: { skin: "#e3b592", hair: "#7a4a24", bottom: BLUE, shorts: true, gloves: BLUE },
}
const REF: Look = { skin: "#8d5b3c", hair: "#120d0a", top: "#16161a", bottom: "#16161a", shoes: "#16161a" }
// staged numbers for the show, chosen to back the pick
const TAPE = ["Sig. strikes / min   5.1  vs  3.4", "Takedown defence   78%  vs  61%", "Last five fights   4–1  vs  2–3"]
const GUARD = { lift: 0.75, bend: 2.1 }
const MAT = 0.4
const CORNERS = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2 + Math.PI / 8)

/* the cage: padded posts, chain-link panels and a padded top rail */
function Cage() {
  const link = useDrawing(512, 256, (ctx) => {
    ctx.strokeStyle = "#8d9096"
    ctx.lineWidth = 3
    for (let x = -256; x < 768; x += 32) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x + 256, 256)
      ctx.moveTo(x + 256, 0)
      ctx.lineTo(x, 256)
      ctx.stroke()
    }
  }, "chain-link")

  return (
    <>
      {CORNERS.map((a, i) => {
        const mid = a + Math.PI / 8
        const pad = i === 1 || i === 2 ? BLUE : i === 5 || i === 6 ? RED : "#101013"
        return (
          <group key={i}>
            <mesh position={[Math.sin(a) * 1.92, MAT + 0.58, Math.cos(a) * 1.92]}>
              <cylinderGeometry args={[0.075, 0.075, 1.16, 16]} />
              <meshStandardMaterial color={pad} />
            </mesh>
            <group position={[Math.sin(mid) * 1.775, MAT, Math.cos(mid) * 1.775]} rotation={[0, mid, 0]}>
              <mesh position={[0, 0.56, 0]}>
                <planeGeometry args={[1.47, 1.04]} />
                <meshBasicMaterial map={link} transparent alphaTest={0.4} side={2} />
              </mesh>
              <Box size={[1.47, 0.09, 0.09]} color="#101013" position={[0, 1.12, 0]} />
              <Box size={[1.47, 0.07, 0.07]} color="#101013" position={[0, 0.04, 0]} />
            </group>
          </group>
        )
      })}
    </>
  )
}

export function Octagon({ done }: ShowProps) {
  const red = useRef<Group>(null)
  const blue = useRef<Group>(null)
  const ref = useRef<Group>(null)
  const redArm = useRef<Group>(null)
  const blueArm = useRef<Group>(null)
  const refArm = useRef<Group>(null)
  const confetti = useRef<(Group | null)[]>([])
  const [corner, setCorner] = useState<"RED" | "BLUE" | null>(null)
  const [over, setOver] = useState(false)

  // after the bell: trade jabs, big right hand at 4s, then the referee raises red's arm
  const bout = useAct((since, clock) => {
    const waiting = since < 0
    const t = waiting ? clock : since
    const down = !waiting && t > 4.25
    const swing = !waiting && t > 3.9 && t < 4.5
    const jab = (offset: number) => (waiting || t > 3.9 ? 0 : Math.max(Math.sin(t * 5 + offset), 0) ** 6)
    const fall = Math.min(Math.max((t - 4.25) / 0.5, 0), 1)
    const bounce = down ? 0 : Math.abs(Math.sin(clock * 5)) * 0.035
    // 0 to 1 as red and the referee walk forward for the decision
    const win = down ? Math.min(Math.max((t - 4.9) / 0.8, 0), 1) : 0
    const mix = (from: number, to: number) => from + (to - from) * win

    setOver(down)
    if (down) done()
    red.current?.position.set(mix(-0.42 + (swing ? 0.14 : jab(0) * 0.08), -0.2), MAT + bounce, mix(0, 0.75))
    if (red.current) red.current.rotation.y = mix(Math.PI / 2, 0)
    // punching straightens the arm out from the guard; the win sends it overhead
    const arm = (pivot: Group | null, reach: number) => {
      if (!pivot) return
      pivot.rotation.x = -(GUARD.lift + reach * 0.9)
      pivot.children.at(-1)!.rotation.x = -GUARD.bend * (1 - reach)
    }
    arm(redArm.current, swing ? 1 : jab(0))
    arm(blueArm.current, jab(2.5))
    if (win > 0 && redArm.current) {
      redArm.current.rotation.x = -mix(GUARD.lift, 3)
      redArm.current.children.at(-1)!.rotation.x = -mix(GUARD.bend, 0)
    }
    if (blue.current) {
      // flat on the canvas: the feet slide forward so the head lands inside the cage
      blue.current.position.set(0.42 - fall * 0.54, MAT + fall * 0.12 + Math.sin(fall * Math.PI) * 0.2, -fall * 0.15)
      blue.current.rotation.set(-fall * (Math.PI / 2), -Math.PI / 2, 0, "YXZ")
    }
    ref.current?.position.set(mix(0, -0.8), MAT, mix(-0.9, 0.7))
    if (refArm.current) refArm.current.rotation.x = -mix(0.1, 2.7)
    confetti.current.forEach((bit, i) => {
      if (!bit) return
      bit.visible = down
      bit.position.set(((i * 37) % 31) / 9 - 1.7, 3.2 - (((t - 4.25) * 0.9 + i * 0.13) % 2.7), ((i * 53) % 29) / 10 - 1.4)
      bit.rotation.set(t * 3 + i, t * 2 + i, 0)
    })
  })

  const screen = over
    ? ["RED WINS BY KO", corner === null ? "The model called it" : corner === "RED" ? "You and the model called it" : "The model beat you this time"]
    : ["TALE OF THE TAPE", "RED  vs  BLUE", ...TAPE, `MODEL: RED 68%${corner ? `   ·   YOU: ${corner}` : ""}`]
  const board = useDrawing(1024, 640, (ctx, font) => {
    ctx.fillStyle = "#08080b"
    ctx.fillRect(0, 0, 1024, 640)
    ctx.fillStyle = RED
    ctx.fillRect(0, 0, 512, 14)
    ctx.fillStyle = BLUE
    ctx.fillRect(512, 0, 512, 14)
    ctx.textAlign = "center"
    screen.forEach((line, i) => {
      ctx.fillStyle = i === 0 ? "#ffffff" : i === screen.length - 1 ? "#ffb547" : "#c9ccd4"
      ctx.font = `${i === 0 ? 800 : 600} ${i === 0 ? 76 : 44}px ${font}`
      ctx.fillText(line, 512, (over ? 270 : 108) + i * (over ? 110 : 92), 980)
    })
  }, screen.join())

  return (
    <>
      {/* black apron, grey canvas and the painted centre */}
      <mesh position={[0, MAT / 2, 0]} rotation={[0, Math.PI / 8, 0]}>
        <cylinderGeometry args={[2.04, 2.1, MAT, 8]} />
        <meshStandardMaterial color="#101013" />
      </mesh>
      <mesh position={[0, MAT + 0.004, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 8 - Math.PI / 2]}>
        <circleGeometry args={[1.88, 8]} />
        <meshStandardMaterial color="#cfcac0" />
      </mesh>
      <mesh position={[0, MAT + 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.62, 0.72, 48]} />
        <meshBasicMaterial color={RED} />
      </mesh>
      <Cage />

      {/* light rig */}
      {CORNERS.map((a) => {
        const mid = a + Math.PI / 8
        return <Box key={a} size={[1.6, 0.08, 0.1]} color="#fff2d6" position={[Math.sin(mid) * 1.9, 3.7, Math.cos(mid) * 1.9]} turn={mid} glow />
      })}

      <group ref={red}><Person look={FIGHTERS.red} {...GUARD} punch={redArm} /></group>
      <group ref={blue}><Person look={FIGHTERS.blue} {...GUARD} punch={blueArm} /></group>
      <group ref={ref}><Person look={REF} punch={refArm} /></group>

      <group position={[0, 2.85, -2.5]}>
        <Box size={[2.7, 1.72, 0.1]} color="#101013" position={[0, 0, -0.06]} />
        <mesh>
          <planeGeometry args={[2.56, 1.6]} />
          <meshBasicMaterial map={board} toneMapped={false} />
        </mesh>
      </group>
      {(["RED", "BLUE"] as const).map((side) => (
        <Button
          key={side}
          text={`PICK ${side}`}
          label={`Back the ${side.toLowerCase()} corner`}
          run={() => { setCorner(side); bout.reset() }}
          position={at(side === "RED" ? KIOSKS.red : KIOSKS.blue)}
        />
      ))}
      <Button text="RING BELL" label="Ring the bell" run={bout.start} position={at(KIOSKS.bell)} />
      {Array.from({ length: 40 }, (_, i) => (
        <group key={i} ref={(g) => { confetti.current[i] = g }} visible={false}>
          <Box size={[0.09, 0.05, 0.01]} color={[RED, "#e8a045", "#f5f5f5", BLUE][i % 4]} position={[0, 0, 0]} />
        </group>
      ))}
    </>
  )
}

/* ── EmploiFirst: you are the student, applying to a posting meant for you ── */
const STUDENTS: Look[] = [
  { skin: "#e3b592", hair: "#3a2416", top: "#3f6ea8", bottom: "#2c2f36", shoes: "#e8e4da" },
  { skin: "#8d5b3c", hair: "#140f0c", top: "#e8e4da", bottom: "#4a4038", shoes: "#2a1c12" },
  { skin: "#c68b63", hair: "#1c1410", top: "#4f8f66", bottom: "#2b3440", shoes: "#e8e4da" },
  { skin: "#f0c7a4", hair: "#b0773a", top: "#8d65a8", bottom: "#23252b", shoes: "#17130f" },
]
const SEATS = [-2.4, -1.75, 1.75, 2.4]
const POSTINGS = [
  { title: "Software Intern", when: "Summer, 4 months", color: "#3f6ea8" },
  { title: "Data Co-op", when: "8 month placement", color: "#4f8f66" },
  { title: "Junior Web Dev", when: "Part-time", color: "#8c2f2f" },
]
const STAGES = ["Sent", "Seen", "Interview"]
// the screen: world size, texture size, and where each listing sits on the texture
const WIDE = 2.2
const TALL = 1.48
const ROW = { first: 150, step: 190, height: 170 }

function Chair({ position }: { position: Vec }) {
  return (
    <group position={position}>
      <Box size={[0.48, 0.07, 0.46]} color="#8c2f2f" position={[0, 0.43, 0]} />
      <Box size={[0.48, 0.55, 0.07]} color="#8c2f2f" position={[0, 0.78, -0.23]} />
      {[-0.2, 0.2].map((x) => [-0.2, 0.18].map((z) => (
        <Box key={`${x}${z}`} size={[0.04, 0.4, 0.04]} color="#23262b" position={[x, 0.2, z]} metal />
      )))}
    </group>
  )
}

export function HiringQueue({ done }: ShowProps) {
  const [job, setJob] = useState<number | null>(null)
  const [stage, setStage] = useState(0)

  // your application moves along: sent, seen, then the reply
  const application = useAct((since) => {
    const reached = since < 0 ? 0 : Math.min(STAGES.length, 1 + Math.floor(since / 1.4))
    setStage(reached)
    if (reached === STAGES.length) done()
  })

  const screen = useDrawing(1280, 860, (ctx, font) => {
    ctx.fillStyle = "#f6f4ef"
    ctx.fillRect(0, 0, 1280, 860)
    ctx.fillStyle = "#17130f"
    ctx.fillRect(0, 0, 1280, 120)
    ctx.fillStyle = "#ffffff"
    ctx.font = `700 54px ${font}`
    ctx.fillText("EmploiFirst", 40, 80)
    ctx.textAlign = "right"
    ctx.font = `500 36px ${font}`
    ctx.fillText("Open roles", 1240, 76)

    POSTINGS.forEach((posting, i) => {
      const y = ROW.first + i * ROW.step
      const mine = job === i
      ctx.textAlign = "left"
      ctx.fillStyle = "#ffffff"
      ctx.fillRect(32, y, 1216, ROW.height)
      ctx.fillStyle = posting.color
      ctx.fillRect(32, y, 14, ROW.height)
      ctx.fillStyle = "#17130f"
      ctx.font = `700 52px ${font}`
      ctx.fillText(posting.title, 84, y + 74)
      ctx.fillStyle = "#5c554a"
      ctx.font = `500 36px ${font}`
      ctx.fillText(posting.when, 84, y + 132)
      ctx.textAlign = "center"
      if (!mine) {
        ctx.fillStyle = "#17130f"
        ctx.fillRect(1010, y + 48, 200, 74)
        ctx.fillStyle = "#ffffff"
        ctx.font = `700 34px ${font}`
        ctx.fillText("Apply", 1110, y + 97)
        return
      }
      // the listing you applied to shows where your application is
      STAGES.forEach((name, step) => {
        const x = 790 + step * 180
        ctx.fillStyle = step < stage ? "#2f7d4f" : "#d6d1c6"
        if (step) ctx.fillRect(x - 154, y + 64, 128, 8)
        ctx.beginPath()
        ctx.arc(x, y + 68, 26, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = "#17130f"
        ctx.font = `600 28px ${font}`
        ctx.fillText(name, x, y + 138)
      })
    })

    ctx.textAlign = "center"
    ctx.fillStyle = "#8c2f2f"
    ctx.font = `600 40px ${font}`
    ctx.fillText(
      stage === STAGES.length ? "Interview booked. Good luck!" : job === null ? "Pick a role and apply." : "You can see where you stand.",
      640, 780,
    )
  }, `${job}${stage}`)

  return (
    <>
      <group position={[0, 1.38, 0.55]}>
        <Box size={[WIDE + 0.12, TALL + 0.12, 0.08]} color="#17130f" position={[0, 0, -0.05]} />
        <mesh>
          <planeGeometry args={[WIDE, TALL]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
        {/* an unseen touch area over each listing */}
        {POSTINGS.map((posting, i) => {
          const run = () => {
            setJob(i)
            application.start()
          }
          const middle = ROW.first + i * ROW.step + ROW.height / 2
          return (
            <mesh key={posting.title} position={[0, TALL / 2 - (middle / 860) * TALL, 0.005]} userData={{ use: { label: `Apply: ${posting.title}`, run } satisfies Use }}>
              <planeGeometry args={[WIDE, (ROW.height / 860) * TALL]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          )
        })}
      </group>
      {[-0.9, 0.9].map((x) => <Box key={x} size={[0.07, 0.62, 0.07]} color="#23262b" position={[x, 0.31, 0.5]} metal />)}

      {/* fellow students waiting, backpacks at their feet */}
      {STUDENTS.map((look, i) => (
        <group key={look.top} position={[SEATS[i], 0, -0.4]}>
          <Chair position={[0, 0, 0]} />
          <group position={[0, -0.42, 0]}><Person look={look} lift={0.25} bend={1.1} sitting /></group>
          <Box size={[0.2, 0.28, 0.16]} color={["#c8873a", "#2f4858", "#8c2f2f", "#4a5a3a"][i]} position={[0.2, 0.14, 0.45]} />
        </group>
      ))}
    </>
  )
}
