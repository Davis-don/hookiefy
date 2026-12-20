// src/features/components/newbusiness/homefeed/confetti.ts

type ConfettiOptions = {
  count?: number;
  colors?: string[];
  duration?: number;        // ms each piece stays visible
  spread?: number;          // px radius the pieces travel
};

const DEFAULT_COLORS = [
  "#f58529", // IG orange
  "#dd2a7b", // IG pink
  "#8134af", // IG purple
  "#22c55e", // green
  "#3b82f6", // blue
  "#facc15", // yellow
];

/**
 * Fires a burst of confetti from a given DOM element.
 * Creates temporary nodes, animates them with Web Animations API,
 * and removes them on completion. Zero external dependencies.
 */
export function fireConfetti(
  anchor: HTMLElement | null,
  opts: ConfettiOptions = {},
) {
  if (!anchor) return;

  const {
    count = 18,
    colors = DEFAULT_COLORS,
    duration = 900,
    spread = 140,
  } = opts;

  const rect = anchor.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;

  // Container so all pieces share a stacking context
  const layer = document.createElement("div");
  layer.style.cssText = `
    position: fixed;
    left: 0; top: 0;
    width: 100vw; height: 100vh;
    pointer-events: none;
    z-index: 9999;
    overflow: hidden;
  `;
  document.body.appendChild(layer);

  for (let i = 0; i < count; i++) {
    const piece = document.createElement("span");

    const color = colors[i % colors.length];
    const size = 6 + Math.random() * 6;          // 6–12px square
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.6;
    const distance = spread * (0.6 + Math.random() * 0.6);
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;
    const rotate = -180 + Math.random() * 360;

    piece.style.cssText = `
      position: absolute;
      left: ${originX}px;
      top: ${originY}px;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border-radius: ${Math.random() > 0.5 ? "50%" : "2px"};
      opacity: 0;
      transform: translate(-50%, -50%) scale(0.3);
      will-change: transform, opacity;
    `;
    layer.appendChild(piece);

    // Web Animations API — keyframes with an ease-out curve
    const anim = piece.animate(
      [
        { opacity: 1, transform: "translate(-50%, -50%) scale(1) rotate(0deg)" },
        {
          opacity: 1,
          transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${rotate}deg)`,
        },
        {
          opacity: 0,
          transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px + 40px)) scale(0.6) rotate(${rotate + 60}deg)`,
        },
      ],
      {
        duration,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        delay: Math.random() * 60,
        fill: "forwards",
      },
    );

    anim.onfinish = () => piece.remove();
  }

  // Clean up the layer after everything's done
  window.setTimeout(() => layer.remove(), duration + 200);
}