import HomeEffects from "./components/HomeEffects";
import Timeline from "./components/Timeline";
import Projects from "./components/Projects";
import NavCharacter from "./components/NavCharacter";
import { Caveat } from "next/font/google";

// Handwriting face for the portrait annotations and section headings
const hand = Caveat({ subsets: ["latin"], variable: "--font-hand" });

// Order sets position: top left, top right, bottom left, bottom right
const notes = [
  "CS grad, University of Alberta",
  "Technical Business Analyst at CNRL",
  "martial arts: I watch it and I attempt it",
  "gym regular, which counts as going outside",
];

export default function Home() {
  return (
    <>
      <div className={`shell ${hand.variable}`}>
        {/* Hero — annotated self-portrait */}
        <header className="hero">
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
    </>
  );
}
