"use client"

// three + @react-three/fiber: needed to render the walkable 3D room
import { Canvas, useFrame } from "@react-three/fiber"
import { useEffect, useRef, useState, type ComponentType, type RefObject } from "react"
import { flushSync } from "react-dom"
import type { Object3D } from "three"
import { contact } from "@/lib/contact"
import { projects } from "@/lib/projects"
import { ROOMS, WALLS, entrance, isMoveKey, walk } from "@/lib/museumMove"
import { Box, HiringQueue, Octagon, Railway, Shop, Sign, type ShowProps, type Use } from "./MuseumExhibits"
import { Arena, Boutique, Office, RailYard } from "./MuseumRooms"
import Plaque from "./MuseumPlaque"

const clampPitch = (pitch: number) => Math.max(-1.2, Math.min(1.2, pitch))

interface Controls {
  held: Set<string>
  yaw: number
  pitch: number
}

// where you stood and what you played; module scope so it outlives a trip to another page, gone on reload
const visit: { spot?: { x: number; z: number; yaw: number; pitch: number }; stamps?: number[] } = {}

const SHOWS: [ComponentType, ComponentType<ShowProps>][] = [
  [RailYard, Railway],
  [Boutique, Shop],
  [Arena, Octagon],
  [Office, HiringQueue],
]

const CONTACT = projects.length

// walk up from what the ray hit to whatever offers an action
function offerOf(object: Object3D | null): Use | undefined {
  for (let o = object; o; o = o.parent) if (o.userData.use) return o.userData.use
}

function Building({ stamps, onStamp }: { stamps: number[]; onStamp: (room: number) => void }) {
  const unlocked = stamps.length === projects.length
  const say: Use | undefined = unlocked ? { label: "Say hi to Eric", open: CONTACT } : undefined
  return (
    <>
      <color attach="background" args={["#0f0f0f"]} />
      <hemisphereLight args={["#ffffff", "#777777", 1.6]} />
      <Box size={[22, 0.1, 18]} color="#2a2523" position={[0, -0.05, 0]} />
      {WALLS.map((w) => (
        <group key={`${w.x},${w.z}`}>
          <Box size={[w.hx * 2, 4, w.hz * 2]} color="#3a3736" position={[w.x, 2, w.z]} />
          {/* brass skirting */}
          <Box size={[w.hx * 2 + 0.04, 0.12, w.hz * 2 + 0.04]} color="#6b5427" position={[w.x, 0.06, w.z]} metal />
        </group>
      ))}
      {/* ceiling, track lights and a red runner down the corridor */}
      <Box size={[22, 0.1, 18]} color="#2b2725" position={[0, 4.05, 0]} />
      {[-6, -2, 2, 6].map((z) => <Box key={z} size={[0.9, 0.04, 0.18]} color="#ffe2bd" position={[0, 3.98, z]} glow />)}
      <Box size={[1.6, 0.02, 17.6]} color="#6e1f22" position={[0, 0.01, 0]} />
      {[-0.74, 0.74].map((x) => <Box key={x} size={[0.04, 0.022, 17.6]} color="#a8843f" position={[x, 0.012, 0]} metal />)}
      <pointLight position={[0, 3.5, 0]} intensity={16} color="#ffe2bd" />
      <Sign text="The Museum of Things I Built" width={3.6} position={[0, 2.4, -8.85]} />
      <group position={[0, 1.3, -8.85]} userData={{ use: say }}>
        <Box size={[2.1, 0.5, 0.04]} color={unlocked ? "#e8c14a" : "#4a4644"} position={[0, 0, 0]} />
        <Sign text={unlocked ? "ALL STAMPED! Say hi ✓" : "Locked: collect 4 stamps"} width={1.9} position={[0, 0, 0.03]} />
      </group>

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
              <Plaque project={projects[i]} room={i} />
              {/* soft shadow that sits the exhibit on the floor */}
              <mesh position={[0, 0.056, -1]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.25, 0.8, 1]}>
                <circleGeometry args={[2.4, 40]} />
                <meshBasicMaterial color="#000000" transparent opacity={0.22} depthWrite={false} />
              </mesh>
              <group position={[0, 0, -1]}><Show done={() => onStamp(i)} played={stamps.includes(i)} /></group>
            </group>
          </group>
        )
      })}
    </>
  )
}

