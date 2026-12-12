// src/pages/NewBusiness/BusinessStarter.tsx
import { useEffect, useRef, useState } from "react";

import firstimgbsn from "../../assets/images/business1.jpg";
import Spinner from "../../components/Spinner/Spinner";
import "./BusinessStarter.css";

type Props = {
  leaving: boolean;
  onStart: () => void;
};

export default function BusinessStarter({ leaving, onStart }: Props) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [imageReady, setImageReady] = useState(false);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) setImageReady(true);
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
    >
      <img
        ref={imgRef}
        src={firstimgbsn}
        alt=""
        aria-hidden="true"
        className="biz-starter__bg"
        draggable={false}
        onLoad={() => setImageReady(true)}
        onError={() => setImageReady(true)}
      />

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