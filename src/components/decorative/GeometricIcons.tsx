import { cn } from "@/lib/utils";

interface IconProps {
  className?: string;
  size?: number;
}

// Concentric spiral rings
export const SpiralIcon = ({ className, size = 48 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    className={cn("text-foreground/20", className)}
  >
    {[4, 8, 12, 16, 20].map((r, i) => (
      <ellipse
        key={i}
        cx="24"
        cy="24"
        rx={r}
        ry={r * 0.4}
        stroke="currentColor"
        strokeWidth="1.5"
        transform={`rotate(${i * 15} 24 24)`}
        fill="none"
      />
    ))}
  </svg>
);

// Dot grid pattern
export const DotGridIcon = ({ className, size = 48 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    className={cn("text-foreground/20", className)}
  >
    {[12, 18, 24, 30, 36].map((x) =>
      [12, 18, 24, 30, 36].map((y) => (
        <circle
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          r="2"
          fill="currentColor"
        />
      ))
    )}
  </svg>
);

// Wave pattern
export const WaveIcon = ({ className, size = 48 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    className={cn("text-foreground/20", className)}
  >
    {[0, 12, 24].map((offset) => (
      <g key={offset} transform={`translate(${offset}, 0)`}>
        <path
          d="M8 12 C12 8, 12 16, 8 20 C4 24, 4 32, 8 36"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
        />
        <path
          d="M14 12 C18 8, 18 16, 14 20 C10 24, 10 32, 14 36"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
        />
      </g>
    ))}
  </svg>
);

// Radiating lines in square
export const RadiateIcon = ({ className, size = 48 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    className={cn("text-foreground/20", className)}
  >
    <rect x="4" y="4" width="40" height="40" stroke="currentColor" strokeWidth="1.5" fill="none" />
    {Array.from({ length: 12 }).map((_, i) => (
      <line
        key={i}
        x1="4"
        y1={4 + i * 3.3}
        x2={4 + i * 3.3}
        y2="44"
        stroke="currentColor"
        strokeWidth="1"
      />
    ))}
  </svg>
);

// Grid with circles
export const CircleGridIcon = ({ className, size = 48 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    className={cn("text-foreground/20", className)}
  >
    {/* Grid lines */}
    {[12, 24, 36].map((pos) => (
      <g key={pos}>
        <line x1={pos} y1="8" x2={pos} y2="40" stroke="currentColor" strokeWidth="1.5" />
        <line x1="8" y1={pos} x2="40" y2={pos} stroke="currentColor" strokeWidth="1.5" />
      </g>
    ))}
    {/* Circles at intersections */}
    {[12, 24, 36].map((x) =>
      [12, 24, 36].map((y) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="currentColor" />
      ))
    )}
  </svg>
);

// Hexagon with inner shape
export const HexagonIcon = ({ className, size = 48 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    className={cn("text-foreground/20", className)}
  >
    <polygon
      points="24,4 44,14 44,34 24,44 4,34 4,14"
      stroke="currentColor"
      strokeWidth="1.5"
      fill="none"
    />
    <circle cx="24" cy="24" r="8" stroke="currentColor" strokeWidth="1.5" fill="none" />
    <line x1="24" y1="16" x2="24" y2="4" stroke="currentColor" strokeWidth="1.5" />
    <line x1="30" y1="28" x2="44" y2="34" stroke="currentColor" strokeWidth="1.5" />
    <line x1="18" y1="28" x2="4" y2="34" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

// Infinity/flow symbol
export const FlowIcon = ({ className, size = 48 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    className={cn("text-foreground/20", className)}
  >
    <circle cx="24" cy="24" r="18" stroke="currentColor" strokeWidth="1.5" fill="none" />
    <path
      d="M16 24 C16 16, 24 16, 24 24 C24 32, 32 32, 32 24 C32 16, 24 16, 24 24 C24 32, 16 32, 16 24"
      fill="currentColor"
    />
  </svg>
);

// Concentric arcs pattern
export const ArcPatternIcon = ({ className, size = 48 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    className={cn("text-foreground/20", className)}
  >
    <g transform="translate(24, 40)">
      {[8, 14, 20, 26].map((r) => (
        <path
          key={r}
          d={`M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0`}
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
        />
      ))}
    </g>
    <circle cx="24" cy="40" r="3" fill="currentColor" />
  </svg>
);

// Dotted hexagon burst
export const HexBurstIcon = ({ className, size = 48 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    className={cn("text-foreground/20", className)}
  >
    {Array.from({ length: 6 }).map((_, i) => {
      const angle = (i * 60 * Math.PI) / 180;
      return (
        <g key={i} transform={`rotate(${i * 60} 24 24)`}>
          {[8, 12, 16, 20].map((dist) => (
            <circle
              key={dist}
              cx={24}
              cy={24 - dist}
              r="1.5"
              fill="currentColor"
            />
          ))}
        </g>
      );
    })}
    <circle cx="24" cy="24" r="2" fill="currentColor" />
  </svg>
);

// Diagonal stripes pattern
export const DiagonalStripesIcon = ({ className, size = 48 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    className={cn("text-foreground/20", className)}
  >
    <rect x="4" y="4" width="40" height="40" stroke="currentColor" strokeWidth="1.5" fill="none" />
    {Array.from({ length: 8 }).map((_, i) => (
      <line
        key={i}
        x1={4 + i * 6}
        y1="4"
        x2="4"
        y2={4 + i * 6}
        stroke="currentColor"
        strokeWidth="1.5"
      />
    ))}
    {Array.from({ length: 7 }).map((_, i) => (
      <line
        key={`b-${i}`}
        x1={44}
        y1={10 + i * 6}
        x2={10 + i * 6}
        y2="44"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    ))}
  </svg>
);
