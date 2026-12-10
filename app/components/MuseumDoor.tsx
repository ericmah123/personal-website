"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import Whirlpool from "./Whirlpool"

const SWIRL_MS = 1500

/* The page swirls down a whirlpool, and the museum spins out of it on arrival */
export default function MuseumDoor() {
  const router = useRouter()
  const [entering, setEntering] = useState(false)

  useEffect(() => {
    const page = document.getElementById("main-content")
    if (!entering || !page) return
    // swirl around the middle of what is on screen, not the middle of the whole page
    page.style.transformOrigin = `50% ${window.innerHeight / 2 - page.getBoundingClientRect().top}px`
    page.classList.add("is-swirling")
    // main survives navigation, so undo this or the museum would be shrunk with it
    return () => {
      page.classList.remove("is-swirling")
      page.style.transformOrigin = ""
    }
  }, [entering])

  function enter() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push("/museum")
      return
    }
    setEntering(true)
    router.prefetch("/museum")
    setTimeout(() => router.push("/museum"), SWIRL_MS)
  }

  return (
    <>
      <button className="ticket" onClick={enter} disabled={entering}>
        <span className="ticket-main">
          <span className="ticket-title">Enter the museum</span>
          <span className="ticket-sub">Walk around the things I built</span>
        </span>
        <span className="ticket-stub">Admit one</span>
      </button>
      {/* portal: the page shell would otherwise trap the whirlpool under the nav */}
      {entering && createPortal(<Whirlpool direction="in" />, document.body)}
    </>
  )
}
