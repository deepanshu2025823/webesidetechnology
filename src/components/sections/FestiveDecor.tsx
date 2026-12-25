import localFont from "next/font/local";
import { cn } from "@/lib/utils";

/**
 * Christmas & New Year dressing for the home page: a pine garland with
 * twinkling bulbs, the "Christmas & New Year — Special Offer" title with a
 * Santa hat, fireworks, a snow drift and a little winter village. All drawn in
 * SVG/CSS (no images to download) and only rendered in the festive season.
 */

// Kaushan Script (SIL Open Font License), self-hosted like the other faces.
const script = localFont({ src: "../../app/fonts/KaushanScript-latin.woff2", display: "swap", preload: false });

// A strip of pine needles, tiled along the top of a banner: a dark bough with
// needles fanning out above and below it, in a few greens.
const NEEDLES = (() => {
  let p = "";
  const greens = ["#14532d", "#166534", "#15803d", "#1f6f3f", "#0f3d22"];
  for (let i = 0; i < 40; i++) {
    const x = (i * 1.53 + ((i * 7) % 3)) % 60;
    const up = i % 2 === 0;
    const len = 7 + ((i * 5) % 7);
    const dx = (i % 4 < 2 ? 1 : -1) * (3 + ((i * 13) % 4));
    p += `<path d='M${x.toFixed(1)} 13 l${dx.toFixed(1)} ${up ? -len : len}' stroke='${greens[i % greens.length]}' stroke-width='1.8' stroke-linecap='round'/>`;
  }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='60' height='30' viewBox='0 0 60 30'><path d='M0 13 Q30 16 60 13' stroke='#0b2e19' stroke-width='5' fill='none'/>${p}<circle cx='14' cy='12' r='1.6' fill='#fef3c7' opacity='.8'/><circle cx='44' cy='15' r='1.4' fill='#fef3c7' opacity='.7'/></svg>`)}")`;
})();

const BULBS = ["#fde68a", "#fca5a5", "#fde68a", "#bbf7d0", "#fde68a", "#fca5a5", "#fde68a", "#bfdbfe"];

export function FestiveStyles() {
  return (
    <style>{`
      .fx-bulb{animation:fx-glow 2.4s ease-in-out infinite}
      @keyframes fx-glow{0%,100%{opacity:.55;filter:drop-shadow(0 0 2px currentColor)}50%{opacity:1;filter:drop-shadow(0 0 9px currentColor)}}
      .fx-burst{transform-origin:center;animation:fx-burst 2.8s ease-out infinite}
      @keyframes fx-burst{0%{transform:scale(.2);opacity:0}25%{opacity:1}70%{transform:scale(1);opacity:.9}100%{transform:scale(1.08);opacity:0}}
      .fx-smoke{animation:fx-smoke 4s ease-out infinite}
      @keyframes fx-smoke{0%{transform:translateY(0) scale(.6);opacity:.5}100%{transform:translateY(-14px) scale(1.4);opacity:0}}
      @media (prefers-reduced-motion:reduce){.fx-bulb,.fx-burst,.fx-smoke{animation:none}}
    `}</style>
  );
}

/** Pine garland across the top edge, with bulbs hanging from it. */
export function Garland({ className, bulbs = 7 }: { className?: string; bulbs?: number }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-x-0 top-0 z-10 h-12", className)}>
      <div className="absolute inset-x-0 -top-1 h-[30px] drop-shadow-[0_3px_3px_rgba(0,0,0,0.35)]" style={{ backgroundImage: NEEDLES, backgroundRepeat: "repeat-x", backgroundSize: "60px 30px" }} />
      {Array.from({ length: bulbs }, (_, i) => {
        const left = ((i + 0.5) / bulbs) * 100;
        const drop = 10 + ((i * 11) % 14);
        const color = BULBS[i % BULBS.length];
        return (
          <span key={i} className="absolute top-[18px] flex flex-col items-center" style={{ left: `${left}%` }}>
            <span className="w-px bg-yellow-900/70" style={{ height: drop }} />
            <svg width="14" height="20" viewBox="0 0 14 20" className="fx-bulb -mt-px" style={{ color, animationDelay: `${(i % 4) * 0.5}s` }}>
              <rect x="4" y="0" width="6" height="5" rx="1" fill="#b58726" />
              <path d="M7 4 C1 7 1 15 7 19 C13 15 13 7 7 4 Z" fill="currentColor" />
              <ellipse cx="5" cy="10" rx="1.4" ry="2.6" fill="#fff" opacity=".7" />
            </svg>
          </span>
        );
      })}
    </div>
  );
}

