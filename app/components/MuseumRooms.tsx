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

/* Corner shop: plank floor, panelled walls, stocked side shelves, hanging lamps */
export function Boutique() {
  return (
    <>
      <Shell floor="#5a3b26" wall="#3d6a63" light="#ffdca8" />
      {Array.from({ length: 16 }, (_, i) => (
        <Box key={i} size={[0.52, 0.01, 8.8]} color={["#6b4730", "#5f3f2a", "#734e35"][i % 3]} position={[-4.125 + i * 0.55, 0.045, 0]} />
      ))}
      {[-4.33, 4.33].map((x) => (
        <group key={x}>
          <Box size={[0.05, 0.8, 8.8]} color="#3d2718" position={[x, 0.4, 0]} />
          <Box size={[0.08, 0.05, 8.8]} color="#a8843f" position={[x, 0.82, 0]} metal />
        </group>
      ))}
      {[-4.15, 4.15].map((x) => [1.2, 1.9, 2.6].map((y) => (
        <group key={`${x}${y}`}>
          <Box size={[0.4, 0.05, 3.6]} color="#7a5232" position={[x, y, 0]} />
          {[-1.4, -0.7, 0, 0.7, 1.4].map((z, i) => (
            <Box key={z} size={[0.28, 0.3 + (i % 2) * 0.1, 0.42]} color={["#a8743a", "#3a6b8c", "#765a8c", "#4a7a5a"][(i + Math.round(y)) % 4]} position={[x, y + 0.18 + (i % 2) * 0.05, z]} />
          ))}
        </group>
      )))}
      {[-2.4, 0, 2.4].map((x) => (
        <group key={x} position={[x, 0, 2.2]}>
          <Box size={[0.02, 0.8, 0.02]} color="#17130f" position={[0, 3.6, 0]} />
          <Cone radius={0.28} height={0.24} color="#a8843f" position={[0, 3.15, 0]} />
          <Box size={[0.14, 0.08, 0.14]} color="#ffe2ad" position={[0, 3.01, 0]} glow />
        </group>
      ))}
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
      <Shell floor="#141217" wall="#0f0d12" light="#c9d4ff" />
      {seats.map(([x, row, z], i) => (
        <group key={i} ref={(g) => { crowd.current[i] = g }}>
          <mesh position={[x, 0.36 + row * 0.55, z]}>
            <capsuleGeometry args={[0.17, 0.2, 3, 8]} />
            <meshStandardMaterial color={["#5a2428", "#26314a", "#43384f", "#3c3c42"][i % 4]} />
          </mesh>
          <mesh position={[x, 0.76 + row * 0.55, z]}>
            <sphereGeometry args={[0.12, 10, 8]} />
            <meshStandardMaterial color={["#c99a76", "#8d5b3c", "#e3b592"][i % 3]} />
          </mesh>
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
    </>
  )
}
