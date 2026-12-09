import React, { useEffect, useRef, useState } from "react";
import "./index.css";
import {
  RoyalHero,
  InvitationNote,
  SaveTheDate,
  ProgramOfEvents,
  PhotoGallery,
  VenueSection,
  DressCode
} from "./components/wedding/Sections";
import { BestWishes } from "./components/wedding/BestWishes";
import { RsvpSection } from "./components/wedding/Rsvp";
import { MusicToggle } from "./components/wedding/MusicToggle";
import { InvitationOpening } from "./components/wedding/InvitationOpening";
import { WEDDING_DATA } from "./data/wedding";

export default function App() {
  const musicRef = useRef(null);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (!opened) return undefined;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = document.querySelectorAll("[data-reveal]:not(.is-visible)");
    if (reducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("is-visible"));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -32px" });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [opened]);

  const handleOpen = () => {
    musicRef.current?.start();
    setOpened(true);
  };

  const [first, second] = WEDDING_DATA.initials;

  return (
    <>
      <InvitationOpening onOpen={handleOpen} />
      <div className={`site${opened ? " is-opened" : ""}`}>
        <div className="glitter" aria-hidden="true">
          {Array.from({ length: 18 }, (_, index) => <i key={index} />)}
        </div>
        <main>
          <RoyalHero />
          <InvitationNote />
          <SaveTheDate />
          <ProgramOfEvents />
          <PhotoGallery />
          <VenueSection />
          <DressCode />
          <BestWishes />
          <RsvpSection />
        </main>
        <footer className="site-footer satin">
          <div className="footer-monogram" aria-hidden="true">{first}<i>&amp;</i>{second}</div>
          <p className="footer-sign stacked-names"><span>{WEDDING_DATA.brideName}</span><b>&amp;</b><span>{WEDDING_DATA.groomName}</span></p>
          <p>We can't wait to celebrate this beautiful beginning with you.</p>
          <p className="footer-dua">May Almighty bless this union with love, patience and barakah.</p>
          <small>{WEDDING_DATA.eventDateShort}&nbsp;&nbsp;|&nbsp;&nbsp;{WEDDING_DATA.heroPlace.toUpperCase()}</small>
        </footer>
        <MusicToggle ref={musicRef} />
      </div>
    </>
  );
}
