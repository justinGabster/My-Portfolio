"use client";

import { useEffect, useRef, useState } from "react";
import TechText from "@/components/TechText";

// Each TechText draws one line of one colour, so the name is split into
// segments. Every segment gets the same font size and is positioned so its
// letters line up exactly like the original two-line heading.
const LINES = [
  [{ text: "JUSTIN GABRIEL", color: "#f0f0f0", accent: "#cc0000", sweep: true }],
  [
    { text: "D.", color: "#f0f0f0", accent: "#cc0000", sweep: false },
    { text: "A JOSE", color: "#cc0000", accent: "#ff1a1a", sweep: false, glow: true },
  ],
];

const WEIGHT = 900; // matches the old font-black heading
const LETTER_SPACING = -0.05; // em, TechText default
const MAX_SIZE = 64; // px, close to the old md:text-6xl
const GAP = 0.3; // em between segments on the same line
const LINE_HEIGHT = 1.25; // TechText needs height >= ~1.1x the font size so height never shrinks it
const FIT = 0.88; // TechText only uses 90% of its width; leave a little extra room

type Layout = {
  size: number;
  lines: { left: number; width: number }[][];
};

export default function HeroName() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return;
    let alive = true;

    const inkWidth = (text: string, size: number) => {
      ctx.font = `${WEIGHT} ${size}px ${getComputedStyle(wrap).fontFamily}`;
      if ("letterSpacing" in ctx) ctx.letterSpacing = `${LETTER_SPACING * size}px`;
      const m = ctx.measureText(text);
      return m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    };

    const measure = () => {
      if (!alive) return;
      const available = wrap.clientWidth;
      if (!available) return;
      // Width of each full line at 100px, then scale so the longest line fits.
      const lineWidth = (line: (typeof LINES)[number], size: number) =>
        line.reduce((sum, seg, i) => sum + inkWidth(seg.text, size) + (i ? GAP * size : 0), 0);
      const widest = Math.max(...LINES.map(line => lineWidth(line, 100)));
      const size = Math.min(MAX_SIZE, (available * 0.98 * 100) / widest);

      const lines = LINES.map(line => {
        let x = 0;
        return line.map((seg, i) => {
          if (i) x += GAP * size;
          const ink = inkWidth(seg.text, size);
          const width = ink / FIT;
          // TechText left-aligns with a 5% margin; shift left so the ink starts at x.
          const box = { left: x - width * 0.05, width };
          x += ink;
          return box;
        });
      });
      setLayout({ size, lines });
    };

    const observer = new ResizeObserver(measure);
    observer.observe(wrap);
    document.fonts.ready.then(measure);
    measure();
    return () => {
      alive = false;
      observer.disconnect();
    };
  }, []);

  return (
    <div className="mb-4">
      <h1 className="sr-only">Justin Gabriel D. A Jose</h1>
      <div
        ref={wrapRef}
        aria-hidden="true"
        className="font-[family-name:var(--font-display)] w-full"
      >
        {layout ? (
          LINES.map((line, li) => (
            <div key={li} className="relative" style={{ height: layout.size * LINE_HEIGHT }}>
              {line.map((seg, si) => (
                <div
                  key={seg.text}
                  className="absolute top-0 h-full"
                  style={{
                    left: layout.lines[li][si].left,
                    width: layout.lines[li][si].width,
                    filter: seg.glow ? "drop-shadow(0 0 15px rgba(204,0,0,0.4))" : undefined,
                  }}
                >
                  <TechText
                    text={seg.text}
                    fontWeight={WEIGHT}
                    fontSize={layout.size}
                    letterSpacing={LETTER_SPACING}
                    align="left"
                    color={seg.color}
                    accentColor={seg.accent}
                    reveal="letter"
                    dashLength={4}
                    dashGap={2}
                    specks={15}
                    intro="none"
                    clickKick
                    guides={false}
                    sweep={seg.sweep}
                  />
                </div>
              ))}
            </div>
          ))
        ) : (
          // Shown until the font is measured (and during server render), so the hero never looks empty.
          <div className="text-4xl md:text-6xl font-black leading-[1.1] text-[#f0f0f0] uppercase">
            <span>JUSTIN GABRIEL</span><br />
            <span>D. <span className="text-[#cc0000] drop-shadow-[0_0_15px_rgba(204,0,0,0.4)]">A JOSE</span></span>
          </div>
        )}
      </div>
    </div>
  );
}
