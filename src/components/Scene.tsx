/**
 * Getekende sfeerplaat per vakantietype (eigen illustraties, geen externe foto's nodig: snel en altijd beschikbaar).
 * Vult altijd het hele vlak (zoals een omslagfoto).
 */

type P = { id: string };

const Sky = ({ id, top, bottom }: P & { top: string; bottom: string }) => (
  <>
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={top} />
        <stop offset="1" stopColor={bottom} />
      </linearGradient>
      <radialGradient id={`${id}-glow`}>
        <stop offset="0" stopColor="#fff6d8" stopOpacity="0.9" />
        <stop offset="1" stopColor="#fff6d8" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="800" height="500" fill={`url(#${id}-sky)`} />
  </>
);

const Sun = ({ id, x, y, r = 46, color = "#ffd27a" }: P & { x: number; y: number; r?: number; color?: string }) => (
  <>
    <circle cx={x} cy={y} r={r * 3} fill={`url(#${id}-glow)`} />
    <circle cx={x} cy={y} r={r} fill={color} />
  </>
);

const Pine = ({ x, y, s = 1, c = "#2f5d4a" }: { x: number; y: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-3" y="-8" width="6" height="14" fill="#5b4334" />
    <path d="M0-70L22-30H12L28 0H-28L-12-30H-22Z" fill={c} />
  </g>
);

const Cloud = ({ x, y, s = 1, o = 0.9 }: { x: number; y: number; s?: number; o?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity={o}>
    <ellipse cx="0" cy="0" rx="46" ry="18" />
    <ellipse cx="-26" cy="4" rx="28" ry="14" />
    <ellipse cx="28" cy="2" rx="32" ry="15" />
    <ellipse cx="4" cy="-12" rx="26" ry="16" />
  </g>
);

const Waves = ({ y, c, o = 0.5 }: { y: number; c: string; o?: number }) => (
  <path d={`M0 ${y}q50-10 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0`} fill="none" stroke={c} strokeWidth="3" opacity={o} />
);

function Kamperen({ id }: P) {
  return (
    <>
      <Sky id={id} top="#f4b77a" bottom="#fbe6c8" />
      <Sun id={id} x={560} y={210} r={50} color="#ffcf6e" />
      <path d="M0 300L120 210 230 280 360 180 500 290 620 220 800 300V500H0Z" fill="#9a8fb3" opacity="0.55" />
      <path d="M0 330L150 260 300 320 450 250 600 330 800 270V500H0Z" fill="#6f7f9b" opacity="0.6" />
      <rect y="340" width="800" height="160" fill="#4f8fa6" />
      <Waves y={370} c="#cfe9f0" />
      <Waves y={400} c="#cfe9f0" o={0.3} />
      <path d="M0 420Q200 395 400 420T800 410V500H0Z" fill="#3f6b4f" />
      {[40, 90, 700, 750, 660].map((x, i) => (
        <Pine key={x} x={x} y={400 + (i % 2) * 14} s={1.1 + (i % 3) * 0.25} c={i % 2 ? "#2e5845" : "#264c3b"} />
      ))}
      <g transform="translate(330 440)">
        <path d="M0 0L90-95 180 0Z" fill="#e2733d" />
        <path d="M90-95L120 0H60Z" fill="#b9551f" />
        <path d="M90-60L108 0H72Z" fill="#3a2b22" />
      </g>
      <g transform="translate(560 445)">
        <ellipse cx="0" cy="0" rx="34" ry="8" fill="#5b4334" />
        <path d="M-12 0Q-6-30 0-40Q8-26 12 0Z" fill="#ffb347" />
        <path d="M-5 0Q0-18 3-24Q7-14 6 0Z" fill="#ffe08a" />
      </g>
    </>
  );
}

function Strand({ id }: P) {
  return (
    <>
      <Sky id={id} top="#7cc7e0" bottom="#e8f6f6" />
      <Sun id={id} x={640} y={120} r={42} color="#fff0b3" />
      <Cloud x={180} y={110} s={1.1} />
      <Cloud x={430} y={70} s={0.8} o={0.8} />
      <rect y="270" width="800" height="120" fill="#2a8db0" />
      <rect y="270" width="800" height="30" fill="#5fb5cf" />
      <Waves y={320} c="#e6f7fb" o={0.6} />
      <Waves y={350} c="#e6f7fb" o={0.35} />
      <path d="M0 380Q200 350 420 372T800 360V500H0Z" fill="#f3dcb0" />
      <path d="M0 384Q200 356 420 378T800 366" fill="none" stroke="#fff" strokeWidth="6" opacity="0.7" />
      <g transform="translate(150 470)">
        <path d="M0 0L8-170" stroke="#7a5a3c" strokeWidth="10" strokeLinecap="round" />
        <path d="M8-170Q-60-190-110-140Q-50-160 8-165M8-170Q70-200 120-150Q60-165 8-165M8-170Q-20-230-80-235Q-20-210 8-168M8-170Q50-235 110-225Q50-205 8-168" fill="#3f8a55" stroke="#3f8a55" strokeWidth="8" strokeLinejoin="round" />
      </g>
      <g transform="translate(560 450)">
        <path d="M0 0L-6-120" stroke="#5b4334" strokeWidth="5" />
        <path d="M-96-112Q-6-190 84-128Z" fill="#e2733d" />
        <path d="M-96-112Q-36-150 -6-120Q24-150 84-128" fill="none" stroke="#fff" strokeWidth="4" opacity="0.6" />
        <rect x="-70" y="-6" width="110" height="18" rx="9" fill="#f6a5a0" />
      </g>
    </>
  );
}

function Wintersport({ id }: P) {
  return (
    <>
      <Sky id={id} top="#8ec3e6" bottom="#eaf4fb" />
      <Sun id={id} x={150} y={110} r={36} color="#fff7d6" />
      <path d="M-20 330L170 120 300 240 430 90 610 260 720 170 840 330Z" fill="#b8cde0" />
      <path d="M170 120L212 166 190 160 172 178 152 160 132 168ZM430 90L480 146 452 136 432 158 410 138 384 150ZM720 170L752 206 734 200 720 214 704 202Z" fill="#fff" />
      <path d="M-20 400L150 250 320 380 520 220 700 340 840 280V500H-20Z" fill="#f4f8fc" />
      <path d="M520 220L560 260 540 254 522 272 500 256Z" fill="#dde8f2" />
      <path d="M0 140L800 60" stroke="#46566a" strokeWidth="2" />
      <g transform="translate(420 98)">
        <path d="M0 0V30" stroke="#46566a" strokeWidth="2" />
        <rect x="-18" y="30" width="36" height="26" rx="6" fill="#c4566b" />
      </g>
      {[80, 130, 640, 700, 750].map((x, i) => (
        <g key={x}>
          <Pine x={x} y={440 + (i % 2) * 18} s={1 + (i % 3) * 0.3} c="#2e5845" />
          <path d={`M${x - 16} ${410 + (i % 2) * 18}l16-26 16 26Z`} fill="#fff" opacity="0.85" />
        </g>
      ))}
      <path d="M260 500Q320 420 400 400T560 330" fill="none" stroke="#d3e1ee" strokeWidth="8" strokeLinecap="round" />
    </>
  );
}

function Roadtrip({ id }: P) {
  return (
    <>
      <Sky id={id} top="#f29b62" bottom="#f9dcae" />
      <Sun id={id} x={400} y={260} r={70} color="#ffd98a" />
      <path d="M0 290H90V230H190V290H260V300H0ZM560 300V220H640V250H720V200H800V300Z" fill="#b5634a" opacity="0.8" />
      <rect y="300" width="800" height="200" fill="#e7b37f" />
      <path d="M0 340Q200 320 400 330T800 320V500H0Z" fill="#d79c69" />
      <path d="M380 300H420L620 500H180Z" fill="#4b4a52" />
      <path d="M398 310h4l2 20h-8ZM396 350h8l3 30h-14ZM392 410h16l5 45h-26Z" fill="#f6e3b0" />
      <g transform="translate(470 440)">
        <rect x="-60" y="-34" width="120" height="34" rx="12" fill="#1d6a85" />
        <path d="M-40-34Q-30-62 0-62H22Q40-62 46-34Z" fill="#1d6a85" />
        <path d="M-30-36Q-22-54 0-54H18Q32-54 36-36Z" fill="#cfe9f0" />
        <circle cx="-34" cy="0" r="13" fill="#2b2b30" />
        <circle cx="34" cy="0" r="13" fill="#2b2b30" />
      </g>
      <g fill="#5e8a4a">
        <path d="M110 420v-60a10 10 0 0 1 20 0v60ZM100 390v-20a8 8 0 0 1 16 0v20ZM124 380v-16a8 8 0 0 1 16 0v16Z" />
        <path d="M700 440v-70a10 10 0 0 1 20 0v70ZM712 400v-18a8 8 0 0 1 16 0v18Z" />
      </g>
    </>
  );
}

function Stedentrip({ id }: P) {
  const buildings = [
    [0, 260, 90], [80, 220, 70], [140, 290, 60], [190, 180, 80], [260, 240, 70], [320, 150, 50], [360, 210, 90],
    [440, 260, 60], [490, 190, 80], [560, 230, 70], [620, 170, 60], [670, 250, 80], [740, 210, 70],
  ];
  return (
    <>
      <Sky id={id} top="#2d4f73" bottom="#f0b48a" />
      <Sun id={id} x={600} y={300} r={60} color="#ffc98a" />
      <path d="M335 150V110M335 110L345 150" stroke="#1f3550" strokeWidth="6" />
      {buildings.map(([x, y, w], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={500 - y} fill={i % 2 ? "#1f3550" : "#284466"} />
          {Array.from({ length: Math.floor((440 - y) / 34) }, (_, r) =>
            Array.from({ length: Math.floor(w / 24) }, (_, c) =>
              (r + c + i) % 3 === 0 ? <rect key={`${r}-${c}`} x={x + 8 + c * 24} y={y + 14 + r * 34} width="10" height="14" fill="#ffd98a" opacity="0.9" /> : null,
            ),
          )}
        </g>
      ))}
      <rect y="440" width="800" height="60" fill="#18293f" />
      <Waves y={465} c="#ffd98a" o={0.35} />
    </>
  );
}

function Vliegvakantie({ id }: P) {
  return (
    <>
      <Sky id={id} top="#6fb6df" bottom="#fbeedd" />
      <Sun id={id} x={660} y={330} r={52} color="#ffe2a0" />
      <Cloud x={120} y={360} s={1.6} />
      <Cloud x={380} y={410} s={2} />
      <Cloud x={680} y={420} s={1.7} />
      <Cloud x={220} y={120} s={0.9} o={0.7} />
      <rect y="440" width="800" height="60" fill="#3c97bb" />
      <g transform="translate(400 190) rotate(-12)">
        <path d="M-170 0Q-170-18-140-18H130Q175-18 190 0Q175 18 130 18H-140Q-170 18-170 0Z" fill="#fff" />
        <path d="M-30-14L40-110H70L40-14ZM-30 14L40 110H70L40 14Z" fill="#e8eef3" />
        <path d="M-150-16L-170-70H-140L-110-16Z" fill="#e2733d" />
        {Array.from({ length: 9 }, (_, i) => (
          <circle key={i} cx={-100 + i * 24} cy="-4" r="4" fill="#1d6a85" />
        ))}
        <path d="M150-12Q178-10 184 0H150Z" fill="#1d6a85" />
      </g>
    </>
  );
}

function Camper({ id }: P) {
  return (
    <>
      <Sky id={id} top="#9ed0e6" bottom="#f6efd9" />
      <Sun id={id} x={170} y={130} r={44} />
      <Cloud x={560} y={110} s={1.1} />
      <path d="M0 300Q160 220 330 280T640 250 800 270V500H0Z" fill="#9cc48a" />
      <path d="M0 360Q200 300 420 350T800 320V500H0Z" fill="#7aae6a" />
      <path d="M0 470Q300 420 800 440V500H0Z" fill="#c9b38a" />
      <g transform="translate(400 450)">
        <rect x="-150" y="-110" width="250" height="100" rx="18" fill="#fbf7f0" />
        <path d="M100-90H140Q160-90 165-60L170-10H100Z" fill="#fbf7f0" />
        <path d="M108-80H136Q150-80 154-56H108Z" fill="#bfe0ec" />
        <rect x="-150" y="-50" width="320" height="14" fill="#1d6a85" />
        <rect x="-120" y="-92" width="60" height="34" rx="6" fill="#bfe0ec" />
        <rect x="-40" y="-92" width="60" height="34" rx="6" fill="#bfe0ec" />
        <rect x="-150" y="-128" width="200" height="22" rx="8" fill="#e2733d" />
        <circle cx="-90" cy="-8" r="22" fill="#2b2b30" />
        <circle cx="-90" cy="-8" r="9" fill="#c9c9cf" />
        <circle cx="120" cy="-8" r="22" fill="#2b2b30" />
        <circle cx="120" cy="-8" r="9" fill="#c9c9cf" />
      </g>
      <Pine x={700} y={400} s={1.3} />
      <Pine x={750} y={420} s={1} />
    </>
  );
}

function Gezin({ id }: P) {
  return (
    <>
      <Sky id={id} top="#a7d8ec" bottom="#fdf3df" />
      <Sun id={id} x={640} y={120} r={46} />
      <Cloud x={200} y={100} />
      <path d="M0 330Q200 270 420 310T800 290V500H0Z" fill="#a9d18e" />
      <path d="M0 400Q260 350 520 390T800 370V500H0Z" fill="#8cc275" />
      <g transform="translate(180 340)">
        <rect x="0" y="-60" width="130" height="80" fill="#fbf7f0" />
        <path d="M-12-58L65-120 142-58Z" fill="#c4566b" />
        <rect x="52" y="-26" width="28" height="46" fill="#8a5a3c" />
        <rect x="14" y="-44" width="26" height="22" fill="#bfe0ec" />
        <rect x="92" y="-44" width="26" height="22" fill="#bfe0ec" />
      </g>
      <g transform="translate(560 230)">
        <path d="M0-50L30 0 0 50-30 0Z" fill="#f0a24a" />
        <path d="M0-50V50M-30 0H30" stroke="#b9561f" strokeWidth="2" />
        <path d="M0 50Q-20 110 10 160T-30 260" fill="none" stroke="#5b4334" strokeWidth="2" />
      </g>
      {[[480, 430], [520, 440], [560, 432]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle cx="0" cy={-46 + i * 8} r={9 - i} fill="#f3c9a6" />
          <path d={`M-10 ${-34 + i * 8}h20l4 ${38 - i * 8}h-28Z`} fill={["#1d6a85", "#e2733d", "#6f9a5b"][i]} />
        </g>
      ))}
    </>
  );
}

function Weekend({ id }: P) {
  return (
    <>
      <Sky id={id} top="#f3c391" bottom="#fbeedb" />
      <Sun id={id} x={600} y={170} r={40} color="#ffd98a" />
      <path d="M0 320Q200 260 400 300T800 280V500H0Z" fill="#c98a4e" opacity="0.7" />
      <path d="M0 380Q260 330 520 370T800 350V500H0Z" fill="#9a6b3c" />
      {[60, 120, 660, 720, 770].map((x, i) => (
        <g key={x} transform={`translate(${x} ${380 + (i % 2) * 20})`}>
          <rect x="-4" y="-10" width="8" height="40" fill="#5b4334" />
          <circle cx="0" cy="-30" r={30 + (i % 3) * 6} fill={["#d9822b", "#b9561f", "#e6a23c"][i % 3]} />
        </g>
      ))}
      <g transform="translate(330 420)">
        <rect x="0" y="-70" width="150" height="80" fill="#7a4e30" />
        <path d="M0-50H150M0-30H150M0-10H150" stroke="#5b3a24" strokeWidth="3" />
        <path d="M-16-66L75-130 166-66Z" fill="#3a2b22" />
        <rect x="60" y="-40" width="30" height="50" fill="#3a2b22" />
        <rect x="16" y="-52" width="30" height="24" fill="#ffd98a" />
        <rect x="104" y="-52" width="30" height="24" fill="#ffd98a" />
        <rect x="110" y="-128" width="16" height="36" fill="#5b3a24" />
        <path d="M118-134q-10-20 4-34q-6 14 8 24" fill="none" stroke="#fff" strokeWidth="4" opacity="0.6" />
      </g>
    </>
  );
}

function Festival({ id }: P) {
  return (
    <>
      <Sky id={id} top="#2a1f4f" bottom="#c4566b" />
      {Array.from({ length: 26 }, (_, i) => (
        <circle key={i} cx={(i * 137) % 800} cy={(i * 53) % 220} r={i % 3 ? 1.6 : 2.6} fill="#fff" opacity="0.8" />
      ))}
      <path d="M220 360L120 40M400 360V20M580 360L680 40" stroke="#ffd98a" strokeWidth="40" opacity="0.12" />
      <path d="M240 360L170 60M560 360L630 60" stroke="#7cc7e0" strokeWidth="30" opacity="0.12" />
      <g transform="translate(400 360)">
        <rect x="-200" y="-30" width="400" height="40" fill="#1a1433" />
        <path d="M-220-30L-200-170H200L220-30Z" fill="#241b45" />
        <path d="M-200-170Q0-220 200-170" fill="none" stroke="#ffd98a" strokeWidth="6" />
        {[-150, -75, 0, 75, 150].map((x) => (
          <circle key={x} cx={x} cy="-160" r="8" fill="#ffd98a" />
        ))}
      </g>
      <path d="M0 120Q200 190 400 130T800 120" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.6" />
      {Array.from({ length: 14 }, (_, i) => {
        const x = 30 + i * 56;
        const y = 120 + Math.sin(i / 2) * 28 + 22;
        return <path key={i} d={`M${x - 12} ${y - 14}h24l-12 26Z`} fill={["#f0a24a", "#7cc7e0", "#c4566b", "#9cc48a"][i % 4]} />;
      })}
      <path d="M0 420Q200 400 400 415T800 405V500H0Z" fill="#160f2b" />
      {Array.from({ length: 22 }, (_, i) => (
        <g key={i} transform={`translate(${20 + i * 36} ${430 + (i % 3) * 8})`} fill="#0f0a1f">
          <circle cx="0" cy="-12" r="9" />
          <path d="M-10-4h20v30h-20Z" />
          {i % 4 === 0 && <path d="M8-4l12-26" stroke="#0f0a1f" strokeWidth="5" strokeLinecap="round" />}
        </g>
      ))}
    </>
  );
}

const SCENES: Record<string, (p: P) => React.ReactNode> = {
  kamperen: Kamperen,
  strandvakantie: Strand,
  wintersport: Wintersport,
  roadtrip: Roadtrip,
  stedentrip: Stedentrip,
  vliegvakantie: Vliegvakantie,
  camper: Camper,
  gezinsvakantie: Gezin,
  "weekendje-weg": Weekend,
  festival: Festival,
};

export function Scene({ type, className = "", label }: { type: string; className?: string; label?: string }) {
  const Draw = SCENES[type] ?? Strand;
  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <Draw id={`sc-${type}`} />
    </svg>
  );
}
