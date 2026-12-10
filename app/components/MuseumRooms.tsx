"use client"

import { useRef } from "react"
import type { Group } from "three"
import { Box, Sign, useShowtime } from "./MuseumExhibits"

/* Themed dressing for each room. Local axes: back wall at z = -4.4, doorway at +z. */

function Shell({ floor, wall, light }: { floor: string; wall: string; light: string }) {
  return (
    <>
      <Box size={[8.8, 0.04, 8.8]} color={floor} position={[0, 0.02, 0]} />
      <Box size={[8.8, 4, 0.04]} color={wall} position={[0, 2, -4.37]} />
      {[-4.37, 4.37].map((x) => <Box key={x} size={[0.04, 4, 8.8]} color={wall} position={[x, 2, 0]} />)}
      <pointLight position={[0, 3.5, 0.5]} intensity={20} color={light} />
    </>
  )
}

function Cone({ radius, height, color, position }: { radius: number; height: number; color: string; position: [number, number, number] }) {
  return (
    <mesh position={position}>
      <coneGeometry args={[radius, height, 8]} />
      <meshStandardMaterial color={color} />
    </mesh>
  )
}

/* Prairie rail yard with mountains, pines and a blinking crossing signal */
export function RailYard() {
  const lamps = useRef<(Group | null)[]>([])
  useShowtime((t) => lamps.current.forEach((lamp, i) => { if (lamp) lamp.visible = Math.floor(t * 2) % 2 === i }))

  return (
    <>
      <Shell floor="#8a7a4e" wall="#6fa3c7" light="#fff1cf" />
      {[[-2.8, 1.6, 2.6], [0, 2.2, 3], [2.7, 1.4, 2.5]].map(([x, radius, height]) => (
        <group key={x} position={[x, 0, -4.3]} scale={[1, 1, 0.08]}>
          <Cone radius={radius} height={height} color="#4f5d75" position={[0, height / 2, 0]} />
          <Cone radius={radius * 0.32} height={height * 0.32} color="#f5f5f5" position={[0, height * 0.85, 0.2]} />
        </group>
      ))}
      {[-3.7, 3.7].map((x) => [-3.4, -1.8].map((z) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <Box size={[0.15, 0.5, 0.15]} color="#5b4331" position={[0, 0.25, 0]} />
          <Cone radius={0.5} height={1.4} color="#2f5d3a" position={[0, 1.1, 0]} />
        </group>
      )))}
      <group position={[3.6, 0, 2]}>
        <Box size={[0.1, 2.2, 0.1]} color="#222222" position={[0, 1.1, 0]} />
        <Box size={[0.7, 0.25, 0.15]} color="#222222" position={[0, 2.1, 0]} />
        {[-0.2, 0.2].map((x, i) => (
          <group key={x} ref={(g) => { lamps.current[i] = g }}>
            <Box size={[0.18, 0.18, 0.08]} color="#ff3b3b" position={[x, 2.1, 0.09]} />
          </group>
        ))}
      </group>
    </>
  )
}

/* Corner shop: checkered floor, stocked side shelves, hanging lamps */
export function Boutique() {
  return (
    <>
      <Shell floor="#e9dcc3" wall="#5f8f83" light="#ffdca8" />
      {Array.from({ length: 64 }, (_, i) => (i + Math.floor(i / 8)) % 2 === 0 && (
        <Box key={i} size={[1.1, 0.01, 1.1]} color="#8c4a3c" position={[-3.85 + (i % 8) * 1.1, 0.045, -3.85 + Math.floor(i / 8) * 1.1]} />
      ))}
      {[-4.15, 4.15].map((x) => [0.9, 1.7, 2.5].map((y) => (
        <group key={`${x}${y}`}>
          <Box size={[0.4, 0.06, 5]} color="#8a6b4a" position={[x, y, -0.8]} />
          {[-2.8, -1.8, -0.8, 0.2, 1.2].map((z, i) => (
            <Box key={z} size={[0.3, 0.35, 0.4]} color={["#e8a045", "#5aa9e6", "#c58be0", "#7bc67e"][(i + Math.round(y)) % 4]} position={[x, y + 0.2, z]} />
          ))}
        </group>
      )))}
      {[-2, 0, 2].map((x) => (
        <group key={x} position={[x, 0, 1]}>
          <Box size={[0.03, 1, 0.03]} color="#222222" position={[0, 3.7, 0]} />
          <Cone radius={0.35} height={0.3} color="#e8c14a" position={[0, 3.15, 0]} />
        </group>
      ))}
      <Sign text="OPEN · no chasing data owners" width={3.2} position={[-0.6, 3.15, -1.2]} />
    </>
  )
}

