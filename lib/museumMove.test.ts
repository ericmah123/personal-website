// Run with: node --test lib/museumMove.test.ts
import assert from "node:assert/strict"
import { test } from "node:test"
// @ts-expect-error Node needs the .ts extension to run this directly
import { ROOMS, entrance, isInside, roomAt, walk, isMoveKey } from "./museumMove.ts"

type Spot = { x: number; z: number }
const go = (from: Spot, yaw: number, steps: number) => {
  let at = from
  for (let i = 0; i < steps; i++) at = walk(at, yaw, 1, 0, 0.1)
  return at
}

test("every room can be entered from the corridor through its doorway", () => {
  ROOMS.forEach((room: Spot, i: number) => {
    const yaw = room.x < 0 ? Math.PI / 2 : -Math.PI / 2
    assert.equal(roomAt(go({ x: 0, z: room.z }, yaw, 40)), i)
  })
})

test("walls stop you between doorways and between rooms", () => {
  assert.equal(roomAt(go({ x: 0, z: 0.5 }, Math.PI / 2, 60)), -1)
  assert.ok(go({ x: -3, z: 2 }, 0, 60).z > 0)
})

test("scrolling fades the room in and walks you forward", () => {
  assert.equal(entrance(-1).fade, 0)
  assert.equal(entrance(0.5).fade, 1)
  assert.ok(entrance(1).z < entrance(0).z)
  assert.equal(entrance(1).bob, 0)
})

test("a small scroll back does not throw you out once inside", () => {
  assert.equal(isInside(0.95, false), false)
  assert.equal(isInside(0.95, true), true)
  assert.equal(isInside(0.5, true), false)
})

test("movement keys do not cancel the fly-in, other keys do", () => {
  for (const key of ["w", "A", "ArrowUp"]) assert.ok(isMoveKey(key))
  for (const key of ["e", "Escape", "Tab", "as"]) assert.ok(!isMoveKey(key))
})
