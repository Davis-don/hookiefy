// src/pages/newbusiness/BusinessStarter.tsx
import { useRef, useState } from "react";
import "./BusinessStarter.css";
import 'bootstrap/dist/css/bootstrap.min.css'
type Props = {
  onStart: () => void;
};

function BusinessStarter({ onStart }: Props) {
  const [leaving, setLeaving] = useState(false);

  const startX = useRef<number | null>(null);
  const startY = useRef<number | null>(null);

  const handleGo = () => {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(onStart, 500);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
    startY.current = e.touches[0].clientY;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (startX.current == null || startY.current == null) return;
    const dx = e.changedTouches[0].clientX - startX.current;
    const dy = e.changedTouches[0].clientY - startY.current;
    startX.current = null;
    startY.current = null;

    // Left swipe only; ignore vertical gestures
    if (dx < -50 && Math.abs(dx) > Math.abs(dy)) {
      handleGo();
    }
  };

  return (
    <div
      className={`overall-business-starter${leaving ? " is-leaving" : ""}`}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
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
            onClick={handleGo}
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