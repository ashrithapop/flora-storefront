import type { FlowerArt, FlowerShape } from '@flora/contracts';
import type { ReactNode } from 'react';

const STEM = '#4b7d57';
const LEAF = '#6b9c6f';

interface Colours {
  petal: string;
  accent: string;
}

/** Repeats a shape evenly around a centre point. */
function ring(count: number, cx: number, cy: number, render: () => ReactNode, offset = 0) {
  return Array.from({ length: count }, (_, index) => (
    <g key={index} transform={`rotate(${offset + (index * 360) / count} ${cx} ${cy})`}>
      {render()}
    </g>
  ));
}

function Stem({ top }: { top: number }) {
  return (
    <>
      <path d={`M100 ${top} Q104 160 98 200`} stroke={STEM} strokeWidth="5" fill="none" />
      <path d="M100 168 Q126 138 148 146 Q136 172 100 168Z" fill={LEAF} />
      <path d="M100 182 Q72 154 52 164 Q66 188 100 182Z" fill={STEM} />
    </>
  );
}

function Rose({ petal, accent }: Colours) {
  return (
    <>
      <Stem top={110} />
      {ring(6, 100, 82, () => (
        <circle cx="100" cy="54" r="25" fill={petal} stroke={accent} strokeOpacity="0.35" />
      ))}
      {ring(
        5,
        100,
        82,
        () => (
          <circle cx="100" cy="65" r="19" fill={petal} stroke={accent} strokeOpacity="0.6" />
        ),
        30,
      )}
      <circle cx="100" cy="82" r="18" fill={accent} fillOpacity="0.75" />
      <path
        d="M100 82 q5 -7 -2 -9 q-11 0 -10 11 q3 13 16 10 q13 -6 8 -19"
        fill="none"
        stroke={petal}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  );
}

function Tulip({ petal, accent }: Colours) {
  return (
    <>
      <path d="M100 110 Q103 160 99 200" stroke={STEM} strokeWidth="6" fill="none" />
      <path d="M99 196 Q60 160 66 108 Q94 140 99 196Z" fill={LEAF} />
      <path d="M99 196 Q142 168 138 122 Q108 148 99 196Z" fill={STEM} />
      <path d="M62 44 Q84 54 100 116 Q58 112 62 44Z" fill={accent} />
      <path d="M138 44 Q116 54 100 116 Q142 112 138 44Z" fill={accent} />
      <path d="M100 30 Q134 72 100 118 Q66 72 100 30Z" fill={petal} />
    </>
  );
}

function Lily({ petal, accent }: Colours) {
  return (
    <>
      <Stem top={100} />
      {ring(6, 100, 84, () => (
        <>
          <path
            d="M100 84 Q76 48 100 14 Q124 48 100 84Z"
            fill={petal}
            stroke={accent}
            strokeOpacity="0.4"
          />
          <path d="M100 76 L100 34" stroke={accent} strokeOpacity="0.45" strokeWidth="2" />
        </>
      ))}
      {ring(
        6,
        100,
        84,
        () => (
          <>
            <path d="M100 84 L100 60" stroke={STEM} strokeWidth="1.5" />
            <ellipse cx="100" cy="58" rx="4" ry="2.5" fill={accent} />
          </>
        ),
        30,
      )}
    </>
  );
}

function Orchid({ petal, accent }: Colours) {
  const bloom = (
    <>
      {ring(3, 0, 0, () => (
        <ellipse cx="0" cy="-22" rx="11" ry="20" fill={petal} stroke={accent} strokeOpacity="0.4" />
      ))}
      <ellipse cx="-21" cy="-5" rx="21" ry="16" fill={petal} stroke={accent} strokeOpacity="0.4" />
      <ellipse cx="21" cy="-5" rx="21" ry="16" fill={petal} stroke={accent} strokeOpacity="0.4" />
      <path d="M0 -4 Q15 8 0 23 Q-15 8 0 -4Z" fill={accent} />
      <circle cy="-3" r="4" fill="#f6d365" />
    </>
  );
  return (
    <>
      <path d="M98 190 Q88 96 152 42" stroke={STEM} strokeWidth="4" fill="none" />
      <path d="M98 186 Q52 146 28 168 Q58 196 98 186Z" fill={LEAF} />
      <path d="M98 186 Q146 148 172 170 Q140 198 98 186Z" fill={STEM} />
      <g transform="translate(142 56) scale(0.7)">{bloom}</g>
      <g transform="translate(78 72)">{bloom}</g>
      <g transform="translate(118 116) scale(0.8)">{bloom}</g>
    </>
  );
}