/* Fight night: dark arena, bouncing crowd, ring lights */
export function Arena() {
  const crowd = useRef<(Group | null)[]>([])
  useShowtime((t) => crowd.current.forEach((fan, i) => { if (fan) fan.position.y = Math.abs(Math.sin(t * 4 + i * 1.7)) * 0.12 }))

  // two raked rows along the back and both sides
  const seats = [0, 1].flatMap((row) =>
    Array.from({ length: 11 }, (_, i) => -3.5 + i * 0.7).flatMap((a) => [
      [a, row, -3.4 - row * 0.6],
      [-3.4 - row * 0.6, row, a],
      [3.4 + row * 0.6, row, a],
    ]),
  )

  return (
    <>
      <Shell floor="#241416" wall="#171015" light="#ff9c9c" />
      {seats.map(([x, row, z], i) => (
        <group key={i} ref={(g) => { crowd.current[i] = g }}>
          <Box size={[0.35, 0.45, 0.3]} color={["#7a2e2e", "#33415c", "#5c5470", "#6b6b6b"][i % 4]} position={[x, 0.35 + row * 0.55, z]} />
          <Box size={[0.22, 0.22, 0.22]} color="#c99a76" position={[x, 0.72 + row * 0.55, z]} />
        </group>
      ))}
      <pointLight position={[0, 2.8, -1]} intensity={14} color="#ffffff" />
      <group position={[-4.3, 3, -0.5]} rotation={[0, Math.PI / 2, 0]}>
        <Sign text="★ FIGHT NIGHT ★" width={3.6} position={[0, 0, 0]} />
      </group>
    </>
  )
}

/* Waiting room: carpet, water cooler, plants and a clock that drags on */
export function Office() {
  const hand = useRef<Group>(null)
  useShowtime((t) => { if (hand.current) hand.current.rotation.z = -t * 1.5 })

  return (
    <>
      <Shell floor="#4a5568" wall="#d9cfb8" light="#f4f8ff" />
      <group position={[-3.7, 0, -3]}>
        <Box size={[0.5, 1, 0.5]} color="#e5e5e5" position={[0, 0.5, 0]} />
        <mesh position={[0, 1.35, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.7, 16]} />
          <meshStandardMaterial color="#7cc4f0" transparent opacity={0.75} />
        </mesh>
      </group>
      {[[3.7, -3.4], [3.7, 3.4], [-3.7, 3.4]].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <Box size={[0.45, 0.45, 0.45]} color="#9a5a3c" position={[0, 0.23, 0]} />
          <Cone radius={0.45} height={1} color="#3f7d4a" position={[0, 0.95, 0]} />
        </group>
      ))}
      <group position={[-2.6, 2.7, -4.3]}>
        <Box size={[0.9, 0.9, 0.04]} color="#ffffff" position={[0, 0, 0]} />
        <group ref={hand} position={[0, 0, 0.05]}>
          <Box size={[0.05, 0.36, 0.02]} color="#222222" position={[0, 0.17, 0]} />
        </group>
      </group>
      <Sign text="HANG IN THERE" width={2.4} position={[0, 3.4, -4.3]} />
    </>
  )
}
