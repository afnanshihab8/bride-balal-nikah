import React, { useEffect, useState } from "react";
import { WEDDING_DATA } from "../../data/wedding";
import { ScratchCard } from "./ScratchReveal";

export function Reveal({ as: Tag = "div", className = "", children, ...rest }) {
  return (
    <Tag data-reveal className={`reveal-item ${className}`.trim()} {...rest}>
      {children}
    </Tag>
  );
}

export function SectionHeading({ eyebrow, title, visible = false }) {
  return (
    <Reveal className={`section-heading${visible ? " is-visible" : ""}`}>
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="section-title">{title}</h2>
      <div className="ornament-rule" aria-hidden="true"><i />✦<i /></div>
    </Reveal>
  );
}

function useCountdown(targetISO) {
  const compute = () => {
    const diff = Math.max(0, new Date(targetISO).getTime() - Date.now());
    return {
      days: Math.floor(diff / 86400000),
      hours: Math.floor((diff / 3600000) % 24),
      minutes: Math.floor((diff / 60000) % 60),
      seconds: Math.floor((diff / 1000) % 60)
    };
  };
  const [left, setLeft] = useState(compute);
  useEffect(() => {
    const timer = setInterval(() => setLeft(compute()), 1000);
    return () => clearInterval(timer);
  }, [targetISO]);
  return left;
}

