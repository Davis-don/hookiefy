// src/pages/newbusiness/BusinessStarter.tsx
import { useState } from "react";
import './BusinessStarter.css'

type Props = {
  onStart: () => void;
};

export default function BusinessStarter({ onStart }: Props) {
  const [leaving, setLeaving] = useState(false);

  const trigger = () => {
    if (leaving) return;
    setLeaving(true);

    // Give the "opening" animation + spinner a moment to play
    // before the parent swaps to Allbusinesses.
    window.setTimeout(onStart, 700);
  };

  return (
    <div
      className={`overall-business-starter${leaving ? " is-leaving" : ""}`}
      onClick={trigger}
    >
      <div className="overall-business-starter__top">
        <p className="overall-business-starter__text">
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
            onClick={(e) => {
              e.stopPropagation();
              trigger();
            }}
            aria-label="Open my businesses"
          >
            <span className="overall-business-starter__arrow">→</span>
          </button>
        </div>

        <p className="overall-business-starter__hint">
          <span className="overall-business-starter__hint-text">
            {leaving ? "Opening…" : "Tap to open your businesses"}
          </span>
        </p>
      </div>

      {leaving && (
        <div className="overall-business-starter__loader" aria-live="polite">
          <div className="overall-business-starter__spinner" />
        </div>
      )}
    </div>
  );
}