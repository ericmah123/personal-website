import HomeEffects from "./components/HomeEffects";
import Timeline from "./components/Timeline";
import Projects from "./components/Projects";
import BackToTop from "./components/BackToTop";
import NavCharacter from "./components/NavCharacter";
import { Caveat } from "next/font/google";

// Handwriting face for the portrait annotations only
const hand = Caveat({ subsets: ["latin"], variable: "--font-hand" });

// Order sets position: top left, top right, bottom left, bottom right
const notes = [
  "CS grad, University of Alberta",
  "Technical Business Analyst at CNRL",
  "built a model that picks MMA winners",
  "touching grass: still working on it",
];

export default function Home() {
  return (
    <>
      <div className="shell">
        {/* Hero — annotated self-portrait */}
        <header className={`hero ${hand.variable}`}>
          <h1 className="sr-only">Eric Mah</h1>
          <div className="portrait">
            <div className="portrait-face" tabIndex={0} role="img" aria-label="Drawing of Eric">
              <NavCharacter />
            </div>
            <ul className="portrait-notes">
              {notes.map((note) => (
                <li key={note} className="portrait-note">
                  {note}
                  <svg viewBox="0 0 90 40" aria-hidden="true">
                    <path pathLength={1} d="M4 24 C 28 8, 56 8, 84 22 M 71 21 L 85 23 L 81 10" />
                  </svg>
                </li>
              ))}
            </ul>
          </div>
          <p className="portrait-hint" aria-hidden="true">psst, hover my face</p>
        </header>

        <Timeline />
        <Projects />
      </div>

      <HomeEffects />
      <BackToTop />
    </>
  );
}
