export interface Spot { x: number; z: number }
/** Floor rectangle: centre and half size. */
export interface Block extends Spot { hx: number; hz: number }

const BODY = 0.3

/* A corridor (x from -2 to 2) with two 9 x 9 rooms on each side, in the same order as `projects`.
   `turn` rotates each room so its exhibit faces its doorway. */
export const ROOMS = [
  { x: -6.5, z: 4.5, turn: Math.PI / 2 },
  { x: 6.5, z: 4.5, turn: -Math.PI / 2 },
  { x: -6.5, z: -4.5, turn: Math.PI / 2 },
  { x: 6.5, z: -4.5, turn: -Math.PI / 2 },
]

export const WALLS: Block[] = [
  // outer shell
  ...[-9, 9].map((z) => ({ x: 0, z, hx: 11, hz: 0.1 })),
  ...[-11, 11].map((x) => ({ x, z: 0, hx: 0.1, hz: 9 })),
  // between neighbouring rooms
  ...[-6.5, 6.5].map((x) => ({ x, z: 0, hx: 4.5, hz: 0.1 })),
  // corridor sides, leaving a 2.4 wide doorway into each room
  ...[-2, 2].flatMap((x) => [
    { x, z: -7.35, hx: 0.1, hz: 1.65 },
    { x, z: 0, hx: 0.1, hz: 3.3 },
    { x, z: 7.35, hx: 0.1, hz: 1.65 },
  ]),
]

// footprint of what stands in each room (already turned to world axes)
const EXHIBITS: Block[] = [
  { x: -7.5, z: 4.5, hx: 1.8, hz: 3 },
  // the shop, plus the partition either side of its back-room door
  { x: 7.5, z: 4.025, hx: 1.1, hz: 1.725 },
  { x: 7.5, z: 1.15, hx: 0.1, hz: 1.15 },
  { x: 7.5, z: 7.975, hx: 0.1, hz: 1.025 },
  { x: -7.5, z: -4.5, hx: 2.1, hz: 2.1 },
  { x: 7.5, z: -4.5, hx: 1.1, hz: 2.8 },
]

/** Where each room's plaque stand sits, in room-local axes: just inside the door, to one side. */
export const PLAQUE = { x: 2.3, z: 2.3 }

const PLAQUES: Block[] = ROOMS.map(({ x, z, turn }) => ({
  x: x + PLAQUE.x * Math.cos(turn) + PLAQUE.z * Math.sin(turn),
  z: z - PLAQUE.x * Math.sin(turn) + PLAQUE.z * Math.cos(turn),
  hx: 0.2,
  hz: 0.2,
}))

/** Push-button stands that sit outside their exhibit: [room, x, z] on the exhibit's own axes (z faces the door). */
export const KIOSKS = {
  train: [0, -2.3, 2.05],
  red: [2, -1.15, 2.45],
  blue: [2, 1.15, 2.45],
  bell: [2, -2.15, 2.45],
} as const

// exhibits sit 1 behind their room's centre
const STANDS: Block[] = Object.values(KIOSKS).map(([room, x, z]) => {
  const { x: rx, z: rz, turn } = ROOMS[room]
  return { x: rx + x * Math.cos(turn) + (z - 1) * Math.sin(turn), z: rz - x * Math.sin(turn) + (z - 1) * Math.cos(turn), hx: 0.14, hz: 0.14 }
})

const DOOR: Block = { x: 7.5, z: 6.35, hx: 0.1, hz: 0.6 }

const blocked = (x: number, z: number, doorOpen: boolean) =>
  [...WALLS, ...EXHIBITS, ...PLAQUES, ...STANDS, ...(doorOpen ? [] : [DOOR])].some((b) => Math.abs(x - b.x) < b.hx + BODY && Math.abs(z - b.z) < b.hz + BODY)

export const isMoveKey = (key: string) => /^([wasd]|arrow(up|down|left|right))$/i.test(key)

/** One walking step. Axes resolve separately so you slide along walls instead of sticking. */
export function walk(from: Spot, yaw: number, forward: number, strafe: number, distance: number, doorOpen = false): Spot {
  const dx = (-Math.sin(yaw) * forward + Math.cos(yaw) * strafe) * distance
  const dz = (-Math.cos(yaw) * forward - Math.sin(yaw) * strafe) * distance
  const x = blocked(from.x + dx, from.z, doorOpen) ? from.x : from.x + dx
  const z = blocked(x, from.z + dz, doorOpen) ? from.z : from.z + dz
  return { x, z }
}

/** Index of the room you are standing in, or -1 in the corridor. */
export function roomAt({ x, z }: Spot): number {
  if (Math.abs(x) <= 2) return -1
  return (x > 0 ? 1 : 0) + (z < 0 ? 2 : 0)
}

/** The scroll-driven walk in: how solid the room is and where you stand at scroll progress 0 to 1. */
export function entrance(progress: number) {
  const p = Math.max(0, Math.min(1, progress))
  // faded in by the time the room fills the screen, then the rest of the scroll is footsteps
  return { fade: Math.min(1, p / 0.45), z: 8.6 - 1.6 * p, bob: Math.abs(Math.sin(p * Math.PI * 5)) * 0.05 * (1 - p) }
}

/** Walking starts at the end of the scroll; the gap before it ends stops a trackpad nudge throwing you out. */
export const isInside = (progress: number, was: boolean) => progress >= (was ? 0.85 : 0.99)
