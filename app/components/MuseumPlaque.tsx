"use client"

import { useMemo } from "react"
import { CanvasTexture, SRGBColorSpace } from "three"
import type { Project } from "@/lib/projects"
import { PLAQUE } from "@/lib/museumMove"
import { Box, type Use } from "./MuseumExhibits"

const W = 1024
const H = 720

/* Engraved brass face: name, story and how to read more */
function engrave(project: Project) {
  const canvas = document.createElement("canvas")
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext("2d")!
  const brass = ctx.createLinearGradient(0, 0, W, H)
  brass.addColorStop(0, "#d9bd78")
  brass.addColorStop(0.5, "#b8964f")
  brass.addColorStop(1, "#d2b46c")
  ctx.fillStyle = brass
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = "#4a3714"
  ctx.lineWidth = 8
  ctx.strokeRect(26, 26, W - 52, H - 52)
  ctx.fillStyle = "#2a1e08"
  ctx.textAlign = "center"
  ctx.font = "700 62px Georgia, serif"
  ctx.fillText(project.name, W / 2, 124, W - 110)
  ctx.fillRect(W / 2 - 90, 158, 180, 4)

  ctx.font = "40px Georgia, serif"
  let line = ""
  let y = 236
  for (const word of project.description.split(" ")) {
    if (line && ctx.measureText(`${line} ${word}`).width > W - 140) {
      ctx.fillText(line, W / 2, y)
      line = word
      y += 56
    } else {
      line = line ? `${line} ${word}` : word
    }
  }
  ctx.fillText(line, W / 2, y)
  ctx.font = "italic 34px Georgia, serif"
  ctx.fillText("Press E to learn more", W / 2, H - 60)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export default function Plaque({ project, room }: { project: Project; room: number }) {
  const face = useMemo(() => engrave(project), [project])
  return (
    <group position={[PLAQUE.x, 0, PLAQUE.z]} rotation={[0, -0.45, 0]}>
      <Box size={[0.36, 0.05, 0.36]} color="#3a2c12" position={[0, 0.06, 0]} />
      <Box size={[0.08, 1, 0.08]} color="#6b5427" position={[0, 0.55, 0]} />
      {/* tilted back like a lectern so it reads from standing height */}
      <group position={[0, 1.18, 0]} rotation={[-0.6, 0, 0]}>
        <Box size={[1.28, 0.92, 0.05]} color="#6b5427" position={[0, 0, -0.03]} />
        <mesh userData={{ use: { label: "Read the plaque", open: room } satisfies Use }}>
          <planeGeometry args={[1.2, 1.2 * (H / W)]} />
          <meshBasicMaterial map={face} />
        </mesh>
      </group>
    </group>
  )
}
