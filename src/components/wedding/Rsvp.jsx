import React, { useState } from "react";
import { Reveal, SectionHeading } from "./Sections";

const RSVP_ENDPOINT = process.env.REACT_APP_RSVP_ENDPOINT;
const ATTENDING = ["Joyfully accepts", "Regretfully declines"];
const GUEST_OPTIONS = ["1", "2", "3", "4", "5+"];

async function sendToSheet(form) {
  if (!RSVP_ENDPOINT) throw new Error("RSVP endpoint is not configured (REACT_APP_RSVP_ENDPOINT).");
  // Apps Script web apps don't send CORS headers, so post as a simple form request and don't read the reply.
  await fetch(RSVP_ENDPOINT, {
    method: "POST",
    mode: "no-cors",
    body: new URLSearchParams({ ...form, submittedAt: new Date().toISOString() })
  });
}

export function RsvpSection() {
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", attending: ATTENDING[0], guests: "1", message: "" });

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    setError("");
    try {
      await sendToSheet(form);
      setStatus("sent");
    } catch (err) {
      console.error(err);
      setError("We couldn't send your RSVP. Please check your connection and try again.");
      setStatus("idle");
    }
  };

  const declining = form.attending === ATTENDING[1];

  return (
    <section id="rsvp" className="section satin">
      <SectionHeading eyebrow="Kindly respond" title="RSVP" />
      <Reveal as="p" className="rsvp-intro">
        We would be delighted to have you with us. Please let us know by filling in the details below.
      </Reveal>

      {status === "sent" ? (
        <Reveal className="rsvp-card rsvp-thanks is-visible">
          <span className="thanks-mark" aria-hidden="true">✦</span>
          <h3>JazakAllah Khair, {form.name.split(" ")[0]}!</h3>
          <p>
            {declining
              ? "Thank you for letting us know. You will be in our thoughts and duas."
              : "Your response has been received. We look forward to celebrating with you."}
          </p>
        </Reveal>
      ) : (
        <Reveal as="form" className="rsvp-card" onSubmit={handleSubmit}>
          <label className="field">
            <span>Full name</span>
            <input required autoComplete="name" placeholder="Your name" value={form.name} onChange={update("name")} />
          </label>

          <label className="field">
            <span>Phone (optional)</span>
            <input type="tel" autoComplete="tel" placeholder="+91" value={form.phone} onChange={update("phone")} />
          </label>

          <fieldset className="field">
            <legend>Will you attend?</legend>
            <div className="toggle-group">
              {ATTENDING.map((option) => (
                <label key={option} className={`toggle${form.attending === option ? " is-active" : ""}`}>
                  <input type="radio" name="attending" value={option} checked={form.attending === option} onChange={update("attending")} />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>

          {!declining && (
            <fieldset className="field">
              <legend>Number of guests</legend>
              <div className="toggle-group toggle-group-small">
                {GUEST_OPTIONS.map((option) => (
                  <label key={option} className={`toggle${form.guests === option ? " is-active" : ""}`}>
                    <input type="radio" name="guests" value={option} checked={form.guests === option} onChange={update("guests")} />
                    {option}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <label className="field">
            <span>A heartfelt wish (optional)</span>
            <textarea rows="3" placeholder="Share your blessings for the couple" value={form.message} onChange={update("message")} />
          </label>

          {error && <p className="rsvp-error" role="alert">{error}</p>}

          <button type="submit" className="btn btn-velvet btn-block" disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Send RSVP"}
          </button>
        </Reveal>
      )}
    </section>
  );
}
