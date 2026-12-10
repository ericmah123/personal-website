import type { Metadata } from "next"
import Museum from "../components/Museum"

export const metadata: Metadata = { title: "Museum | Eric Mah" }

export default function MuseumPage() {
  return <Museum />
}
