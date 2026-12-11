import Link from "next/link"
import { getAllPosts } from "@/lib/posts"
import { hand } from "../fonts"
import PostEffects from "./PostEffects"
import FlipPin from "./FlipPin"

// What's written on the back of each photo
const photos = [
  {
    art: "M14 60 H146 M34 34 V86 M48 42 V78 M126 34 V86 M112 42 V78",
    caption: "gym regular, which counts as going outside",
    notes: ["I log my lifts in the Gymshark app."],
  },
  {
    art: "M60 84 C 40 76, 30 54, 38 32 C 48 8, 100 6, 111 32 C 114 40, 113 46, 112 50 C 124 40, 138 52, 130 66 L 108 84 M112 50 C 110 66, 96 72, 80 66 M60 84 H108 V110 H60 Z M76 90 L92 104 M92 90 L76 104",
    caption: "currently doing Muay Thai",
    notes: ["Just Muay Thai right now, no BJJ."],
  },
]

export const metadata = {
  title: "Eric's Corner | Eric Mah",
  description: "Eric's corkboard: lifting, Muay Thai and the gym.",
}

export default function EricsCornerPage() {
  const posts = getAllPosts()
  return (
    <>
      <PostEffects />
      <div className={`shell ${hand.variable}`}>
        <section className="corner-page">
          <h1 className="hand-heading reveal">
            Eric&apos;s corner
            <svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true">
              <path d="M3 9 C 50 3, 120 12, 197 5" />
            </svg>
          </h1>

          {/* A new topic is just more pins on this list */}
          <ul className="corkboard reveal d-80">
            {photos.map((photo) => (
              <FlipPin key={photo.caption} {...photo} />
            ))}
            {posts.map((post) => (
              <li key={post.slug} className="pin pin-card">
                <Link href={`/ericscorner/${post.slug}`}>
                  <h2>{post.title}</h2>
                  <p>{post.excerpt}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