interface WalkerProps {
  controls: RefObject<Controls>
  progress: RefObject<number>
  inside: boolean
  doorOpen: boolean
  onAim: (use?: Use) => void
}

function Walker({ controls, progress, inside, doorOpen, onAim }: WalkerProps) {
  const turned = useRef(0) // from keys and buttons; dragging lives in controls.yaw

  useFrame(({ camera, raycaster, pointer, scene }, delta) => {
    if (!inside) {
      onAim()
      // been in before: stay put and let the fade do the work, so nothing jumps
      if (visit.spot) {
        camera.rotation.set(visit.spot.pitch, visit.spot.yaw, 0, "YXZ")
        return
      }
      // first time on the way in: scrolling does the walking
      const step = entrance(progress.current)
      camera.position.set(0, 1.7 + step.bob, step.z)
      camera.rotation.set(-0.2, 0, 0, "YXZ")
      return
    }
    const c = controls.current
    const axis = (plus: string, minus: string) => Number(c.held.has(plus)) - Number(c.held.has(minus))
    const dt = Math.min(delta, 0.05)
    turned.current += axis("arrowleft", "arrowright") * dt * 1.8
    const yaw = c.yaw + turned.current
    const forward = axis("w", "s") || axis("arrowup", "arrowdown")
    const next = walk(camera.position, yaw, forward, axis("d", "a"), dt * 3, doorOpen)
    camera.position.set(next.x, 1.7, next.z)
    camera.rotation.set(c.pitch, yaw, 0, "YXZ")
    visit.spot = { x: next.x, z: next.z, yaw, pitch: c.pitch }
    // usable only with the middle of the view on it, from close by; walls block the ray
    raycaster.setFromCamera(pointer.set(0, 0), camera)
    const seen = raycaster.intersectObjects(scene.children).find((hit) => {
      for (let o: Object3D | null = hit.object; o; o = o.parent) if (!o.visible) return false
      return true
    })
    onAim(seen && seen.distance < 2.6 ? offerOf(seen.object) : undefined)
  })
  return null
}

const PAD = [
  { key: "w", label: "Walk forward", icon: "↑" },
  { key: "arrowleft", label: "Turn left", icon: "↺" },
  { key: "s", label: "Walk back", icon: "↓" },
  { key: "arrowright", label: "Turn right", icon: "↻" },
]

export interface MuseumProps {
  progress: RefObject<number>
  inside: boolean
  visible: boolean
}