function toCalendarStamp(iso) {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function googleCalendarUrl() {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Nikkah of ${WEDDING_DATA.brideName} & ${WEDDING_DATA.groomName}`,
    dates: `${toCalendarStamp(WEDDING_DATA.eventDateISO)}/${toCalendarStamp(WEDDING_DATA.eventEndISO)}`,
    location: `${WEDDING_DATA.venueDetails.name}, ${WEDDING_DATA.venueDetails.address}`,
    details: WEDDING_DATA.inviteMessage
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function RoyalHero() {
  const [first, second] = WEDDING_DATA.initials;
  return (
    <section id="home" className="hero velvet">
      <div className="hero-frame" aria-hidden="true" />
      <img className="hero-flower hero-flower-bl" src={`${process.env.PUBLIC_URL}/images/lily.jpg`} alt="" aria-hidden="true" />
      <img className="hero-flower hero-flower-tr" src={`${process.env.PUBLIC_URL}/images/lily.jpg`} alt="" aria-hidden="true" />
      <Reveal className="hero-inner">
        <p className="bismillah" lang="ar" dir="rtl">{WEDDING_DATA.bismillah}</p>
        <div className="hero-crest" aria-hidden="true"><i />{first}<b>&amp;</b>{second}<i /></div>
        <span className="eyebrow">With the blessings of the Almighty</span>
        <p className="hero-kicker">The Nikkah of</p>
        <h1 className="hero-names">
          {[WEDDING_DATA.heroBride, WEDDING_DATA.heroGroom].map((person, idx) => (
            <React.Fragment key={person.name}>
              {idx === 1 && <b>&amp;</b>}
              <span className="hero-person">
                <span className="hero-name">
                  <span>{person.title ? `${person.title} ${person.name}` : person.name}</span>
                </span>
                {person.lineage && <small className="hero-lineage">{person.lineage}</small>}
              </span>
            </React.Fragment>
          ))}
        </h1>
        <p className="hero-date">{WEDDING_DATA.eventDateDisplay}</p>
        <p className="hero-place">{WEDDING_DATA.heroPlace}</p>
      </Reveal>
      <a href="#invitation" className="scroll-cue" aria-label="Scroll to the invitation">
        <span>Scroll</span><i aria-hidden="true" />
      </a>
    </section>
  );
}

export function InvitationNote() {
  return (
    <section id="invitation" className="section satin">
      <SectionHeading eyebrow="Together with our families" title="You Are Invited" />
      <Reveal className="note-card">
        <p className="note-lead">{WEDDING_DATA.inviteMessage}</p>
        <figure className="keepsake">
          <img src={`${process.env.PUBLIC_URL}/images/childhood.png`} alt={`${WEDDING_DATA.brideName} and ${WEDDING_DATA.groomName} as children`} loading="lazy" />
          <figcaption>Where it all began</figcaption>
        </figure>
        <p className="note-story">{WEDDING_DATA.story}</p>
        <p className="note-sign stacked-names"><span>{WEDDING_DATA.brideName}</span><b>&amp;</b><span>{WEDDING_DATA.groomName}</span></p>
      </Reveal>
    </section>
  );
}

export function SaveTheDate() {
  const left = useCountdown(WEDDING_DATA.eventDateISO);
  const { scratchDate } = WEDDING_DATA;
  const [revealed, setRevealed] = useState(false);

  return (
    <section id="date" className={`section satin${revealed ? " date-complete" : ""}`}>
      <SectionHeading eyebrow="Mark your calendar" title="Save the Date" />
      <Reveal className="date-block">
        <ScratchCard label="Scratch to reveal the date" onReveal={() => setRevealed(true)}>
          <span className="date-weekday">{scratchDate.weekday}</span>
          <span className="date-full">{scratchDate.date}</span>
          <span className="date-hour">{scratchDate.time}</span>
        </ScratchCard>
        <div className="date-details" aria-hidden={!revealed}>
          <a className="btn btn-gold" href={googleCalendarUrl()} target="_blank" rel="noreferrer" tabIndex={revealed ? 0 : -1}>
            Add to Calendar
          </a>
        </div>
      </Reveal>
      <Reveal as="p" className="countdown-heading">Counting every moment</Reveal>
      <Reveal className="countdown" aria-label="Countdown to the Nikkah">
        {[["Days", left.days], ["Hours", left.hours], ["Mins", left.minutes], ["Secs", left.seconds]].map(([label, val]) => (
          <div key={label} className="countdown-cell">
            <span className="countdown-num">{String(val).padStart(2, "0")}</span>
            <span className="countdown-label">{label}</span>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

export function ProgramOfEvents() {
  return (
    <section id="program" className="section satin">
      <SectionHeading eyebrow="Program of celebrations" title="An Evening of Blessings" />
      <ol className="program">
        {WEDDING_DATA.program.map((item, idx) => (
          <Reveal as="li" key={item.label} className="program-item" style={{ transitionDelay: `${idx * 90}ms` }}>
            <span className="program-time">{item.time}</span>
            <h3>{item.label}</h3>
            <p>{item.detail}</p>
            {idx < WEDDING_DATA.program.length - 1 && <span className="program-star" aria-hidden="true">✦</span>}
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

export function PhotoGallery() {
  if (WEDDING_DATA.gallery.length === 0) return null;
  return (
    <section id="gallery" className="section satin">
      <SectionHeading eyebrow="Moments" title="Our Gallery" />
      <div className="gallery">
        {WEDDING_DATA.gallery.map((src, idx) => (
          <Reveal key={src} className="gallery-photo" style={{ transitionDelay: `${idx * 80}ms` }}>
            <img src={src} alt={`Celebration moment ${idx + 1}`} loading="lazy" />
          </Reveal>
        ))}
      </div>
      <p className="gallery-caption">Captured glimpses on our journey to forever.</p>
    </section>
  );
}

export function VenueSection() {
  const { venueDetails } = WEDDING_DATA;
  return (
    <section id="venue" className="section satin">
      <SectionHeading eyebrow="Find your way" title="The Venue" />
      <Reveal className="venue-card">
        <div className="venue-map">
          <iframe title="Venue map" src={venueDetails.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
        <h3>{venueDetails.name}</h3>
        <p>{venueDetails.address}</p>
        <a href={venueDetails.mapUrl} target="_blank" rel="noreferrer" className="btn btn-velvet">
          Get Directions
        </a>
      </Reveal>
    </section>
  );
}

export function DressCode() {
  const { dressCode } = WEDDING_DATA;
  return (
    <section id="dress-code" className="section satin">
      <SectionHeading eyebrow="What to wear" title="Dress Code" />
      <Reveal>
        <p className="dress-title">{dressCode.title}</p>
        <p className="dress-note">{dressCode.note}</p>
        <ul className="palette">
          {dressCode.palette.map((swatch) => (
            <li key={swatch.hex}>
              <span style={{ background: swatch.hex }} aria-hidden="true" />
              <small>{swatch.name}</small>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
