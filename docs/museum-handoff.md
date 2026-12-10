# Museum handoff (as of 2026-12-10)

A walkable first-person 3D museum of my projects, at the bottom of the home page.

## State
- Branch `mockup/annotated-hero`. Nothing pushed, so the live site is unchanged.
- Committed: `b895b35` (redesign + first museum), `366101e` (cleanup), then the walk-in museum.

## How it behaves now
- No button or separate page. Scrolling down fades the room in and walks the camera forward; once it fills the screen you can move.
- Your spot and view are remembered until reload; after the first visit, scrolling only fades the room.
- Click for mouse look. W A S D / arrows move, E reads a plaque, E or Esc closes it and re-captures the mouse.
- Get out by scrolling up or using the nav, which stays visible (Esc first if the mouse is captured).
- Nav "Projects" (and `/#projects`) flies straight in.
- Home has no footer and no back-to-top; the room is the end of the page. Other pages keep the footer.
- "Just show me the list" sits above the museum.
- Touch: swipe up/down scrolls, sideways drag turns, on-screen arrows walk.
- Reduced motion: no fade or footsteps.

## Files
| File | What it does |
|---|---|
| `app/components/MuseumWalkIn.tsx` | Scroll runway: progress, fade, `inside`, lazy-loads the 3D |
| `app/components/Museum.tsx` | Canvas, camera/walking, mouse and keys, plaque dialog |
| `app/components/MuseumRooms.tsx` | Room themes: RailYard, Boutique, Arena, Office |
| `app/components/MuseumExhibits.tsx` | Animated exhibits (the octagon has a knockout loop) |
| `app/components/MuseumPlaque.tsx` | Brass plaque stand in each room |
| `lib/museumMove.ts` | Floor plan, collisions, `entrance()`, `isInside()` |
| `lib/flyTo.ts` | Eased scroll and `flyIntoMuseum()` |
| `lib/projects.ts` | Project data; room order follows this array |
| `app/globals.css` | `.walk-in`, `.museum-*`, `.plaque` |

Room *n* uses `projects[n]`, `ROOMS[n]`, `EXHIBITS[n]` and `SHOWS[n]`. Adding a project means adding to all four and making space in `WALLS`.

## Checks
- `node --test lib/museumMove.test.ts` (5 passing)
- `npx tsc --noEmit`, `npx eslint app/components lib`
- Browser: Playwright is in `node_modules`; use `chromium.launch({ channel: "chrome", args: ["--use-gl=angle", "--enable-unsafe-swiftshader"] })`.
- Headless Chrome can't hold a real pointer lock, so fake `requestPointerLock` / `pointerLockElement`.

## Gotchas
- The dev server often serves stale CSS. Check the page you are actually looking at; restart `npm run dev` if styles look wrong.
- The plaque scroll lock must be on `body`, not `html`, or the sticky room unpins.

## Not tested
Real trackpad feel, real mouse capture (including scrolling while captured), a real phone, Safari.

## Open items
- Home page has no email, GitHub or LinkedIn link since the footer was removed. Ideas: small nav links, or a contact plaque at the museum entrance.
- Plaques could use more detail for MMA Predictor and EmploiFirst.
- `AGENTS.md` is out of date (old pages, design notes); change only if asked.

## Preferences
Dark theme; personal and playful, not generic "AI slop" or tacky. Follow `AGENTS.md` (no inline styles, no Tailwind breakpoint prefixes).
