// Businessstarter.tsx
import { useEffect, useRef, useState } from "react";
import "./businessstarter.css";

import bsnprofile1 from "../../../assets/images/bsnprofil1.jpg";     // African clothes
import bsnprofile3 from "../../../assets/images/bsnprofil2.jpg";     // Hotel
import bsnprofile4 from "../../../assets/images/chssbsnprofile3.jpg"; // Chess
import carmarketplace from "../../../assets/images/carmarketplace.jpg";
import houses from "../../../assets/images/houses_selling.jpg";
import manymore from "../../../assets/images/many_more.jpg";

const SCENES = [
  {
    image: bsnprofile1,
    kicker: "Step 1 — Your brand",
    title: "Sell African fashion to the world.",
    sub: "Showcase your clothes. Get discovered by buyers who love the culture.",
    step: "01",
  },
  {
    image: bsnprofile3,
    kicker: "Step 2 — Your space",
    title: "List your hotel. Fill every room.",
    sub: "Turn views into bookings with a storefront that works while you sleep.",
    step: "02",
  },
  {
    image: bsnprofile4,
    kicker: "Step 3 — Your strategy",
    title: "Move like a chess master.",
    sub: "Every listing is a move. We help you play the right one.",
    step: "03",
  },
  {
    image: carmarketplace,
    kicker: "Step 4 — Your wheels",
    title: "Turn cars into cash.",
    sub: "List vehicles buyers are already searching for. Sell faster.",
    step: "04",
  },
  {
    image: houses,
    kicker: "Step 5 — Your property",
    title: "List homes. Close deals.",
    sub: "Put your houses in front of serious buyers and renters.",
    step: "05",
  },
  {
    image: manymore,
    kicker: "Step 6 — And beyond",
    title: "There's more where that came from.",
    sub: "Any business, any product. Your storefront, your rules.",
    step: "06",
  },
];

// ── Timing — tweak these two numbers only ──────────────
const SCENE_MS = 2600;                     // each scene stays on screen this long
const TOTAL_MS = SCENE_MS * SCENES.length; // 15600ms — starter hands off to menu here

type Props = {
  onDone?: () => void;
};

export default function Businessstarter({ onDone }: Props) {
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const doneRef = useRef(false);

  // Advance scenes smoothly
  useEffect(() => {
    if (SCENES.length <= 1) return;
    const id = setInterval(() => {
      setIndex((i) => {
        if (i + 1 >= SCENES.length) {
          // last scene stays until TOTAL_MS fires onDone
          return i;
        }
        return i + 1;
      });
    }, SCENE_MS);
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

  return (
    <div className="bs-root">
      {/* Brand mark */}
      <div className="bs-brand">
        <span className="bs-brand-dot" />
        <span>Your Business, Wrapped</span>
      </div>

      {/* Scenes */}
      {SCENES.map((scene, i) => {
        const active = i === index;
        return (
          <div
            key={scene.step}
            className={`bs-scene ${active ? "is-active" : ""}`}
          >
            <img src={scene.image} alt={scene.title} />
            {active && (
              <>
                <div className="bs-step" key={`step-${scene.step}`}>
                  {scene.step}
                </div>
                <div className="bs-copy" key={`copy-${scene.step}`}>
                  <span className="bs-kicker">{scene.kicker}</span>
                  <h1 className="bs-title">{scene.title}</h1>
                  <p className="bs-sub">{scene.sub}</p>
                </div>
              </>
            )}
          </div>
        );
      })}

      {/* M-Pesa-style wrapped progress bar */}
      <div className="bs-progress">
        <div
          className="bs-progress-fill"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}