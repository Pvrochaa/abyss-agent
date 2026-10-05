"use client";

import { useEffect, useRef } from "react";

type Flake = {
  x: number;
  y: number;
  r: number;
  vy: number;
  phase: number;
  alpha: number;
};

export default function MarineSnow({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let flakes: Flake[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let running = false;

    function seed() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas!.clientWidth;
      height = canvas!.clientHeight;
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(90, Math.round((width * height) / 16000));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.4 + Math.random() * 1.3,
        vy: 0.06 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.12 + Math.random() * 0.38,
      }));
    }

    function draw(t: number) {
      ctx!.clearRect(0, 0, width, height);
      for (const f of flakes) {
        const x = f.x + Math.sin(t / 2400 + f.phase) * 6;
        ctx!.beginPath();
        ctx!.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(153, 217, 241, ${f.alpha})`;
        ctx!.fill();
      }
    }

    function tick(t: number) {
      for (const f of flakes) {
        f.y += f.vy;
        if (f.y > height + 4) {
          f.y = -4;
          f.x = Math.random() * width;
        }
      }
      draw(t);
      frame = requestAnimationFrame(tick);
    }

    function start() {
      if (running || reduced) return;
      running = true;
      frame = requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(frame);
    }

    seed();
    draw(0);

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !document.hidden) start();
      else stop();
    });
    io.observe(canvas);

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    const onResize = () => {
      seed();
      draw(0);
    };
    window.addEventListener("resize", onResize);

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
