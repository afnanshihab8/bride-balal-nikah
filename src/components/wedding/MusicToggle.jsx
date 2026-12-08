import { WEDDING_DATA } from "../../data/wedding";
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

const WEDDING_JINGLE = [
  392, 493.88, 587.33, 783.99,
  659.25, 587.33, 493.88, 523.25,
  587.33, 659.25, 783.99, 880,
  783.99, 659.25, 587.33, 493.88
];

function scheduleBell(context, destination, frequency, when, volume = 0.16) {
  const gain = context.createGain();
  const filter = context.createBiquadFilter();
  const partials = [
    { ratio: 1, level: 0.7 },
    { ratio: 2.01, level: 0.22 },
    { ratio: 3.98, level: 0.08 }
  ];

  filter.type = "lowpass";
  filter.frequency.value = 4200;
  filter.Q.value = 0.8;

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 1.8);
  filter.connect(gain);
  gain.connect(destination);

  partials.forEach(({ ratio, level }) => {
    const oscillator = context.createOscillator();
    const partialGain = context.createGain();
    oscillator.type = ratio === 1 ? "triangle" : "sine";
    oscillator.frequency.value = frequency * ratio;
    oscillator.detune.value = ratio === 1 ? -2 : 3;
    partialGain.gain.value = level;
    oscillator.connect(partialGain);
    partialGain.connect(filter);
    oscillator.start(when);
    oscillator.stop(when + 1.85);
  });
}

function scheduleShehnai(context, destination, frequency, when) {
  const oscillator = context.createOscillator();
  const vibrato = context.createOscillator();
  const vibratoDepth = context.createGain();
  const gain = context.createGain();
  const filter = context.createBiquadFilter();

  oscillator.type = "triangle";
  oscillator.frequency.value = frequency;
  vibrato.type = "sine";
  vibrato.frequency.value = 5.2;
  vibratoDepth.gain.value = 3.6;
  filter.type = "bandpass";
  filter.frequency.value = 1250;
  filter.Q.value = 0.7;
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(0.055, when + 0.09);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 1.45);

  vibrato.connect(vibratoDepth);
  vibratoDepth.connect(oscillator.frequency);
  oscillator.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  vibrato.start(when);
  oscillator.start(when);
  vibrato.stop(when + 1.5);
  oscillator.stop(when + 1.5);
}

function scheduleTabla(context, destination, when, accented) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const frequency = accented ? 145 : 92;

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, when);
  oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.52, when + 0.16);
  gain.gain.setValueAtTime(accented ? 0.12 : 0.07, when);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.22);
  oscillator.connect(gain);
  gain.connect(destination);
  oscillator.start(when);
  oscillator.stop(when + 0.24);
}

function createWeddingJingleEngine() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;

  const context = new AudioContext();
  const master = context.createGain();
  const warmth = context.createBiquadFilter();
  const droneGain = context.createGain();
  const droneFrequencies = [98, 146.83, 196];
  const droneOscillators = droneFrequencies.map((frequency, index) => {
    const oscillator = context.createOscillator();
    const voiceGain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    oscillator.detune.value = index === 2 ? 4 : -3;
    voiceGain.gain.value = index === 0 ? 0.32 : 0.1;
    oscillator.connect(voiceGain);
    voiceGain.connect(droneGain);
    oscillator.start();
    return oscillator;
  });

  warmth.type = "lowpass";
  warmth.frequency.value = 3600;
  droneGain.gain.value = 0.07;
  master.gain.value = 0.28;
  droneGain.connect(warmth);
  warmth.connect(master);
  master.connect(context.destination);

  let step = 0;
  const openingTime = context.currentTime + 0.05;
  [392, 493.88, 587.33, 783.99].forEach((frequency, index) => {
    scheduleBell(context, master, frequency, openingTime + index * 0.09, 0.11);
  });

  let nextNote = context.currentTime + 0.58;
  const scheduler = window.setInterval(() => {
    while (nextNote < context.currentTime + 0.35) {
      const melodyNote = WEDDING_JINGLE[step % WEDDING_JINGLE.length];
      scheduleBell(context, master, melodyNote, nextNote, step % 4 === 0 ? 0.17 : 0.12);
      if (step % 4 === 0) scheduleShehnai(context, master, melodyNote / 2, nextNote);
      if (step % 2 === 0 || step % 4 === 3) scheduleTabla(context, master, nextNote, step % 8 === 0);
      step += 1;
      nextNote += 0.38;
    }
  }, 100);

  return {
    context,
    scheduler,
    async stop() {
      window.clearInterval(scheduler);
      master.gain.cancelScheduledValues(context.currentTime);
      master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), context.currentTime);
      master.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.35);
      droneOscillators.forEach((oscillator) => oscillator.stop(context.currentTime + 0.4));
      await new Promise((resolve) => window.setTimeout(resolve, 420));
      if (context.state !== "closed") await context.close();
    }
  };
}

const SONG_URL = `${process.env.PUBLIC_URL}/music/khwabida.mp3`;
const SONG_START = WEDDING_DATA.songStartSeconds || 0;

export const MusicToggle = forwardRef(function MusicToggle(_, ref) {
  const [playing, setPlaying] = useState(false);
  const engineRef = useRef(null);
  const audioRef = useRef(null);
  const songMissingRef = useRef(false);

  const startSong = async () => {
    if (songMissingRef.current) return false;
    if (!audioRef.current) {
      // The #t fragment makes the browser fetch from the lyrics, not the intro.
      const audio = new Audio(SONG_START ? `${SONG_URL}#t=${SONG_START}` : SONG_URL);
      audio.volume = 0.55;
      audio.addEventListener("ended", () => {
        audio.currentTime = SONG_START;
        audio.play().catch(() => {});
      });
      audioRef.current = audio;
    }
    try {
      await audioRef.current.play();
      return true;
    } catch (error) {
      // Autoplay blocks are retried on the next tap; a missing or unreadable file falls back to the jingle.
      if (error?.name !== "NotAllowedError") {
        songMissingRef.current = true;
        audioRef.current = null;
      }
      return false;
    }
  };

  const startJingle = async () => {
    if (engineRef.current) {
      if (engineRef.current.context.state === "suspended") await engineRef.current.context.resume();
      return true;
    }
    const engine = createWeddingJingleEngine();
    if (!engine) return false;
    engineRef.current = engine;
    await engine.context.resume();
    return true;
  };

  const start = async () => {
    const ok = (await startSong()) || (songMissingRef.current && (await startJingle()));
    setPlaying(Boolean(ok));
  };

  const stop = async () => {
    audioRef.current?.pause();
    const engine = engineRef.current;
    engineRef.current = null;
    setPlaying(false);
    await engine?.stop();
  };

  const toggle = () => {
    if (playing) stop();
    else start();
  };

  useImperativeHandle(ref, () => ({ start, stop }));

  useEffect(() => () => {
    audioRef.current?.pause();
    if (engineRef.current) {
      window.clearInterval(engineRef.current.scheduler);
      engineRef.current.context.close().catch(() => {});
    }
  }, []);

  return (
    <button
      className={`music-btn${playing ? " is-playing" : ""}`}
      onClick={toggle}
      title={playing ? "Mute music" : "Play music"}
      aria-label={playing ? "Mute music" : "Play music"}
      aria-pressed={playing}
    >
      {playing ? <Volume2 size={20} /> : <VolumeX size={20} />}
      <span className="music-label">{playing ? "Music on" : "Music off"}</span>
    </button>
  );
});
