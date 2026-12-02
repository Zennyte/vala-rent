import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getALang } from "@/lib/alang";
import { a } from "@/lib/adict";
import { saveTexts } from "@/lib/admin-actions";
import { Card, H1, Saved } from "@/components/admin-ui";

export const metadata = { title: "Texts" };
const GROUPS: [string, string][] = [["hero", "Hero"], ["usp", "Pse ne / Why us"], ["fleet", "Flota / Fleet"], ["how", "Si funksionon / How it works"], ["faq", "Pyetje / FAQ"], ["footer", "Footer"]];

export default async function Texts({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin("owner");
  const l = await getALang();
  const rows = await sql<{ key: string; sq: string; en: string; de: string }[]>`select key, sq, en, de from content order by key`;
  return (
    <>
      <H1>{a(l, "texts")}</H1>
      <p className="-mt-3 mb-5 text-[14px] text-muted">{a(l, "texts_hint")}</p>
      <Saved show={!!(await searchParams).saved} l={l} />
      <form action={saveTexts} className="grid gap-6">
        <input type="hidden" name="keys" value={rows.map((r) => r.key).join(",")} />
        {GROUPS.map(([g, title]) => (
          <Card key={g}>
            <h2 className="mb-2 text-[17px] font-[800]">{title}</h2>
            {rows.filter((r) => r.key.split(".")[0] === g).map((r) => (
              <fieldset key={r.key} className="grid gap-2 border-b border-line py-3 last:border-0 lg:grid-cols-3">
                <legend className="num mb-1 text-[12px] font-[700] text-muted">{r.key}</legend>
                {(["sq", "en", "de"] as const).map((lg) => (
                  <label key={lg} className="field"><span className="uppercase">{lg}</span>
                    <textarea name={`${r.key}__${lg}`} defaultValue={r[lg]} rows={r[lg].length > 70 ? 3 : 1} className="input" />
                  </label>
                ))}
              </fieldset>
            ))}
          </Card>
        ))}
        <div className="sticky bottom-4"><button className="btn shadow-lg">{a(l, "save")}</button></div>
      </form>
    </>
  );
}