export default function Museum({ progress, inside, visible }: MuseumProps) {
  const controls = useRef<Controls>({ held: new Set(), yaw: visit.spot?.yaw ?? 0, pitch: visit.spot?.pitch ?? -0.2 })
  const drag = useRef<{ x: number; y: number } | null>(null)
  const aimed = useRef<Use | undefined>(undefined)
  const [aim, setAim] = useState("")
  const [reading, setReading] = useState(0)
  const exhibit = projects[reading]
  const [stamps, setStamps] = useState(visit.stamps ?? [])
  const [locked, setLocked] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)

  // browsers refuse a lock now and then (right after Esc, say); the next click on the room still works
  function lockMouse(canvas: HTMLCanvasElement | null | undefined) {
    Promise.resolve(canvas?.requestPointerLock()).catch(() => {})
  }

  function act() {
    const target = aimed.current
    if (target?.open === undefined) return target?.run?.()
    controls.current.held.clear()
    // free the mouse so the links can be clicked
    if (document.pointerLockElement) document.exitPointerLock()
    flushSync(() => setReading(target.open!))
    dialog.current?.showModal()
  }

  function onAim(target?: Use) {
    aimed.current = target
    setAim(target?.label ?? "")
  }

  function onStamp(room: number) {
    setStamps((had) => (had.includes(room) ? had : (visit.stamps = [...had, room])))
  }

  // walking back out: hand the mouse back to the page
  useEffect(() => {
    if (inside) return
    if (document.pointerLockElement) document.exitPointerLock()
    dialog.current?.close()
    controls.current.held.clear()
  }, [inside])

  useEffect(() => {
    if (!inside) return
    const interact = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "e" || e.repeat || e.metaKey || e.ctrlKey) return
      if (dialog.current?.open) dialog.current.close()
      else act()
    }
    window.addEventListener("keydown", interact)
    return () => window.removeEventListener("keydown", interact)
  }, [inside])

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
    if (!inside) return
    const held = controls.current.held
    const down = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      if (e.metaKey || e.ctrlKey || dialog.current?.open || !isMoveKey(key)) return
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
  }, [inside])

  return (
    <div
      className="museum"
      onPointerDown={(e) => {
        if (!inside) return
        if (e.pointerType !== "mouse") {
          drag.current = { x: e.clientX, y: e.clientY }
        } else if (e.target instanceof HTMLCanvasElement) {
          lockMouse(e.target)
        }
      }}
      onPointerUp={() => { drag.current = null }}
      onPointerLeave={() => { drag.current = null }}
      onPointerCancel={() => { drag.current = null }}
      onPointerMove={(e) => {
        if (!drag.current) return
        const c = controls.current
        c.yaw += (e.clientX - drag.current.x) * 0.004
        c.pitch = clampPitch(c.pitch + (e.clientY - drag.current.y) * 0.003)
        drag.current = { x: e.clientX, y: e.clientY }
      }}
    >
      <Canvas camera={{ position: [visit.spot?.x ?? 0, 1.7, visit.spot?.z ?? 8.6], fov: 65 }} dpr={[1, 2]} frameloop={visible ? "always" : "never"}>
        <Building stamps={stamps} onStamp={onStamp} />
        <Walker controls={controls} progress={progress} inside={inside} doorOpen={stamps.includes(1)} onAim={onAim} />
      </Canvas>


      <p className="sr-only" aria-live="polite">{aim && `${aim}. Press E.`}</p>
      {aim && (
        <button className="museum-interact" onClick={act}>
          <kbd>E</kbd> {aim}
        </button>
      )}

      <dialog
        ref={dialog}
        className="plaque"
        aria-labelledby="plaque-title"
        onClose={() => {
          // straight back to mouse look; touch screens have no pointer to lock
          if (inside && window.matchMedia("(pointer: fine)").matches) lockMouse(document.querySelector<HTMLCanvasElement>(".museum canvas"))
        }}
      >
        {reading === CONTACT && (
          <>
            <h1 id="plaque-title">Thanks for playing</h1>
            <p>You saw the whole museum. Come say hi.</p>
            <p><a href={`mailto:${contact.email}`}>{contact.email}</a></p>
            <p>
              <a href={contact.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
              <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
            </p>
            <form method="dialog">
              <button>Close (E or Esc)</button>
            </form>
          </>
        )}
        {exhibit && (
          <>
            <h1 id="plaque-title">{exhibit.name}</h1>
            {exhibit.problem && (
              <>
                <h2>The problem</h2>
                <p>{exhibit.problem}</p>
              </>
            )}
            <h2>{exhibit.problem ? "What I built" : "About"}</h2>
            <p>{exhibit.description}</p>
            <h2>Made with</h2>
            <p>{exhibit.stack.join(" · ")}</p>
            {exhibit.links && (
              <p>
                {exhibit.links.map((link) => (
                  <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">{link.label} ↗</a>
                ))}
              </p>
            )}
            <form method="dialog">
              <button>Close (E or Esc)</button>
            </form>
          </>
        )}
      </dialog>

      {inside && (
        <>
          <p className="museum-ticket" aria-live="polite">Stamps {stamps.length}/{projects.length}</p>
          <p className="museum-help">
            {locked ? "W A S D to move · E to use · Esc for the mouse and menu" : "Click to look around with your mouse"}
          </p>
          <div className="museum-crosshair" aria-hidden="true" />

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
        </>
      )}
    </div>
  )
}
