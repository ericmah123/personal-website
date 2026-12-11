// Run with: node --test lib/posts.test.ts
import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { test } from "node:test"
// @ts-expect-error Node needs the .ts extension to run this directly
import { getAllPosts } from "./posts.ts"

test("hidden posts are left out", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "posts-"))
  fs.writeFileSync(path.join(dir, "shown.mdx"), "---\ntitle: Shown\n---\nbody")
  fs.writeFileSync(path.join(dir, "gone.mdx"), "---\nhidden: true\ntitle: Gone\n---\nbody")
  assert.deepEqual(getAllPosts(dir).map((p: { slug: string }) => p.slug), ["shown"])
  fs.rmSync(dir, { recursive: true })
})
