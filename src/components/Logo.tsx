// Wordmark: "vala" with a wave drawn under it. Original, made for this demo.
export function Logo({ name = "Vala", light = false }: { name?: string; light?: boolean }) {
  const ink = light ? "#fff" : "#121A2B";
  return (
    <span className="inline-flex items-end gap-2" aria-label={name + " Rent a Car"}>
      <svg viewBox="0 0 40 24" width="34" height="20" aria-hidden="true">
        <path d="M2 16 Q8 6 14 16 T26 16 T38 16" fill="none" stroke="#D9A441" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M2 21 Q8 13 14 21 T26 21 T38 21" fill="none" stroke={light ? "#8FA6E8" : "#2443A6"} strokeWidth="3.2" strokeLinecap="round" />
      </svg>
      <span className="text-[22px] font-[800] leading-none tracking-[-0.04em]" style={{ color: ink }}>
        {name.toLowerCase()}
        <span className="ml-1 text-[11px] font-[600] tracking-[0.02em] opacity-70">rent a car</span>
      </span>
    </span>
  );
}
