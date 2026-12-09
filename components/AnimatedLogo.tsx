import Image from "next/image";
import { LOGO_W, LOGO_H, LOGO_WINDOWS } from "@/lib/logoWindows";

/*
 * Logo de CiudadHub con las ventanas de los edificios encendiéndose y apagándose.
 * Capa SVG sobre logo.webp: cada ventana animada tiene su propio ritmo (duración y
 * retraso pseudoaleatorios con semilla fija, así servidor y cliente coinciden).
 *  - "on":      la ventana se enciende con luz cálida y luego se apaga
 *  - "off":     una ventana gris se apaga un rato (queda del color del fondo)
 *  - "flicker": parpadeo corto, como un tubo fluorescente
 * Respeta prefers-reduced-motion (sin animación).
 */

// PRNG determinista (mulberry32)
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Win = { x: number; y: number; w: number; h: number; kind: "on" | "off" | "flicker"; dur: number; delay: number };

const rand = rng(20261209);
const ANIMATED: Win[] = LOGO_WINDOWS.flatMap(([x, y, w, h]): Win[] => {
  const p = rand();
  const dur = 6 + rand() * 14; // 6–20 s por ciclo
  const delay = -rand() * dur; // negativo: arranca ya "en marcha"
  if (p < 0.22) return [{ x, y, w, h, kind: "on" as const, dur, delay }];
  if (p < 0.32) return [{ x, y, w, h, kind: "off" as const, dur, delay }];
  if (p < 0.35) return [{ x, y, w, h, kind: "flicker" as const, dur: 4 + rand() * 6, delay }];
  return [];
});

const CSS = `
.chl-win{opacity:0;animation-iteration-count:infinite;animation-timing-function:ease-in-out}
.chl-on{animation-name:chl-on}
.chl-off{animation-name:chl-off}
.chl-flicker{animation-name:chl-flicker;animation-timing-function:steps(1,end)}
@keyframes chl-on{0%,100%{opacity:0}8%{opacity:1}45%{opacity:1}53%{opacity:0}}
@keyframes chl-off{0%,100%{opacity:0}6%{opacity:1}35%{opacity:1}41%{opacity:0}}
@keyframes chl-flicker{0%{opacity:0}70%{opacity:1}72%{opacity:0}75%{opacity:1}77%{opacity:0}80%{opacity:1}93%{opacity:1}95%{opacity:0}}
@media (prefers-reduced-motion:reduce){.chl-win{animation:none!important;opacity:0!important}}
`;

const FILL = { on: "#fdba74", flicker: "#fde68a", off: "#09090b" } as const;

export default function AnimatedLogo({
  width,
  height,
  className,
  priority,
}: {
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <span className="relative inline-block">
      <Image src="/logo.webp" alt="Ciudad Hub Podcast" width={width} height={height} className={className} priority={priority} />
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox={`0 0 ${LOGO_W} ${LOGO_H}`}
        preserveAspectRatio="none"
      >
        <style>{CSS}</style>
        <defs>
          <filter id="chl-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {ANIMATED.map((win, i) => (
          <rect
            key={i}
            x={win.x - 0.5}
            y={win.y - 0.5}
            width={win.w + 1}
            height={win.h + 1}
            fill={FILL[win.kind]}
            filter={win.kind === "off" ? undefined : "url(#chl-glow)"}
            className={`chl-win chl-${win.kind}`}
            style={{ animationDuration: `${win.dur.toFixed(2)}s`, animationDelay: `${win.delay.toFixed(2)}s` }}
          />
        ))}
      </svg>
    </span>
  );
}
