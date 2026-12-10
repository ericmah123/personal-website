"use client"

import dynamic from "next/dynamic"
import { useEffect, useRef, useState } from "react"
import { flyIntoMuseum } from "@/lib/flyTo"
import { entrance, isInside } from "@/lib/museumMove"

// three.js is heavy, so it only loads once you get close
const Museum = dynamic(() => import("./Museum"), { ssr: false })

/* No door: scrolling toward the museum walks you into it */
export default function MuseumWalkIn() {
  const runway = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  const [near, setNear] = useState(false)
  const [visible, setVisible] = useState(false)
  const [inside, setInside] = useState(false)

  useEffect(() => {
    const el = runway.current
    if (!el) return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)")
    let was = false
    const update = () => {
      const { top, bottom, height } = el.getBoundingClientRect()
      const screen = window.innerHeight
      const onScreen = top < screen && bottom > 0
      const p = (screen - top) / height
      // reduced motion: the room is simply there, with no walk or fade
      progress.current = still.matches ? 1 : p
      const { fade } = entrance(progress.current)
      el.style.setProperty("--fade", String(fade))
      was = isInside(p, was)
      setInside(was)
      setVisible(onScreen)
      if (top < screen * 2) setNear(true)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  // the Projects link from another page walks you in as well
  useEffect(() => {
    if (window.location.hash === "#projects") flyIntoMuseum()
  }, [])

  return (
    <div ref={runway} className={`walk-in${inside ? " is-inside" : ""}`}>
      {near && <Museum progress={progress} inside={inside} visible={visible} />}
    </div>
  )
}
