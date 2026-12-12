// src/pages/newbusiness/BusinessStarter.tsx
import { useRef, useState } from "react";
import "./BusinessStarter.css";
import 'bootstrap/dist/css/bootstrap.min.css'
type Props = {
  onStart: () => void;
};

function BusinessStarter({ onStart }: Props) {
  const [leaving, setLeaving] = useState(false);
  const [drag, setDrag] = useState(0);        // -1 .. 0 (only leftward)
  const [dragging, setDragging] = useState(false);

  const startX = useRef<number | null>(null);
  const startY = useRef<number | null>(null);
  const lockAxis = useRef<"x" | "y" | null>(null);

  const trigger = () => {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(onStart, 550);
  };

  const resetDrag = () => {
    setDragging(false);
    setDrag(0);
    startX.current = null;
    startY.current = null;
    lockAxis.current = null;
  };

  const onTouchStart = (e: React.TouchEvent) => {
    if (leaving) return;
    startX.current = e.touches[0].clientX;
    startY.current = e.touches[0].clientY;
    lockAxis.current = null;
    setDragging(true);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (leaving || startX.current == null || startY.current == null) return;
    const dx = e.touches[0].clientX - startX.current;
    const dy = e.touches[0].clientY - startY.current;

    // Decide axis on first meaningful movement
    if (lockAxis.current == null) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      lockAxis.current = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }

    if (lockAxis.current !== "x") return;

    // Only leftward swipe visually drags the page
    const progress = Math.min(0, Math.max(-1, dx / 240)); // px → -1..0
    setDrag(progress);
  };

  const onTouchEnd = () => {
    if (leaving) return;
    const progress = drag;
    resetDrag();

    // If dragged past ~35% of the threshold, finish the transition
    if (progress <= -0.35) {
      trigger();
    }
  };

  // Live transform while dragging
  const dragAngle = drag * -45;                    // 0 → -45°
  const dragOpacity = 1 - Math.abs(drag) * 0.5;    // 1 → 0.5

  const style =
    dragging && !leaving
      ? {
          transform: `
            perspective(1400px)
            rotate3d(0.3, -0.5, 1, ${dragAngle}deg)
            translate3d(0, 0, ${Math.abs(drag) * 40}px)
            scale(${1 + Math.abs(drag) * 0.02})
          `,
          opacity: dragOpacity,
          transition: "none",
        }
      : undefined;

  return (
    <div
      className={`overall-business-starter${leaving ? " is-leaving" : ""}`}
      style={style}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={resetDrag}
    >
      <div className="overall-business-starter__top">
        <p className="overall-business-starter__text text-light">
          Put your business on the map today.
        </p>

        <div className="overall-business-starter__controls">
          <span className="overall-business-starter__dots" aria-hidden="true">
            <span className="overall-business-starter__dot is-active" />
            <span className="overall-business-starter__dot" />
          </span>

          <button
            type="button"
            className="overall-business-starter__arrow-btn"
            onClick={trigger}
            aria-label="Get started"
          >
            <span className="overall-business-starter__arrow">→</span>
          </button>
        </div>

        <p className="overall-business-starter__hint">
          <span className="overall-business-starter__hint-text">
            Swipe to get started
          </span>
        </p>
      </div>
    </div>
  );
}

export default BusinessStarter;