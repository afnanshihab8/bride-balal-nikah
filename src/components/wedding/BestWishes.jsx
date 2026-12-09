import React, { useEffect, useRef, useState } from "react";
import { Reveal, SectionHeading } from "./Sections";

const RSVP_ENDPOINT = process.env.REACT_APP_RSVP_ENDPOINT;
const PAGE_SIZE = 3;
const ROTATE_MS = 5000;
const FADE_MS = 550;

export function BestWishes() {
  const [wishes, setWishes] = useState([]);
  const [page, setPage] = useState(0);
  const [fading, setFading] = useState(false);
  const pageCount = useRef(1);

  useEffect(() => {
    if (!RSVP_ENDPOINT) return undefined;
    let cancelled = false;
    fetch(`${RSVP_ENDPOINT}?mode=wishes`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled || !data?.ok || !Array.isArray(data.wishes) || data.wishes.length === 0) return;
        setWishes(data.wishes);
      })
      .catch(() => {
        // Sheet not reachable yet (or not deployed) — the section simply stays hidden.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  pageCount.current = Math.max(1, Math.ceil(wishes.length / PAGE_SIZE));

  useEffect(() => {
    if (wishes.length <= PAGE_SIZE) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let fadeTimer;
    const rotate = setInterval(() => {
      setFading(true);
      fadeTimer = window.setTimeout(() => {
        setPage((p) => (p + 1) % pageCount.current);
        setFading(false);
      }, FADE_MS);
    }, ROTATE_MS);
    return () => {
      clearInterval(rotate);
      window.clearTimeout(fadeTimer);
    };
  }, [wishes.length]);

  if (wishes.length === 0) return null;

  const visible = wishes.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  return (
    <section id="wishes" className="section satin">
      <SectionHeading eyebrow="With love from our guests" title="Best Wishes" visible />
      {/* Mounts after the wishes fetch, i.e. after App's one-time reveal observer ran, so it must be pre-revealed. */}
      <Reveal className="wishes-wrap is-visible">
        <div className={`wishes-float${fading ? " is-fading" : ""}`}>
          {visible.map((wish, idx) => (
            <blockquote key={idx} className="wish-card" style={{ animationDelay: `${idx * 0.6}s` }}>
              <p>“{wish.message}”</p>
              <cite>— {wish.name}</cite>
            </blockquote>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
