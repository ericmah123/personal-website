"use client"

import type { Ref } from "react"
import type { Group } from "three"

/* A person built from simple solids, about 1.75 tall, feet at 0, facing +z */

export interface Look {
  skin: string
  hair: string
  top?: string // shirtless without it
  bottom: string
  shorts?: boolean
  shoes?: string // barefoot without them
  gloves?: string
}

type Vec = [number, number, number]

function Skin({ color }: { color: string }) {
  return <meshStandardMaterial color={color} roughness={0.7} />
}

// a limb segment that tapers from `top` to `bottom`, hanging down from y = 0
function Segment({ top, bottom, length, color }: { top: number; bottom: number; length: number; color: string }) {
  return (
    <>
      <mesh position={[0, -length / 2, 0]}>
        <cylinderGeometry args={[top, bottom, length, 12]} />
        <Skin color={color} />
      </mesh>
      <mesh position={[0, -length, 0]}>
        <sphereGeometry args={[bottom, 12, 8]} />
        <Skin color={color} />
      </mesh>
    </>
  )
}

function Ball({ r, color, position, scale = [1, 1, 1] }: { r: number; color: string; position: Vec; scale?: Vec }) {
  return (
    <mesh position={position} scale={scale}>
      <sphereGeometry args={[r, 16, 12]} />
      <Skin color={color} />
    </mesh>
  )
}

/* `lift` swings the arm forward from the shoulder (radians), `bend` folds the elbow */
function Arm({ side, look, lift, bend, pivot }: { side: 1 | -1; look: Look; lift: number; bend: number; pivot?: Ref<Group> }) {
  const sleeve = look.top ?? look.skin
  return (
    <group ref={pivot} position={[side * 0.23, 1.4, 0]} rotation={[-lift, 0, side * 0.08]}>
      <Ball r={0.068} color={sleeve} position={[0, 0, 0]} />
      <Segment top={0.062} bottom={0.045} length={0.29} color={sleeve} />
      <group position={[0, -0.29, 0]} rotation={[-bend, 0, 0]}>
        <Segment top={0.045} bottom={0.032} length={0.26} color={sleeve} />
        <Ball r={look.gloves ? 0.085 : 0.045} color={look.gloves ?? look.skin} position={[0, -0.32, 0]} />
      </group>
    </group>
  )
}

export default function Person({ look, lift = 0, bend = 0.15, punch, sitting }: { look: Look; lift?: number; bend?: number; punch?: Ref<Group>; sitting?: boolean }) {
  // thighs go forward and shins hang down; lower the whole person to sit them on a chair
  const hip = sitting ? Math.PI / 2 : 0
  const chest = look.top ?? look.skin
  const shin = look.shorts ? look.skin : look.bottom
  return (
    <>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.1, 0.94, 0]} rotation={[-hip, 0, 0]}>
          <Segment top={0.092} bottom={0.06} length={0.44} color={look.bottom} />
          <group position={[0, -0.44, 0]} rotation={[hip, 0, 0]}>
            <Segment top={0.058} bottom={0.04} length={0.43} color={shin} />
            <Ball r={0.07} color={look.shoes ?? look.skin} position={[0, -0.455, 0.045]} scale={[0.85, 0.6, 1.5]} />
          </group>
        </group>
      ))}
      {/* hips, waist and chest: flattened front to back */}
      <Ball r={0.16} color={look.bottom} position={[0, 0.96, 0]} scale={[1.05, 0.75, 0.75]} />
      <mesh position={[0, 1.18, 0]} scale={[1, 1, 0.62]}>
        <cylinderGeometry args={[0.22, 0.15, 0.4, 20]} />
        <Skin color={chest} />
      </mesh>
      <Ball r={0.22} color={chest} position={[0, 1.37, 0]} scale={[1.05, 0.55, 0.64]} />

      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.052, 0.062, 0.1, 12]} />
        <Skin color={look.skin} />
      </mesh>
      <Ball r={0.12} color={look.skin} position={[0, 1.64, 0]} scale={[0.92, 1.12, 0.98]} />
      <mesh position={[0, 1.665, -0.012]} rotation={[-0.35, 0, 0]} scale={[0.95, 1.12, 1.03]}>
        <sphereGeometry args={[0.126, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.46]} />
        <Skin color={look.hair} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <Ball r={0.014} color="#1c140f" position={[side * 0.042, 1.65, 0.108]} />
          <Ball r={0.02} color={look.hair} position={[side * 0.042, 1.678, 0.104]} scale={[1.3, 0.3, 0.5]} />
          <Ball r={0.028} color={look.skin} position={[side * 0.11, 1.64, 0]} scale={[0.5, 1, 0.7]} />
        </group>
      ))}
      <Ball r={0.022} color={look.skin} position={[0, 1.62, 0.115]} scale={[0.8, 1.2, 1]} />
      <Ball r={0.025} color="#9c5a4c" position={[0, 1.573, 0.1]} scale={[1.2, 0.25, 0.4]} />

      <Arm side={-1} look={look} lift={lift} bend={bend} />
      <Arm side={1} look={look} lift={lift} bend={bend} pivot={punch} />
    </>
  )
}
