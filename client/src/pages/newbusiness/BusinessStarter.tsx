// src/pages/newbusiness/BusinessStarter.tsx
import { useEffect, useState } from "react";

import imgbsn from "../../assets/images/business1.jpg";
import "./BusinessStarter.css";

type Props = {
  leaving: boolean;
  onStart: () => void;
};

export default function BusinessStarter({ leaving, onStart }: Props) {
  const [imageReady, setImageReady] = useState(false);

  // Preload the image so the button can enable at the right moment
  useEffect(() => {
    const img = new Image();
    img.src = imgbsn;
    if (img.complete && img.naturalWidth > 0) {
      setImageReady(true);
      return;
    }
    img.onload = () => setImageReady(true);
    img.onerror = () => setImageReady(true);
  }, []);

  return (
    <div
      className={[
        "overall-business-starter",
        imageReady ? "is-ready" : "is-loading",
        leaving ? "is-leaving" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <img
        src={imgbsn}
        alt=""
        className="overall-business-starter__img"
        draggable={false}
      />

      <div className="overall-business-starter__content">
        <div className="overall-business-starter__actions">
          <p className="overall-business-starter__statement">
            Put your business on the map today.
          </p>

          <button
            type="button"
            className="overall-business-starter__btn"
            onClick={onStart}
            disabled={leaving || !imageReady}
          >
            Start
            <span className="overall-business-starter__arrow" aria-hidden="true">
              →
            </span>
          </button>

          <p className="overall-business-starter__footnote">
            Takes about 3 minutes.
          </p>
        </div>
      </div>
    </div>
  );
}