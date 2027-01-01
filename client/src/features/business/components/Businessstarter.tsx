// Businessstarter.tsx
//
// Short intro screen shown before the business menu.
// One background image, three copy snippets that swap every
// SEGMENT_MS. Hands off via onDone() after TOTAL_MS.

import { useEffect, useRef, useState } from "react";
import "./businessstarter.css";

import bsnprofile1 from "../../../assets/images/bsnprofil1.jpg";

// ── Copy snippets — short, 3 beats ────────────────────
const COPY = [
  {
    kicker: "Step 1 — Sign in",
    title: "Sign in to your account.",
    sub: "Use the account that owns the business.",
  },
  {
    kicker: "Step 2 — Business details",
    title: "Tell us about your business.",
    sub: "Name, category, location — a few quick fields.",
  },
  {
    kicker: "Step 3 — You're live",
    title: "Your storefront is ready.",
    sub: "Add listings whenever you're ready.",
  },
];

// ── Timing — tweak these two numbers only ──────────────
const SEGMENT_MS = 1500;                     // each copy beat stays on screen this long
const TOTAL_MS = SEGMENT_MS * COPY.length;   // 4500ms — hands off to menu here

type Props = {
  onDone?: () => void;
};

export default function Businessstarter({ onDone }: Props) {
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const doneRef = useRef(false);

  // Advance copy beats smoothly
  useEffect(() => {
    if (COPY.length <= 1) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1 >= COPY.length ? i : i + 1));
    }, SEGMENT_MS);
    return () => clearInterval(id);
  }, []);

  // Progress bar 0 → 100 over TOTAL_MS + fire onDone once
  useEffect(() => {
    const start = performance.now();
    let raf: number;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / TOTAL_MS) * 100);
      setProgress(pct);

      if (pct < 100) {
        raf = requestAnimationFrame(tick);
      } else if (!doneRef.current) {
        doneRef.current = true;
        onDone?.();
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  const active = COPY[index];

  return (
    <div className="bs-root">
      {/* Brand mark */}
      <div className="bs-brand">
        <span className="bs-brand-dot" />
        <span>Your Business</span>
      </div>

      {/* Single scene image */}
      <div className="bs-scene is-active">
        <img src={bsnprofile1} alt={active.title} />

        {/* Copy beat — keyed by kicker so it re-mounts and fades in */}
        <div className="bs-copy" key={active.kicker}>
          <span className="bs-kicker">{active.kicker}</span>
          <h1 className="bs-title">{active.title}</h1>
          <p className="bs-sub">{active.sub}</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="bs-progress">
        <div
          className="bs-progress-fill"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}