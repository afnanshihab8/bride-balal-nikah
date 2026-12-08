import React, { useEffect, useRef, useState } from "react";

const REVEAL_THRESHOLD = 0.45;
const CHECK_EVERY_MOVES = 6;

function paintFoil(ctx, width, height) {
  const base = ctx.createLinearGradient(0, 0, width, height);
  base.addColorStop(0, "#A47A36");
  base.addColorStop(0.35, "#E9CB86");
  base.addColorStop(0.55, "#F6E3B0");
  base.addColorStop(0.75, "#D2A24A");
  base.addColorStop(1, "#9C7333");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  // Faint grain so it reads as foil rather than a flat fill.
  for (let i = 0; i < (width * height) / 60; i += 1) {
    ctx.fillStyle = Math.random() > 0.5 ? "rgba(255, 248, 225, 0.25)" : "rgba(110, 72, 18, 0.16)";
    ctx.fillRect(Math.random() * width, Math.random() * height, 1, 1);
  }

  ctx.fillStyle = "rgba(74, 45, 10, 0.72)";
  ctx.font = `500 ${Math.round(Math.min(13, height * 0.12))}px Montserrat, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if ("letterSpacing" in ctx) ctx.letterSpacing = "4px";
  ctx.fillText("SCRATCH TO REVEAL", width / 2, height / 2);
}

function clearedFraction(ctx, canvas) {
  const { width, height } = canvas;
  const data = ctx.getImageData(0, 0, width, height).data;
  const step = Math.max(4, Math.floor(Math.min(width, height) / 30));
  let total = 0;
  let cleared = 0;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      total += 1;
      if (data[(y * width + x) * 4 + 3] < 128) cleared += 1;
    }
  }
  return total ? cleared / total : 0;
}

export function ScratchCard({ label, onReveal, children }) {
  const canvasRef = useRef(null);
  const scratch = useRef({ drawing: false, last: null, moves: 0 });
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const { clientWidth: width, clientHeight: height } = canvas;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.scale(dpr, dpr);
    paintFoil(ctx, width, height);
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(26, height * 0.24);
  }, []);

  const reveal = () => {
    if (revealed) return;
    if (navigator.vibrate) navigator.vibrate(12);
    setRevealed(true);
    onReveal?.();
  };

  const pointAt = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const scratchTo = (point) => {
    const ctx = canvasRef.current.getContext("2d");
    const from = scratch.current.last || point;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(point.x + 0.01, point.y + 0.01);
    ctx.stroke();
    scratch.current.last = point;
  };

  const checkProgress = () => {
    const canvas = canvasRef.current;
    if (clearedFraction(canvas.getContext("2d"), canvas) >= REVEAL_THRESHOLD) reveal();
  };

  const handleDown = (e) => {
    if (revealed) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    scratch.current.drawing = true;
    scratch.current.last = null;
    scratchTo(pointAt(e));
  };

  const handleMove = (e) => {
    if (!scratch.current.drawing || revealed) return;
    scratchTo(pointAt(e));
    scratch.current.moves += 1;
    if (scratch.current.moves % CHECK_EVERY_MOVES === 0) checkProgress();
  };

  const handleUp = () => {
    if (!scratch.current.drawing) return;
    scratch.current.drawing = false;
    scratch.current.last = null;
    checkProgress();
  };

  const handleKey = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      reveal();
    }
  };

  return (
    <div className={`scratch-card${revealed ? " is-revealed" : ""}`}>
      <div className="scratch-content" aria-hidden={!revealed}>{children}</div>
      <canvas
        ref={canvasRef}
        className="scratch-foil"
        role="button"
        tabIndex={revealed ? -1 : 0}
        aria-label={label}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        onKeyDown={handleKey}
      />
    </div>
  );
}
