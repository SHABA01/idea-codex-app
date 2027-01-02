// src/components/NeuralNetworkBackground.jsx
import React, { useEffect, useRef } from "react";
import { shareDots } from "../utils/backgroundDots";
import { useTheme } from "../utils/theme";
import "../styles/NeuralNetworkBackground.css";

const LINK_DISTANCE = 120;

const NeuralNetworkBackground = ({
  nodeCount = 40,
  withSpiral = true,
  className = "",
}) => {
  const canvasRef = useRef(null);
  const coloursRef = useRef({});
  const { shown: theme } = useTheme();

  // Only the colours change with the theme: the dots stay where they are
  useEffect(() => {
    const style = getComputedStyle(canvasRef.current);
    coloursRef.current.dots = style.getPropertyValue("--dots");
    coloursRef.current.lines = style.getPropertyValue("--dot-lines");
    coloursRef.current.redraw?.();
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const colours = coloursRef.current;
    const ctx = canvas.getContext("2d");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;

    // Positions are 0 to 1, so the dots stay spread out at any size
    const nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 30, // pixels a second
      vy: (Math.random() - 0.5) * 30,
    }));

    const move = (node, axis, speed, size, seconds) => {
      node[axis] += (node[speed] * seconds) / size;
      if (node[axis] < 0) node[speed] = Math.abs(node[speed]);
      if (node[axis] > 1) node[speed] = -Math.abs(node[speed]);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Lines fade as dots drift apart, so none pop in or out
      ctx.strokeStyle = colours.lines;
      ctx.lineWidth = 0.6;
      nodes.forEach((a, i) => {
        for (const b of nodes.slice(i + 1)) {
          const distance = Math.hypot((a.x - b.x) * width, (a.y - b.y) * height);
          if (distance >= LINK_DISTANCE) continue;
          ctx.globalAlpha = 1 - distance / LINK_DISTANCE;
          ctx.beginPath();
          ctx.moveTo(a.x * width, a.y * height);
          ctx.lineTo(b.x * width, b.y * height);
          ctx.stroke();
        }
      });

      ctx.globalAlpha = 1;
      ctx.fillStyle = colours.dots;
      nodes.forEach((n) => {
        ctx.beginPath();
        ctx.arc(n.x * width, n.y * height, 2, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const tick = (now) => {
      // Time-based, so the speed is the same on every screen; capped so that
      // dots don't jump after the tab was in the background
      const seconds = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (width && height) {
        nodes.forEach((n) => {
          move(n, "x", "vx", width, seconds);
          move(n, "y", "vy", height, seconds);
        });
        draw();
      }
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (calm.matches) return draw(); // still picture for people who turn motion off
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(() => {
      const density = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = width * density;
      canvas.height = height * density;
      ctx.setTransform(density, 0, 0, density, 0, 0);
      draw();
    });

    const stopSharing = shareDots(() => {
      const box = canvas.getBoundingClientRect();
      return {
        box,
        dots: nodes.map(({ x, y, vx, vy }) => ({ x: box.left + x * box.width, y: box.top + y * box.height, vx, vy })),
      };
    });

    colours.redraw = draw;
    resize.observe(canvas);
    calm.addEventListener("change", start);
    start();

    return () => {
      cancelAnimationFrame(frame);
      stopSharing();
      resize.disconnect();
      calm.removeEventListener("change", start);
    };
  }, [nodeCount]);

  return (
    <div className={`neural-wrapper ${className}`} aria-hidden="true">
      {withSpiral && <div className="spiral-overlay"></div>}
      <canvas ref={canvasRef} className="neural-bg" />
    </div>
  );
};

export default NeuralNetworkBackground;