/** Red ribbon bow for a corner. */
export function Bow({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 80 70" className={cn("pointer-events-none absolute z-20", className)}>
      <defs>
        <linearGradient id="fx-bow" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ef4444" />
          <stop offset="1" stopColor="#991b1b" />
        </linearGradient>
      </defs>
      <path d="M36 30 L22 66 L30 60 L34 68 L40 34 Z" fill="#b91c1c" />
      <path d="M44 30 L58 66 L50 60 L46 68 L40 34 Z" fill="#b91c1c" />
      <path d="M40 28 C26 8 4 6 6 22 C8 36 28 36 40 30 Z" fill="url(#fx-bow)" />
      <path d="M40 28 C54 8 76 6 74 22 C72 36 52 36 40 30 Z" fill="url(#fx-bow)" />
      <path d="M14 20 C20 16 30 20 36 27" stroke="#fecaca" strokeWidth="2" fill="none" opacity=".6" />
      <ellipse cx="40" cy="29" rx="7" ry="6" fill="#dc2626" />
    </svg>
  );
}

/** A firework burst that blooms and fades on a loop. */
export function Firework({ className, delay = 0, colors = ["#fbbf24", "#f87171", "#fde68a"] }: { className?: string; delay?: number; colors?: string[] }) {
  const rays = 14;
  return (
    <svg aria-hidden viewBox="-50 -50 100 100" className={cn("pointer-events-none absolute", className)}>
      <g className="fx-burst" style={{ animationDelay: `${delay}s` }}>
        {Array.from({ length: rays }, (_, i) => {
          const a = (i / rays) * Math.PI * 2;
          const c = colors[i % colors.length];
          return (
            <g key={i}>
              <line x1={Math.cos(a) * 12} y1={Math.sin(a) * 12} x2={Math.cos(a) * 42} y2={Math.sin(a) * 42} stroke={c} strokeWidth="2" strokeLinecap="round" strokeDasharray="3 5" />
              <circle cx={Math.cos(a) * 46} cy={Math.sin(a) * 46} r="2" fill={c} />
            </g>
          );
        })}
        <circle r="3.5" fill="#fff" />
      </g>
    </svg>
  );
}

function SantaHat({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 80" className={cn("pointer-events-none", className)}>
      <path d="M14 58 C22 26 46 6 76 8 C86 9 92 18 90 30 C88 42 80 50 82 58 Z" fill="#dc2626" />
      <path d="M40 22 C54 12 70 12 78 16" stroke="#f87171" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".55" />
      <circle cx="90" cy="30" r="10" fill="#fff" />
      <rect x="6" y="52" width="84" height="20" rx="10" fill="#fff" />
      <rect x="6" y="64" width="84" height="8" rx="4" fill="#e2e8f0" />
    </svg>
  );
}

/** "Christmas & New Year" in script with a Santa hat, over a gold "Special Offer" ribbon. */
export function FestiveTitle({ className, size = "md" }: { className?: string; size?: "md" | "lg" }) {
  const big = size === "lg";
  return (
    <div className={cn("relative inline-block", className)}>
      <SantaHat className={cn("absolute -rotate-[18deg]", big ? "-left-7 -top-7 w-16 sm:-left-9 sm:-top-9 sm:w-20" : "-left-5 -top-6 w-12 sm:-left-7 sm:-top-7 sm:w-16")} />
      <p className={cn(script.className, "relative leading-[0.95] drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)]", big ? "text-[2.6rem] sm:text-6xl" : "text-[2.1rem] sm:text-5xl")}>
        <span className="text-white">Christmas &amp;</span>
        <br />
        <span className="ml-6 bg-gradient-to-b from-[#fff1b8] via-[#f5c542] to-[#b58726] bg-clip-text text-transparent sm:ml-10">New Year</span>
      </p>
      <span
        className={cn(
          "relative mt-1 inline-block -rotate-3 bg-gradient-to-b from-[#ffe9a3] via-[#e9b949] to-[#b58726] font-display font-bold italic text-navy-950 shadow-[0_4px_10px_rgba(0,0,0,0.35)]",
          big ? "px-8 py-1.5 text-xl sm:text-2xl" : "px-7 py-1 text-base sm:text-xl",
        )}
        style={{ clipPath: "polygon(0 0,100% 0,94% 50%,100% 100%,0 100%,6% 50%)" }}
      >
        Special Offer
      </span>
    </div>
  );
}

