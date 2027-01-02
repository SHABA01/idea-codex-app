import { flushSync } from "react-dom";
import "../styles/ThemeAnimation.css";

const DURATION = 1100;
const STEPS = 44;
const GOLD = "#FFD52D";

const part = (t, from, to) => Math.min(1, Math.max(0, (t - from) / (to - from)));
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

/** Dots spread over the screen, each lighting up later the further it is from the button. */
function makeDots(width, height, origin) {
  const diagonal = Math.hypot(width, height);
  const columns = width > height ? 7 : 4;
  const rows = width > height ? 5 : 7;
  return Array.from({ length: columns * rows }, (_, i) => {
    const x = ((i % columns) + 0.2 + Math.random() * 0.6) * (width / columns);
    const y = (Math.floor(i / columns) + 0.2 + Math.random() * 0.6) * (height / rows);
    return { x, y, start: (Math.hypot(x - origin.x, y - origin.y) / diagonal) * 0.55 };
  });
}

/** The lines and dots drawn over the page while the new theme spreads. */
function drawNetwork(canvas, dots, width, height) {
  const ctx = canvas.getContext("2d");
  const reach = Math.hypot(width, height) * 0.22;
  const begun = performance.now();

  const frame = (now) => {
    const t = (now - begun) / DURATION;
    ctx.clearRect(0, 0, width, height);
    if (t >= 1 || !canvas.isConnected) return;
    const fade = 1 - part(t, 0.7, 1);
    const light = (dot) => part(t, dot.start - 0.12, dot.start + 0.05);

    ctx.strokeStyle = ctx.fillStyle = GOLD;
    ctx.lineWidth = 1.5;
    dots.forEach((a, i) => {
      if (!light(a)) return;
      for (const b of dots.slice(i + 1)) {
        if (Math.hypot(a.x - b.x, a.y - b.y) > reach) continue;
        ctx.globalAlpha = Math.min(light(a), light(b)) * fade;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.globalAlpha = light(a) * fade;
      ctx.beginPath();
      ctx.arc(a.x, a.y, 4, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/**
 * Changes the theme with `apply`, and carries the new colours across the screen
 * from dot to dot. Without support, or when the person has turned motion off,
 * the change is instant.
 */
export function animateThemeChange(apply, from) {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !document.startViewTransition) return apply();

  const root = document.documentElement;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const box = from?.getBoundingClientRect();
  const origin = box ? { x: box.x + box.width / 2, y: box.y + box.height / 2 } : { x: width / 2, y: 0 };
  const dots = makeDots(width, height, origin);
  const canvas = document.createElement("canvas");
  canvas.className = "theme-network";
  canvas.width = width;
  canvas.height = height;

  root.classList.add("theme-changing");
  const change = document.startViewTransition(() => {
    flushSync(apply);
    document.body.append(canvas);
  });

  change.ready
    .then(() => {
      drawNetwork(canvas, dots, width, height);
      const full = Math.hypot(width, height);
      const shapes = Array.from({ length: STEPS + 1 }, (_, step) => {
        const t = step / STEPS;
        const spread = dots
          .map((dot) => circle(dot.x, dot.y, ease(part(t, dot.start, dot.start + 0.45)) * full * 0.34))
          .join("");
        return `path("${spread}${circle(origin.x, origin.y, ease(part(t, 0, 0.6)) * full * 0.22)}")`;
      });
      root.animate({ clipPath: shapes }, { duration: DURATION, pseudoElement: "::view-transition-new(root)" });
    })
    .catch(() => {}); // skipped, for example when the tab is hidden: the theme still changed

  change.finished.finally(() => {
    canvas.remove();
    if (!document.querySelector(".theme-network")) root.classList.remove("theme-changing");
  });
}
