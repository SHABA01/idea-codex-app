import { flushSync } from "react-dom";
import { readBackgrounds } from "./backgroundDots";
import "../styles/ThemeAnimation.css";

const DURATION = 1000;
const STEPS = 30;
const GOLD = "#FFD52D";
const OUTLINE = 2.5;
const GAP = 200; // space between start points where a page has no dots

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const inside = (box, x, y) => x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;

/** Every dot on the screen now. Parts of a page without dots get unseen start points. */
function startPoints(width, height) {
  const screen = { left: 0, top: 0, right: width, bottom: height };
  const backgrounds = readBackgrounds();
  const points = backgrounds.flatMap(({ dots }) => dots).filter((dot) => inside(screen, dot.x, dot.y));
  for (let left = 0; left < width; left += GAP) {
    for (let top = 0; top < height; top += GAP) {
      const x = left + GAP * (0.2 + Math.random() * 0.6);
      const y = top + GAP * (0.2 + Math.random() * 0.6);
      if (!backgrounds.some(({ box }) => inside(box, x, y))) points.push({ x, y, vx: 0, vy: 0 });
    }
  }
  return points.length ? points : [{ x: width / 2, y: height / 2, vx: 0, vy: 0 }];
}

/** How far the circles must grow to cover the whole screen, with room for the dots to drift. */
function fullRadius(points, width, height) {
  let radius = 0;
  for (let x = 0; x <= width + 20; x += 20) {
    for (let y = 0; y <= height + 20; y += 20) {
      radius = Math.max(radius, Math.min(...points.map((p) => Math.hypot(p.x - x, p.y - y))));
    }
  }
  return radius + 40;
}

/** Each circle at a moment from 0 to 1, still centred on its drifting dot. */
const circlesAt = (points, full, t) => {
  const seconds = (t * DURATION) / 1000;
  return points.map((p) => [p.x + p.vx * seconds, p.y + p.vy * seconds, full * ease(t)]);
};

/** A thin line around the joined circles, in step with the animation that cuts the page. */
function drawOutline(canvas, animation, points, full) {
  const ctx = canvas.getContext("2d");
  const density = canvas.width / window.innerWidth;
  ctx.scale(density, density);
  ctx.fillStyle = GOLD;

  const fill = (circles, extra, mode) => {
    ctx.globalCompositeOperation = mode;
    ctx.beginPath();
    for (const [x, y, r] of circles) {
      ctx.moveTo(x + r + extra, y);
      ctx.arc(x, y, r + extra, 0, Math.PI * 2);
    }
    ctx.fill();
  };
  const frame = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = (animation.currentTime ?? DURATION) / DURATION;
    if (t >= 1 || !canvas.isConnected) return;
    const circles = circlesAt(points, full, t);
    fill(circles, OUTLINE, "source-over");
    fill(circles, 0, "destination-out");
    requestAnimationFrame(frame);
  };
  frame();
}

/**
 * Changes the theme with `apply`. The new colours spread in a circle from every
 * background dot at once, until the circles join and fill the screen. Without
 * support, or when the person has turned motion off, the change is instant.
 */
export function animateThemeChange(apply) {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !document.startViewTransition) return apply();

  const root = document.documentElement;
  const canvas = document.createElement("canvas");
  canvas.className = "theme-outline";

  root.classList.add("theme-changing");
  const change = document.startViewTransition(() => {
    flushSync(apply);
    document.body.append(canvas);
  });

  change.ready
    .then(() => {
      const { innerWidth: width, innerHeight: height } = window;
      const density = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * density;
      canvas.height = height * density;
      const points = startPoints(width, height);
      const full = fullRadius(points, width, height);
      const shapes = Array.from({ length: STEPS + 1 }, (_, step) => {
        const circles = circlesAt(points, full, step / STEPS);
        return `path("${circles.map((c) => circle(...c)).join("")}")`;
      });
      const animation = root.animate(
        { clipPath: shapes },
        { duration: DURATION, pseudoElement: "::view-transition-new(root)" }
      );
      drawOutline(canvas, animation, points, full);
    })
    .catch(() => {}); // skipped, for example when the tab is hidden: the theme still changed

  change.finished.finally(() => {
    canvas.remove();
    if (!document.querySelector(".theme-outline")) root.classList.remove("theme-changing");
  });
}
