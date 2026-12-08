import React, { useEffect, useRef, useState } from "react";
import { WEDDING_DATA } from "../../data/wedding";

const OPEN_DURATION_MS = 3200;

export function InvitationOpening({ onOpen }) {
  const [phase, setPhase] = useState("closed");
  const timer = useRef(null);

  useEffect(() => {
    document.body.classList.add("invitation-locked");
    return () => {
      window.clearTimeout(timer.current);
      document.body.classList.remove("invitation-locked");
    };
  }, []);

  const openInvitation = () => {
    if (phase !== "closed") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase("opening");
    onOpen?.();
    timer.current = window.setTimeout(() => {
      setPhase("dismissed");
      document.body.classList.remove("invitation-locked");
      window.scrollTo(0, 0);
    }, reduced ? 300 : OPEN_DURATION_MS);
  };

  if (phase === "dismissed") return null;

  const [first, second] = WEDDING_DATA.initials;

  return (
    <div className={`invitation-opening is-${phase}`} role="dialog" aria-modal="true" aria-label="Wedding invitation">
      <div className="opening-glitter" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => <i key={i} />)}
      </div>

      <h1 className="opening-title">You are invited</h1>

      <button type="button" className="envelope" onClick={openInvitation} aria-label="Tap to open the invitation">
        <span className="envelope-back" aria-hidden="true" />
        <span className="envelope-letter" aria-hidden="true">
          <span className="letter-kicker">The Nikkah of</span>
          <span className="letter-names">
            <span>{WEDDING_DATA.brideName}</span>
            <b>&amp;</b>
            <span>{WEDDING_DATA.groomName}</span>
          </span>
          <span className="letter-date">{WEDDING_DATA.eventDateShort}</span>
        </span>
        <span className="envelope-pocket" aria-hidden="true" />
        <span className="envelope-flap" aria-hidden="true" />
        <span className="wax-seal" aria-hidden="true">
          <span>{first}<i>&amp;</i>{second}</span>
        </span>
        <span className="envelope-cta">Tap to open</span>
      </button>

      <p className="opening-hint">Best enjoyed with sound on</p>
    </div>
  );
}
