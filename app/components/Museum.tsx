"use client"

// three + @react-three/fiber: needed to render the walkable 3D room
import { Canvas, useFrame } from "@react-three/fiber"
import Link from "next/link"
import { useEffect, useRef, useState, type RefObject } from "react"
import { projects } from "@/lib/projects"
import { ROOMS, WALLS, roomAt, walk } from "@/lib/museumMove"
import { Box, HiringQueue, Octagon, Railway, Shop, Sign } from "./MuseumExhibits"
import { Arena, Boutique, Office, RailYard } from "./MuseumRooms"
import Whirlpool from "./Whirlpool"

const clampPitch = (pitch: number) => Math.max(-1.2, Math.min(1.2, pitch))

interface Controls {
  held: Set<string>
  yaw: number
  pitch: number
}

const SHOWS = [
  [RailYard, Railway],
  [Boutique, Shop],
  [Arena, Octagon],
  [Office, HiringQueue],
]

function Building() {
  return (
    <>
      <color attach="background" args={["#0f0f0f"]} />
      <hemisphereLight args={["#ffffff", "#777777", 1.6]} />
      <Box size={[22, 0.1, 18]} color="#2a2523" position={[0, -0.05, 0]} />
      {WALLS.map((w) => (
        <Box key={`${w.x},${w.z}`} size={[w.hx * 2, 4, w.hz * 2]} color="#3a3736" position={[w.x, 2, w.z]} />
      ))}
      <pointLight position={[0, 3.5, 0]} intensity={16} color="#ffe2bd" />
      <Sign text="The Museum of Things I Built" width={3.6} position={[0, 2.4, -8.85]} />

      {ROOMS.map((room, i) => {
        const [Theme, Show] = SHOWS[i]
        const side = Math.sign(room.x)
        return (
          <group key={projects[i].name}>
            {/* lintel and name over the doorway */}
            <Box size={[0.2, 1.6, 2.4]} color="#e23838" position={[side * 2, 3.2, room.z]} />
            <group position={[side * 1.87, 2.75, room.z]} rotation={[0, room.turn, 0]}>
              <Sign text={projects[i].name} width={2.3} position={[0, 0, 0]} />
            </group>
            <group position={[room.x, 0, room.z]} rotation={[0, room.turn, 0]}>
              <Theme />
              <group position={[0, 0, -1]}><Show /></group>
            </group>
          </group>
        )
      })}
    </>
  )
}

function Walker({ controls, onNear }: { controls: RefObject<Controls>; onNear: (exhibit: number) => void }) {
  const turned = useRef(0) // from keys and buttons; dragging lives in controls.yaw

  useFrame(({ camera }, delta) => {
    const c = controls.current
    const axis = (plus: string, minus: string) => Number(c.held.has(plus)) - Number(c.held.has(minus))
    const dt = Math.min(delta, 0.05)
    turned.current += axis("arrowleft", "arrowright") * dt * 1.8
    const yaw = c.yaw + turned.current
    const forward = axis("w", "s") || axis("arrowup", "arrowdown")
    const next = walk(camera.position, yaw, forward, axis("d", "a"), dt * 3)
    camera.position.set(next.x, 1.7, next.z)
    camera.rotation.set(c.pitch, yaw, 0, "YXZ")
    onNear(roomAt(next))
  })
  return null
}

const PAD = [
  { key: "w", label: "Walk forward", icon: "↑" },
  { key: "arrowleft", label: "Turn left", icon: "↺" },
  { key: "s", label: "Walk back", icon: "↓" },
  { key: "arrowright", label: "Turn right", icon: "↻" },
]

export default function Museum() {
  const controls = useRef<Controls>({ held: new Set(), yaw: 0, pitch: -0.2 })
  const drag = useRef<{ x: number; y: number } | null>(null)
  const [near, setNear] = useState(-1)
  const exhibit = projects[near]
  const [locked, setLocked] = useState(false)

  // FPS mouse look: while the pointer is locked, every mouse movement turns the view
  useEffect(() => {
    const change = () => setLocked(!!document.pointerLockElement)
    const look = (e: MouseEvent) => {
      if (!document.pointerLockElement) return
      const c = controls.current
      c.yaw -= e.movementX * 0.0025
      c.pitch = clampPitch(c.pitch - e.movementY * 0.0025)
    }
    document.addEventListener("pointerlockchange", change)
    document.addEventListener("mousemove", look)
    return () => {
      document.removeEventListener("pointerlockchange", change)
      document.removeEventListener("mousemove", look)
      if (document.pointerLockElement) document.exitPointerLock()
    }
  }, [])

  useEffect(() => {
    const held = controls.current.held
    const down = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      if (e.metaKey || e.ctrlKey || !(key.startsWith("arrow") || "wasd".includes(key))) return
      e.preventDefault()
      held.add(key)
    }
    const up = (e: KeyboardEvent) => held.delete(e.key.toLowerCase())
    const clear = () => held.clear()
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)
    window.addEventListener("blur", clear)
    return () => {
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
      window.removeEventListener("blur", clear)
    }
  }, [])

  return (
    <div
      className="museum"
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") {
          drag.current = { x: e.clientX, y: e.clientY }
        } else if (e.target instanceof HTMLCanvasElement) {
          // browsers refuse a re-lock right after Esc; the next click works
          Promise.resolve(e.target.requestPointerLock()).catch(() => {})
        }
      }}
      onPointerUp={() => { drag.current = null }}
      onPointerLeave={() => { drag.current = null }}
      onPointerMove={(e) => {
        if (!drag.current) return
        const c = controls.current
        c.yaw += (e.clientX - drag.current.x) * 0.004
        c.pitch = clampPitch(c.pitch + (e.clientY - drag.current.y) * 0.003)
        drag.current = { x: e.clientX, y: e.clientY }
      }}
    >
      <Canvas camera={{ position: [0, 1.7, 8], fov: 65 }} dpr={[1, 2]}>
        <Building />
        <Walker controls={controls} onNear={setNear} />
      </Canvas>

      <Link href="/#projects" className="museum-exit glass">← Leave museum</Link>

      <div className="museum-placard" aria-live="polite">
        {exhibit ? (
          <>
            <h1>{exhibit.name}</h1>
            <p>{exhibit.description}</p>
            {exhibit.links && (
              <p>
                {exhibit.links.map((link) => (
                  <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">{link.label} ↗</a>
                ))}
                {locked && " (press Esc to click)"}
              </p>
            )}
          </>
        ) : (
          <p>Step through a doorway.</p>
        )}
      </div>

      <p className="museum-help">
        {locked ? "W A S D to move · Esc to free the mouse" : "Click to look around with your mouse"}
      </p>
      {locked && <div className="museum-crosshair" aria-hidden="true" />}
      <Whirlpool direction="out" />

      <div className="museum-pad">
        {PAD.map(({ key, label, icon }) => (
          <button
            key={key}
            aria-label={label}
            onPointerDown={(e) => { e.stopPropagation(); controls.current.held.add(key) }}
            onPointerUp={() => controls.current.held.delete(key)}
            onPointerLeave={() => controls.current.held.delete(key)}
            onPointerCancel={() => controls.current.held.delete(key)}
          >
            {icon}
          </button>
        ))}
      </div>
    </div>
  )
}