/** Soft snow drift along the bottom edge. */
export function SnowGround({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 400 40" preserveAspectRatio="none" className={cn("pointer-events-none absolute inset-x-0 bottom-0 z-10 h-8 w-full sm:h-10", className)}>
      <path d="M0 22 C40 8 80 26 130 16 C180 6 220 24 270 14 C320 4 360 20 400 12 L400 40 L0 40 Z" fill="#e2e8f0" />
      <path d="M0 28 C50 16 90 32 150 22 C210 12 250 30 310 20 C350 14 380 24 400 20 L400 40 L0 40 Z" fill="#fff" />
    </svg>
  );
}

/**
 * A thin winter village - snowy pines and a lit cabin - used as a divider.
 * One 400x70 scene is tiled across the width at a fixed height, so it is never
 * scaled up and cropped on wide screens.
 */
const VILLAGE = (() => {
  const trees = [12, 34, 58, 210, 236, 262, 300, 330, 362, 388];
  let t = "";
  trees.forEach((x, i) => {
    const sc = (0.75 + ((i * 37) % 10) / 22).toFixed(2);
    t += `<g transform='translate(${x} 58) scale(${sc})'><rect x='-1.5' y='-4' width='3' height='6' fill='#5b3a1f'/><path d='M0 -36 L10 -18 L-10 -18 Z M0 -28 L13 -8 L-13 -8 Z M0 -18 L15 0 L-15 0 Z' fill='${i % 2 ? "#1f5135" : "#245c3c"}'/><path d='M0 -36 L4 -29 L-4 -29 Z M-6 -17 L0 -21 L6 -17 Z M-8 -7 L0 -11 L8 -7 Z' fill='#fff' opacity='.9'/></g>`;
  });
  const cabin = `<g transform='translate(110 38)'><rect x='0' y='6' width='44' height='22' fill='#7c4a24'/><path d='M-5 8 L22 -8 L49 8 Z' fill='#5b3a1f'/><path d='M-6 8 L22 -9 L50 8 L46 10 L22 -5 L-2 10 Z' fill='#fff'/><rect x='34' y='-10' width='5' height='10' fill='#5b3a1f'/><circle cx='36.5' cy='-15' r='3' fill='#cbd5e1' opacity='.7'/><circle cx='39' cy='-21' r='2.2' fill='#cbd5e1' opacity='.45'/><rect x='6' y='12' width='8' height='7' fill='#fbbf24'/><rect x='30' y='12' width='8' height='7' fill='#fbbf24'/><rect x='18' y='14' width='8' height='14' fill='#4a2d16'/></g>`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='70' viewBox='0 0 400 70'><path d='M0 48 C60 36 120 50 200 42 C280 34 340 50 400 48 L400 70 L0 70 Z' fill='#dbe7f5'/>${t}${cabin}<path d='M0 62 C80 54 160 64 240 58 C320 52 360 64 400 62 L400 70 L0 70 Z' fill='#fff'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
})();

export function WinterScene({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none h-16 bg-gradient-to-b from-white to-[#eaf2fb] sm:h-20", className)}
      style={{ backgroundImage: `${VILLAGE}, linear-gradient(to bottom, #fff, #eaf2fb)`, backgroundRepeat: "repeat-x, no-repeat", backgroundSize: "auto 100%, 100% 100%", backgroundPosition: "center bottom, 0 0" }}
    />
  );
}
