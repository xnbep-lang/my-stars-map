import { useMemo } from 'react';

interface Star {
  x: number;
  y: number;
  r: number;
  delay: number;
  duration: number;
}

function generateStars(count: number): Star[] {
  return Array.from({ length: count }, () => ({
    x: Math.random() * 100,
    y: Math.random() * 100,
    // Weighted toward small radii (dim, distant stars) with occasional
    // brighter ones — closer to a real magnitude distribution than uniform.
    r: Math.random() ** 2 * 1.4 + 0.3,
    delay: Math.random() * 4,
    duration: 3 + Math.random() * 4,
  }));
}

// Two faint line groups, in percent coordinates so they scale with the
// viewBox. Not real constellations — just enough structure for the field to
// read as "chart" rather than random noise.
const CONSTELLATION_PATHS = ['M 10,20 L 18,28 L 15,40 L 25,45', 'M 70,60 L 78,55 L 85,65 L 80,78 L 88,82'];

/**
 * The app's signature visual (see root README > Design): a generated star
 * field, sized/faded like real stellar magnitude, with a couple of very
 * slow-fading constellation lines. Sits behind every screen at low opacity
 * so it never fights the content on top of it. Pure SVG + CSS animation —
 * no render loop, so it costs nothing on a phone.
 */
export function StarfieldBackground() {
  const stars = useMemo(() => generateStars(90), []);

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
      aria-hidden
    >
      <rect width="100" height="100" fill="var(--space-void)" />

      {CONSTELLATION_PATHS.map((d, i) => (
        <path
          key={d}
          d={d}
          stroke="var(--nebula-cool)"
          strokeWidth={0.08}
          fill="none"
          className="animate-constellation-fade"
          style={{ animationDelay: `${i * 4}s` }}
        />
      ))}

      {stars.map((star, i) => (
        <circle
          key={i}
          cx={star.x}
          cy={star.y}
          r={star.r}
          fill="var(--star-white)"
          className="animate-twinkle"
          style={{ animationDelay: `${star.delay}s`, animationDuration: `${star.duration}s` }}
        />
      ))}
    </svg>
  );
}
