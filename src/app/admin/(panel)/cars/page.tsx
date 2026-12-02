import Link from "next/link";
import { getCars } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";
import { getALang } from "@/lib/alang";
import { a } from "@/lib/adict";
import { H1 } from "@/components/admin-ui";
import { CarVisual } from "@/components/CarArt";

export const metadata = { title: "Cars" };
export default async function Cars() {
  await requireAdmin("owner");
  const l = await getALang();
  const cars = await getCars(true);
  return (
    <>
      <H1 right={<Link href="/admin/cars/new" className="btn h-10">+ {a(l, "new_car")}</Link>}>{a(l, "cars")}</H1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cars.map((c) => (
          <Link key={c.id} href={"/admin/cars/" + c.id} className={"rounded-2xl bg-card p-4 ring-1 ring-line hover:ring-cobalt/50 " + (c.active ? "" : "opacity-55")}>
            <div className="aspect-[320/112]"><CarVisual car={c} className="h-full w-full" /></div>
            <p className="mt-2 font-[800]">{c.make} {c.model} <span className="font-[500] text-muted">{c.year}</span></p>
            <p className="num text-[14px] text-muted">{c.daily_price} € / {a(l, "per_day")} · {c.active ? a(l, "active") : a(l, "hidden")}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
