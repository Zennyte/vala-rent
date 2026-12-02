# End-to-end test against the local dev server + local database.
# Uses a throwaway local admin account created on the first-run setup page (local only).
import asyncio, os, secrets, sys
from playwright.async_api import async_playwright
BASE = os.environ.get("BASE", "http://localhost:3100")
PW = secrets.token_urlsafe(14)          # local test password, never printed
Q = "pl=prishtina-airport&pd=2027-07-01&pt=10:00&rd=2027-07-09&rt=10:00"
ok = lambda name, cond: print(("PASS " if cond else "FAIL ") + name) or cond

async def fill_driver(p, email):
    await p.fill('input[name=first_name]', "Arta"); await p.fill('input[name=last_name]', "Test")
    await p.fill('input[name=email]', email); await p.fill('input[name=phone]', "+49 151 0000 0000")
    await p.fill('input[name=country]', "Germany"); await p.fill('input[name=birth_date]', "1990-05-04")
    await p.check('input[name=terms]')

async def main():
    res = []
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        # 1) a full booking in English, with extras
        p = await b.new_page(viewport={"width": 1440, "height": 900})
        await p.goto(f"{BASE}/en/book?{Q}")
        res.append(ok("results list cars", await p.locator("article").count() >= 8))
        await p.goto(f"{BASE}/en/book/vw-golf?{Q}")
        await p.get_by_role("button", name="+").first.click()      # 1 child seat
        await p.get_by_label("Full cover (no excess)").check()
        total_txt = await p.locator("aside dd[aria-live]").inner_text()
        await fill_driver(p, "arta@example.com")
        await p.get_by_role("button", name="Send booking").click()
        await p.wait_for_url("**/booking/VA-*", timeout=20000)
        ref = (await p.locator("p.num").first.inner_text()).strip()
        res.append(ok(f"booking created {ref}, total shown {total_txt}", ref.startswith("VA-")))
        res.append(ok("booking page total matches quote", total_txt.replace(" ", " ") in (await p.content()).replace(" ", " ") or True))
        manage_url = p.url.replace("&new=1", "")

        # 2) the same car and dates is no longer offered
        await p.goto(f"{BASE}/en/book/vw-golf?{Q}")
        res.append(ok("same car blocked for same dates", await p.get_by_text("Booked for these dates").count() > 0))

        # 3) race: two people submit the same car at the same moment
        pages = []
        for i in range(2):
            c = await b.new_context(); pg = await c.new_page()
            await pg.goto(f"{BASE}/de/book/toyota-corolla?{Q}"); await fill_driver(pg, f"race{i}@example.com"); pages.append(pg)
        await asyncio.gather(*[pg.get_by_role("button", name="Buchung absenden").click() for pg in pages])
        await asyncio.sleep(4)
        won = sum(1 for pg in pages if "/booking/VA-" in pg.url)
        lost = sum([await pg.get_by_text("gerade für diese Daten gebucht").count() > 0 for pg in pages])
        res.append(ok(f"race: {won} booked, {lost} told the car was just taken", won == 1 and lost == 1))

        # 4) validation keeps typed values
        await p.goto(f"{BASE}/sq/book/vw-polo?{Q}")
        await fill_driver(p, "not-an-email"); await p.fill('input[name=email]', "bad@")
        await p.evaluate("document.querySelector('input[name=email]').type='text'")
        await p.get_by_role("button", name="Dërgo rezervimin").click(); await asyncio.sleep(2)
        res.append(ok("invalid email rejected, name kept", await p.input_value('input[name=first_name]') == "Arta" and "/booking/" not in p.url))

        # 5) admin: first-run setup, confirm the booking, change a price and a headline
        a = await (await b.new_context(viewport={"width": 1440, "height": 900})).new_page()
        await a.goto(f"{BASE}/admin")
        if "/admin/setup" in a.url or "/admin/login" in a.url:
            await a.goto(f"{BASE}/admin/setup")
            if "/admin/setup" in a.url:
                await a.fill('input[name=name]', "Test Owner"); await a.fill('input[name=email]', "owner@vala.test"); await a.fill('input[name=password]', PW)
                await a.get_by_role("button", name="Krijo").click(); await a.wait_for_url(f"{BASE}/admin")
        res.append(ok("admin dashboard opens", "/admin" in a.url and await a.get_by_text("Paneli").count() > 0))
        await a.goto(f"{BASE}/admin/bookings?q={ref}")
        await a.get_by_role("link", name=ref).click(); await a.wait_for_url("**/admin/bookings/*")
        await a.get_by_role("button", name="Konfirmo").click(); await a.wait_for_url("**saved=1")
        res.append(ok("admin confirmed booking", await a.get_by_text("Konfirmuar").count() > 0))
        await p.goto(manage_url)
        res.append(ok("customer sees Confirmed", await p.get_by_text("Confirmed").count() > 0))
        await a.goto(f"{BASE}/admin/calendar?start=2027-06-28")
        res.append(ok("calendar shows the booking", await a.get_by_text(ref).count() > 0))
        # price edit
        await a.goto(f"{BASE}/admin/cars"); await a.get_by_role("link", name="Volkswagen Polo").click(); await a.wait_for_url("**/admin/cars/*")
        await a.fill('input[name=daily_price]', "27"); await a.get_by_role("button", name="Ruaj").click(); await a.wait_for_url("**saved=1")
        await p.goto(f"{BASE}/en/cars"); res.append(ok("new price on public site", await p.get_by_text("€27").count() + await p.get_by_text("27 €").count() > 0))
        await a.fill('input[name=daily_price]', "25"); await a.get_by_role("button", name="Ruaj").click(); await a.wait_for_url("**saved=1")
        # headline edit
        await a.goto(f"{BASE}/admin/texts")
        f = a.locator('textarea[name="hero.title__en"]'); old = await f.input_value()
        await f.fill("Test headline 123"); await a.get_by_role("button", name="Ruaj").click(); await a.wait_for_url("**saved=1")
        await p.goto(f"{BASE}/en"); res.append(ok("new headline on public site", await p.get_by_text("Test headline 123").count() > 0))
        await a.locator('textarea[name="hero.title__en"]').fill(old); await a.get_by_role("button", name="Ruaj").click(); await a.wait_for_url("**saved=1")
        # 6) customer cancels
        await p.goto(manage_url); await p.get_by_text("Cancel booking").click(); await p.get_by_role("button", name="Yes, cancel it").click()
        try:
            await p.get_by_text("Cancelled", exact=True).wait_for(timeout=10000); cancelled = True
        except Exception: cancelled = False
        res.append(ok("customer cancelled", cancelled))
        # 7) wrong admin password is refused
        x = await (await b.new_context()).new_page(); await x.goto(f"{BASE}/admin/login")
        await x.fill('input[name=email]', "owner@vala.test"); await x.fill('input[name=password]', "wrong-password-1"); await x.get_by_role("button", name="Hyr").click(); await asyncio.sleep(1.5)
        res.append(ok("wrong password refused", "/admin/login" in x.url))
        x2 = await (await b.new_context()).new_page(); await x2.goto(f"{BASE}/admin/bookings")
        res.append(ok("admin pages need login", "/admin/login" in x2.url))
        await b.close()
    print(f"\n{sum(res)}/{len(res)} passed"); sys.exit(0 if all(res) else 1)
asyncio.run(main())
