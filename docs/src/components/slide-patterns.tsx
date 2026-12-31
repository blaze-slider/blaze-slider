const colors = [
  ['#f6b749', '#752316'],
  ['#2848ab', '#e9eda6'],
  ['#fab8ae', '#a82518'],
  ['#2c5947', '#d4efb0'],
  ['#beb2f9', '#312367'],
  ['#ff6539', '#491810'],
];

export const patterns = colors.map(([background, color], i) => (
  <div
    key={background}
    style={{ background, color }}
    role="img"
    aria-label={`Pattern ${i + 1} of 6`}
  >
    <svg
      aria-hidden="true"
      viewBox="-60 -60 120 120"
      className="w-4/5 max-w-32 fill-current"
    >
      {Array.from({ length: 12 }, (_, j) => (
        <g key={j} transform={`rotate(${j * 30})`}>
          {i % 3 === 0 ? (
            <rect x="-6" y="-54" width="12" height="36" rx="6" />
          ) : i % 3 === 1 ? (
            <path d="M0 0 Q-42 -42 0 -54 Q-13 -32 0 0" />
          ) : (
            <ellipse cy="-26" rx="10" ry="26" />
          )}
        </g>
      ))}
      {i % 3 === 2 && <circle r="12" fill={background} />}
    </svg>
  </div>
));
