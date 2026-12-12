// src/pages/NewBusiness/BusinessStarter.tsx
import { useEffect, useState } from "react";

import firstimgbsn from "../../assets/images/business1.jpg";
import Spinner from "../../components/Spinner/Spinner";
import "./BusinessStarter.css";

type Props = {
  leaving: boolean;
  onStart: () => void;
};

export default function BusinessStarter({ leaving, onStart }: Props) {
  const [imageReady, setImageReady] = useState(false);

  // Preload the image, then flip state so the CSS background
  // fades in. No <img> tag involved — the image is a CSS
  // background on the hero element, which guarantees it
  // always covers the container regardless of layout quirks.
  useEffect(() => {
    const img = new Image();
    img.src = firstimgbsn;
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
        "biz-starter",
        imageReady ? "is-ready" : "is-loading",
        leaving ? "is-leaving" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={
        imageReady
          ? { backgroundImage: `url(${firstimgbsn})` }
          : undefined
      }
    >
      {!imageReady && (
        <div className="biz-starter__loader" aria-hidden="true">
          <Spinner />
        </div>
      )}

      <div className="biz-starter__content">
        <div className="biz-starter__actions">
          <p className="biz-starter__statement">
            Put your business on the map today.
          </p>

          <button
            type="button"
            className="biz-starter__start-btn"
            onClick={onStart}
            disabled={leaving || !imageReady}
          >
            Start
            <span className="biz-starter__start-arrow" aria-hidden="true">
              →
            </span>
          </button>

          <p className="biz-starter__footnote">Takes about 3 minutes.</p>
        </div>
      </div>
    </div>
  );
}