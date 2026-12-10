"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import NavCharacter from "./NavCharacter"
import { flyIntoMuseum, flyTo } from "@/lib/flyTo"

type NavLink = {
  label: string
  href: string
  /** null = scroll to top, string = element id to scroll to, undefined = real route */
  scrollId?: string | null
}

const links: NavLink[] = [
  { label: "Home",          href: "/",       scrollId: null },
  { label: "Experience",    href: "/#experience", scrollId: "experience" },
  { label: "Projects",      href: "/#projects",   scrollId: "projects" },
  { label: "Eric's Corner", href: "/ericscorner" },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [pastHero, setPastHero] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const pathname = usePathname()
  // Home shows plain links until the big face has scrolled away, then the face pill
  const atTop = pathname === "/" && !pastHero
  const shown = (atTop && !scrolled) || open
  const introTimers = useRef<ReturnType<typeof setTimeout>[]>([])

  // Briefly show nav links after the hero finishes loading, then collapse —
  // demonstrates the interaction to first-time visitors.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const t1 = setTimeout(() => setOpen(true), 1400)
    const t2 = setTimeout(() => setOpen(false), 2700)
    introTimers.current = [t1, t2]
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [])

  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    function onScroll() {
      setScrolled(window.scrollY > 72)
      const face = document.querySelector(".portrait-face")
      setPastHero(!!face && face.getBoundingClientRect().bottom < 0)
    }
    onScroll()
    document.addEventListener("pointerdown", onPointerDown)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("scroll", onScroll)
    }
  }, [pathname])

  function handleToggle() {
    introTimers.current.forEach(clearTimeout)
    introTimers.current = []
    setOpen(o => !o)
  }

  function handleClick(e: React.MouseEvent, link: NavLink) {
    e.stopPropagation()
    setOpen(false)

    // Only intercept scroll-target links when already on the home page
    if (pathname === "/" && "scrollId" in link) {
      e.preventDefault()
      if (link.scrollId === null) {
        flyTo(0)
      } else if (link.scrollId === "projects") {
        flyIntoMuseum()
      } else {
        const section = document.getElementById(link.scrollId!)
        if (section) flyTo(section.getBoundingClientRect().top + window.scrollY)
      }
    }
    // Otherwise let <Link> handle the navigation normally
  }

  return (
    // Between the two states the nav fades out, so links never sit on top of the big face
    <div className={`sticky top-5 z-20 pt-5 flex justify-center nav-wrap${atTop && scrolled ? " nav-away" : ""}`}>
      <nav
        ref={navRef}
        className={`nav-pill glass${shown ? " nav-open" : ""}${atTop ? " nav-top" : scrolled ? " nav-scrolled" : ""}`}
        onClick={(e) => {
          if (e.target !== e.currentTarget) return
          handleToggle()
        }}
        aria-label="Site navigation"
      >
        {/* Face — left; button gives keyboard users a focusable toggle target */}
        <button
          className="nav-toggle"
          aria-expanded={open}
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-controls="nav-links"
          onClick={(e) => {
            e.stopPropagation()
            handleToggle()
          }}
        >
          <NavCharacter />
          <span className="nav-pill-hint" aria-hidden="true">menu</span>
        </button>

        {/* Links — expand between face and dots */}
        <div id="nav-links" className={`nav-items${shown ? " nav-items-open" : ""}`} aria-hidden={!shown}>
          {links.map((link, i) => (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-item nav-item-d${i}`}
              onClick={(e) => handleClick(e, link)}
            >
              {link.label}
            </Link>
          ))}
        </div>

      </nav>
    </div>
  )
}
