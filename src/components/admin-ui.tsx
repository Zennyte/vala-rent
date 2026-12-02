import { a, type ALang } from "@/lib/adict";
export const S_TONE: Record<string, string> = {
  pending: "bg-[#FFF1D6] text-[#8A5300]", confirmed: "bg-[#DDF3E6] text-[#1E7A4C]", picked_up: "bg-[#DCE5FF] text-[#2443A6]",
  returned: "bg-[#ECEEF2] text-[#5A6478]", cancelled: "bg-[#FDE2DF] text-[#B42318]", no_show: "bg-[#FDE2DF] text-[#B42318]", blocked: "bg-[#E9E2F7] text-[#5B3BA8]",
};
export function Status({ s, l }: { s: string; l: ALang }) {
  return <span className={"inline-block rounded-full px-2.5 py-0.5 text-[12px] font-[700] " + (S_TONE[s] || "")}>{a(l, ("st_" + s) as "st_pending")}</span>;
}
export function H1({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="text-[26px] font-[800] tracking-[-0.03em]">{children}</h1>{right}</div>;
}
export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={"rounded-2xl bg-card p-5 ring-1 ring-line " + className}>{children}</section>;
}
export function Saved({ show, l }: { show: boolean; l: ALang }) {
  return show ? <p role="status" className="mb-4 rounded-lg bg-[#DDF3E6] px-3 py-2 text-[14px] font-[600] text-[#1E7A4C]">{a(l, "saved")}</p> : null;
}
