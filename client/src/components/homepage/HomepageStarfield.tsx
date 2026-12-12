import type React from "react";

interface ShootingStarConfig {
  id: string;
  top: string;
  left: string;
  angle: string;
  length: string;
  distance: string;
  duration: string;
  delay: string;
  tone: "indigo" | "teal";
  desktopOnly?: boolean;
}

interface AmbientPinprickConfig {
  id: string;
  top: string;
  left: string;
  sizeClass: string;
  toneClass: string;
}

// Deterministic, staggered trajectories so at most 1–2 sparse streaks appear at once
const SHOOTING_STARS: readonly ShootingStarConfig[] = [
  {
    id: "star-nw-indigo",
    top: "10%",
    left: "14%",
    angle: "26deg",
    length: "116px",
    distance: "320px",
    duration: "11s",
    delay: "0.6s",
    tone: "indigo",
  },
  {
    id: "star-ne-teal",
    top: "18%",
    left: "72%",
    angle: "152deg",
    length: "104px",
    distance: "300px",
    duration: "12.5s",
    delay: "3.4s",
    tone: "teal",
  },
  {
    id: "star-mid-indigo",
    top: "34%",
    left: "22%",
    angle: "22deg",
    length: "124px",
    distance: "340px",
    duration: "13.5s",
    delay: "6.5s",
    tone: "indigo",
  },
  {
    id: "star-east-teal",
    top: "46%",
    left: "82%",
    angle: "156deg",
    length: "96px",
    distance: "280px",
    duration: "10.5s",
    delay: "9.2s",
    tone: "teal",
  },
  {
    id: "star-zenith-indigo",
    top: "8%",
    left: "48%",
    angle: "31deg",
    length: "132px",
    distance: "370px",
    duration: "14.5s",
    delay: "4.9s",
    tone: "indigo",
    desktopOnly: true,
  },
  {
    id: "star-lower-teal",
    top: "58%",
    left: "56%",
    angle: "148deg",
    length: "108px",
    distance: "310px",
    duration: "9.5s",
    delay: "1.8s",
    tone: "teal",
    desktopOnly: true,
  },
] as const;

// Restrained static celestial pinpricks (hidden in light paper mode; subtle in dark mode)
const AMBIENT_PINPRICKS: readonly AmbientPinprickConfig[] = [
  { id: "dot-1", top: "14%", left: "11%", sizeClass: "h-1 w-1", toneClass: "bg-brand-indigo-text/35" },
  { id: "dot-2", top: "21%", left: "38%", sizeClass: "h-0.5 w-0.5", toneClass: "bg-foreground/30" },
  { id: "dot-3", top: "12%", left: "66%", sizeClass: "h-1 w-1", toneClass: "bg-brand-teal-text/35" },
  { id: "dot-4", top: "29%", left: "89%", sizeClass: "h-0.5 w-0.5", toneClass: "bg-brand-indigo-text/40" },
  { id: "dot-5", top: "48%", left: "8%", sizeClass: "h-0.5 w-0.5", toneClass: "bg-brand-teal-text/30" },
  { id: "dot-6", top: "63%", left: "44%", sizeClass: "h-1 w-1", toneClass: "bg-brand-indigo-text/30" },
  { id: "dot-7", top: "70%", left: "78%", sizeClass: "h-0.5 w-0.5", toneClass: "bg-foreground/25" },
  { id: "dot-8", top: "39%", left: "58%", sizeClass: "h-0.5 w-0.5", toneClass: "bg-brand-teal-text/35" },
] as const;

export function HomepageStarfield() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none [mask-image:linear-gradient(to_bottom,black_68%,transparent_100%)]"
    >
      {/* Subtle dark-mode ambient celestial pinpricks (static even under reduced motion) */}
      <div className="hidden dark:block">
        {AMBIENT_PINPRICKS.map((dot) => (
          <span
            key={dot.id}
            style={{ top: dot.top, left: dot.left }}
            className={`absolute rounded-full ${dot.sizeClass} ${dot.toneClass}`}
          />
        ))}
      </div>

      {/* Deterministic CSS shooting stars (6 desktop, 4 mobile; hidden automatically under prefers-reduced-motion) */}
      {SHOOTING_STARS.map((star) => {
        const trackStyle = {
          top: star.top,
          left: star.left,
          "--star-angle": star.angle,
          "--star-length": star.length,
          "--star-distance": star.distance,
          "--star-duration": star.duration,
          "--star-delay": star.delay,
        } as React.CSSProperties;

        return (
          <span
            key={star.id}
            style={trackStyle}
            className={`homepage-star-track ${star.desktopOnly ? "hidden md:block" : ""}`}
          >
            <span className="homepage-star-streak" data-tone={star.tone} />
          </span>
        );
      })}
    </div>
  );
}
