"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_DEPTH, SECTIONS } from "@/lib/sections";

function formatDepth(m: number) {
  return `${Math.round(m).toLocaleString("en-US")}m`;
}

export default function DepthRail() {
  const [depth, setDepth] = useState(0);
  const [activeId, setActiveId] = useState(SECTIONS[0].id);
  const ticking = useRef(false);

  useEffect(() => {
    function onScroll() {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(() => {
        const doc = document.documentElement;
        const scrollable = doc.scrollHeight - doc.clientHeight;
        const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
        setDepth(Math.min(MAX_DEPTH, Math.max(0, ratio * MAX_DEPTH)));

        let current = SECTIONS[0].id;
        for (const section of SECTIONS) {
          const el = document.getElementById(section.id);
          if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.45) {
            current = section.id;
          }
        }
        setActiveId(current);
        ticking.current = false;
      });
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const fillPct = (depth / MAX_DEPTH) * 100;

  return (
    <aside
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-40 hidden h-screen w-20 select-none lg:flex lg:flex-col lg:items-center lg:justify-center"
    >
      <div className="relative flex h-[72vh] flex-col items-center">
        <div className="font-mono-tag mb-3 text-[10px] text-cyan">
          {formatDepth(depth)}
        </div>

        <div className="relative w-px flex-1 bg-steel/40">
          <div
            className="absolute left-0 top-0 w-px bg-linear-to-b from-cyan to-skylight/60 transition-[height] duration-150 ease-out"
            style={{ height: `${fillPct}%` }}
          />
          {SECTIONS.map((section) => {
            const top = (section.depth / MAX_DEPTH) * 100;
            const passed = depth + 1 >= section.depth;
            const active = activeId === section.id;
            return (
              <div
                key={section.id}
                className="absolute left-0 -translate-x-1/2"
                style={{ top: `${top}%` }}
              >
                <div
                  className="h-[5px] w-[5px] rounded-full transition-colors duration-300"
                  style={{
                    background: active
                      ? "var(--color-cyan)"
                      : passed
                        ? "var(--color-skylight)"
                        : "var(--color-steel)",
                    boxShadow: active ? "0 0 8px var(--color-cyan)" : "none",
                  }}
                />
              </div>
            );
          })}
        </div>

        <div className="font-mono-tag mt-3 max-w-[70px] text-center text-[9px] uppercase tracking-[0.15em] text-skylight">
          {SECTIONS.find((s) => s.id === activeId)?.label}
        </div>
      </div>
    </aside>
  );
}