function Sunflower({ petal, accent }: Colours) {
  return (
    <>
      <Stem top={110} />
      {ring(
        14,
        100,
        82,
        () => (
          <path d="M100 60 Q86 36 100 14 Q114 36 100 60Z" fill={petal} fillOpacity="0.75" />
        ),
        13,
      )}
      {ring(14, 100, 82, () => (
        <path d="M100 62 Q87 40 100 20 Q113 40 100 62Z" fill={petal} />
      ))}
      <circle cx="100" cy="82" r="28" fill={accent} />
      {ring(12, 100, 82, () => (
        <circle cx="100" cy="62" r="2" fill={petal} fillOpacity="0.6" />
      ))}
      {ring(7, 100, 82, () => (
        <circle cx="100" cy="72" r="2" fill={petal} fillOpacity="0.6" />
      ))}
    </>
  );
}

const bouquetBlooms = [
  { x: 64, y: 72, size: 1, swap: false },
  { x: 136, y: 70, size: 1, swap: false },
  { x: 100, y: 46, size: 1, swap: true },
  { x: 100, y: 92, size: 1.1, swap: false },
  { x: 72, y: 106, size: 0.75, swap: true },
  { x: 132, y: 104, size: 0.75, swap: true },
];

function Bouquet({ petal, accent }: Colours) {
  return (
    <>
      {[-46, -24, 24, 46].map((angle) => (
        <path
          key={angle}
          d="M100 120 Q84 60 100 18 Q116 60 100 120Z"
          fill={angle % 4 === 0 ? LEAF : STEM}
          transform={`rotate(${angle} 100 124)`}
        />
      ))}
      <path d="M100 150 L82 196 M100 150 L100 198 M100 150 L118 196" stroke={STEM} strokeWidth="5" />
      {bouquetBlooms.map(({ x, y, size, swap }) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${size})`}>
          {ring(7, 0, 0, () => (
            <ellipse
              cy="-14"
              rx="8"
              ry="13"
              fill={swap ? accent : petal}
              stroke="#24302a"
              strokeOpacity="0.12"
            />
          ))}
          <circle r="7" fill={swap ? petal : accent} stroke="#24302a" strokeOpacity="0.15" />
        </g>
      ))}
      <path d="M52 112 Q100 138 148 112 L116 170 Q100 176 84 170Z" fill="#fffaf3" />
      <path d="M52 112 Q100 138 148 112 L100 172Z" fill="#eadfce" fillOpacity="0.7" />
      <path d="M86 160 Q100 168 114 160" stroke={accent} strokeWidth="6" fill="none" />
    </>
  );
}

const shapes: Record<FlowerShape, (colours: Colours) => ReactNode> = {
  rose: Rose,
  tulip: Tulip,
  lily: Lily,
  orchid: Orchid,
  sunflower: Sunflower,
  bouquet: Bouquet,
};

/** Decorative only. Always show the flower's name as text nearby. */
export function FlowerIllustration({ art, className }: { art: FlowerArt; className?: string }) {
  const Shape = shapes[art.shape];
  return (
    <svg
      viewBox="0 0 200 200"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={{ background: art.background }}
    >
      <circle cx="100" cy="92" r="84" fill="#fff" fillOpacity="0.35" />
      <Shape petal={art.petal} accent={art.accent} />
    </svg>
  );
}
