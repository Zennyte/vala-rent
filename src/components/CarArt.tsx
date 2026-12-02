// Original side-view illustrations, one per category, so the fleet looks complete before any photos are uploaded.
// The owner can upload a real photo per car in the admin panel; it then replaces the drawing.
const BODIES: Record<string, { body: string; glass: string; wheels: [number, number] }> = {
  economy: { body: "M28 82 L36 62 Q42 50 58 48 L104 44 Q118 30 140 28 L190 28 Q212 28 228 46 L262 50 Q286 54 292 70 L294 84 Q294 90 288 90 L34 90 Q26 90 28 82 Z",
             glass: "M112 46 Q124 34 142 33 L170 33 L172 48 Z M178 33 L190 33 Q206 34 218 48 L180 48 Z", wheels: [82, 236] },
  compact: { body: "M24 82 L32 62 Q38 50 56 48 L100 44 Q116 28 142 26 L196 26 Q222 27 240 46 L270 50 Q292 54 296 70 L298 84 Q298 90 292 90 L30 90 Q22 90 24 82 Z",
             glass: "M108 46 Q122 32 144 31 L176 31 L178 47 Z M184 31 L198 31 Q218 33 232 47 L186 47 Z", wheels: [80, 242] },
  suv:     { body: "M22 84 L26 58 Q30 44 50 42 L92 40 Q106 22 132 20 L222 20 Q244 20 256 40 L282 44 Q298 48 300 66 L300 86 Q300 92 294 92 L28 92 Q20 92 22 84 Z",
             glass: "M100 41 Q112 26 134 25 L170 25 L170 41 Z M176 25 L218 25 Q236 26 246 41 L176 41 Z", wheels: [80, 244] },
  van:     { body: "M20 84 L22 54 Q24 36 46 30 L78 20 Q90 16 108 16 L250 16 Q282 16 292 44 L300 66 L300 86 Q300 92 294 92 L26 92 Q18 92 20 84 Z",
             glass: "M60 36 L84 24 Q92 21 104 21 L130 21 L130 40 L60 40 Z M136 21 L196 21 L196 40 L136 40 Z M202 21 L246 21 Q270 22 278 40 L202 40 Z", wheels: [78, 246] },
  premium: { body: "M18 82 L24 66 Q30 54 52 52 L104 47 Q124 30 152 28 L200 28 Q228 29 248 47 L280 52 Q300 56 304 72 L304 84 Q304 90 298 90 L24 90 Q16 90 18 82 Z",
             glass: "M114 48 Q130 34 154 33 L184 33 L186 48 Z M192 33 L202 33 Q226 35 240 48 L194 48 Z", wheels: [82, 248] },
};
const PAINT = ["#2443A6", "#C9CDD3", "#1C2740", "#8A2E2E", "#E7E9EC", "#3E5C4A", "#5B6577", "#B07D2B"];

export function CarArt({ category, seed = 0, className = "", title }: { category: string; seed?: number; className?: string; title?: string }) {
  const b = BODIES[category] || BODIES.compact;
  const paint = PAINT[seed % PAINT.length];
  const light = paint === "#E7E9EC" || paint === "#C9CDD3";
  return (
    <svg viewBox="0 0 320 112" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <ellipse cx="160" cy="98" rx="146" ry="7" fill="#121A2B" opacity=".12" />
      <path d={b.body} fill={paint} stroke={light ? "#9AA3AF" : "none"} strokeWidth="1" />
      <path d={b.glass} fill="#121A2B" opacity=".78" />
      <path d={b.body} fill="url(#sheen)" opacity=".35" />
      <rect x="30" y="74" width="20" height="5" rx="2" fill="#F2C14E" opacity=".9" />
      <rect x="282" y="72" width="14" height="5" rx="2" fill="#E5484D" opacity=".85" />
      {b.wheels.map((x) => (
        <g key={x}>
          <circle cx={x} cy="90" r="17" fill="#121A2B" />
          <circle cx={x} cy="90" r="9" fill="#C9CDD3" />
          <circle cx={x} cy="90" r="3" fill="#5B6577" />
        </g>
      ))}
      <defs>
        <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".9" />
          <stop offset=".45" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function CarVisual({ car, className = "" }: { car: { image_url: string | null; category: string; id: number; make: string; model: string }; className?: string }) {
  if (car.image_url)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={car.image_url} alt={`${car.make} ${car.model}`} className={"object-contain " + className} loading="lazy" decoding="async" />;
  return <CarArt category={car.category} seed={car.id} className={className} title={`${car.make} ${car.model}`} />;
}
