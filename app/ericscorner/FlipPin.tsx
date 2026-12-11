"use client"

import { useRef } from "react"

type Props = { art: string; caption: string; notes: string[] }

export default function FlipPin({ art, caption, notes }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const photo = (
    <>
      <svg viewBox="0 0 160 120" aria-hidden="true">
        <path d={art} />
      </svg>
      <span>{caption}</span>
    </>
  )

  return (
    <li className="pin pin-photo">
      <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        {photo}
      </button>
      {/* a click that lands on the dialog itself is a click on the backdrop */}
      <dialog
        ref={dialog}
        className="flip"
        aria-label={caption}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className="flip-card">
          <div className="flip-face" aria-hidden="true">{photo}</div>
          <div className="flip-face flip-back">
            {notes.map((note) => (
              <p key={note}>{note}</p>
            ))}
            <form method="dialog">
              <button aria-label="Close">×</button>
            </form>
          </div>
        </div>
      </dialog>
    </li>
  )
}
