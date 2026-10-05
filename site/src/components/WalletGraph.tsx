const MONO = { fontFamily: "var(--font-plex-mono), monospace" };

const SNIPERS = [
  { x: 72, y: 118 },
  { x: 58, y: 204 },
  { x: 348, y: 118 },
  { x: 362, y: 204 },
];

const TOKENS = [
  { x: 122, y: 278, dead: true, label: "$TKN1" },
  { x: 210, y: 292, dead: true, label: "$TKN2" },
  { x: 298, y: 278, dead: false, label: "$TKN3" },
];

export default function WalletGraph() {
  return (
    <svg
      viewBox="0 0 420 330"
      role="img"
      aria-label="Illustration: one funder wallet finances a deployer and four sniper wallets; the deployer launched three tokens, two of which went to zero."
      className="h-auto w-full"
    >
      <line x1="210" y1="40" x2="210" y2="142" stroke="#1e3a6e" strokeWidth="1.5" />

      {SNIPERS.map((s) => (
        <line
          key={`fs-${s.x}`}
          x1="210"
          y1="40"
          x2={s.x}
          y2={s.y}
          stroke="#e3b246"
          strokeOpacity="0.7"
          strokeWidth="1.2"
          strokeDasharray="4 4"
          className="animate-flow"
        />
      ))}

      {TOKENS.map((t) => (
        <line
          key={`dt-${t.x}`}
          x1="210"
          y1="178"
          x2={t.x}
          y2={t.y}
          stroke="#1e3a6e"
          strokeWidth="1.5"
        />
      ))}

      <circle cx="210" cy="36" r="10" fill="#0a142e" stroke="#e3b246" strokeWidth="1.5" />
      <text x="226" y="32" fontSize="10" fill="rgba(239,253,250,0.6)" style={MONO}>
        funder 9pQ…x7
      </text>

      {SNIPERS.map((s, i) => (
        <g key={`s-${i}`}>
          <circle cx={s.x} cy={s.y} r="7" fill="rgba(227,178,70,0.18)" stroke="#e3b246" strokeWidth="1.2" />
          <text
            x={s.x}
            y={s.y + 20}
            textAnchor="middle"
            fontSize="9"
            fill="rgba(239,253,250,0.45)"
            style={MONO}
          >
            sniper
          </text>
        </g>
      ))}

      <circle
        cx="210"
        cy="160"
        r="18"
        fill="none"
        stroke="#0cf7f7"
        strokeWidth="1"
        className="animate-sonar"
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
      />
      <circle cx="210" cy="160" r="18" fill="#04091c" stroke="#0cf7f7" strokeWidth="1.8" />
      <text x="210" y="164" textAnchor="middle" fontSize="9" fill="#0cf7f7" style={MONO}>
        DEV
      </text>
      <text x="236" y="152" fontSize="10" fill="rgba(239,253,250,0.6)" style={MONO}>
        deployer 7xK…Q9
      </text>

      {TOKENS.map((t) => (
        <g key={t.label}>
          <circle
            cx={t.x}
            cy={t.y}
            r="11"
            fill={t.dead ? "#000" : "#04091c"}
            stroke={t.dead ? "#9e7a2e" : "#0cf7f7"}
            strokeWidth="1.5"
          />
          {t.dead && (
            <path
              d={`M${t.x - 4} ${t.y - 4} L${t.x + 4} ${t.y + 4} M${t.x + 4} ${t.y - 4} L${t.x - 4} ${t.y + 4}`}
              stroke="#9e7a2e"
              strokeWidth="1.4"
            />
          )}
          <text
            x={t.x}
            y={t.y + 26}
            textAnchor="middle"
            fontSize="9"
            fill="rgba(239,253,250,0.55)"
            style={MONO}
          >
            {t.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
