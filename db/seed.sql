-- Demo data for Vala Rent a Car (a fictional company). Safe to run more than once.

insert into settings (key, value) values
  ('company',   '{"name":"Vala Rent a Car","city":"Prishtinë","email":"nisjastudio@gmail.com","phone":"","hours":"08:00–20:00"}'),
  ('booking',   '{"bufferHours":2,"minDays":1,"maxDays":60,"leadHours":3,"currency":"EUR","pickupFrom":"08:00","pickupTo":"20:00"}')
on conflict (key) do nothing;

insert into locations (slug, name_sq, name_en, name_de, address, fee, sort) values
  ('prishtina-center', 'Prishtinë, qendër',       'Prishtina, city centre',  'Prishtina, Zentrum',      'Prishtinë', 0, 1),
  ('prishtina-airport','Aeroporti i Prishtinës',  'Prishtina Airport (PRN)', 'Flughafen Prishtina (PRN)','Aeroporti Adem Jashari', 15, 2),
  ('gjakova',          'Gjakovë',                 'Gjakova',                 'Gjakova',                 'Gjakovë', 20, 3),
  ('prizren',          'Prizren',                 'Prizren',                 'Prizren',                 'Prizren', 20, 4)
on conflict (slug) do nothing;

insert into cars (slug, make, model, year, category, seats, doors, bags, transmission, fuel, daily_price, deposit, min_age, sort, desc_sq, desc_en, desc_de) values
  ('vw-polo',        'Volkswagen','Polo',      2023,'economy',5,5,1,'manual',   'petrol', 25, 150, 21, 1,
   'E vogël, e lehtë për qytet dhe për parkim.', 'Small and easy in the city and to park.', 'Klein, wendig in der Stadt und leicht zu parken.'),
  ('skoda-fabia',    'Škoda',     'Fabia',     2024,'economy',5,5,2,'automatic','petrol', 29, 150, 21, 2,
   'Automatike, ekonomike, ideale për rrugë të shkurtra.', 'Automatic and economical, ideal for short trips.', 'Automatik und sparsam, ideal für kurze Strecken.'),
  ('vw-golf',        'Volkswagen','Golf',      2023,'compact',5,5,2,'manual',   'diesel', 35, 200, 21, 3,
   'Rehati për rrugë të gjata, konsum i ulët nafte.', 'Comfortable on long drives, low diesel use.', 'Bequem auf langen Strecken, geringer Dieselverbrauch.'),
  ('toyota-corolla', 'Toyota',    'Corolla',   2024,'compact',5,4,3,'automatic','hybrid', 42, 200, 21, 4,
   'Hibride, e qetë dhe automatike — perfekte për diasporën.', 'Quiet automatic hybrid — perfect for visiting family.', 'Leiser Automatik-Hybrid — perfekt für den Familienbesuch.'),
  ('dacia-duster',   'Dacia',     'Duster',    2024,'suv',    5,5,3,'manual',   'diesel', 39, 250, 21, 5,
   'Lartësi e mirë nga toka për fshat dhe mal.', 'Good ground clearance for villages and mountains.', 'Gute Bodenfreiheit für Dörfer und Berge.'),
  ('hyundai-tucson', 'Hyundai',   'Tucson',    2024,'suv',    5,5,4,'automatic','hybrid', 55, 300, 23, 6,
   'SUV i gjerë, automatik, me shumë vend për bagazh.', 'Roomy automatic SUV with plenty of luggage space.', 'Geräumiger Automatik-SUV mit viel Platz für Gepäck.'),
  ('vw-touran',      'Volkswagen','Touran',    2022,'van',    7,5,3,'manual',   'diesel', 49, 300, 23, 7,
   'Shtatë ulëse për familje të mëdha.', 'Seven seats for big families.', 'Sieben Sitze für große Familien.'),
  ('mercedes-c',     'Mercedes-Benz','C-Class',2023,'premium',5,4,3,'automatic','diesel', 79, 500, 25, 8,
   'Elegancë për dasma, biznes dhe raste të veçanta.', 'Elegance for weddings, business and special days.', 'Eleganz für Hochzeiten, Geschäftsreisen und besondere Tage.')
on conflict (slug) do nothing;

insert into seasons (name, start_date, end_date, multiplier)
select * from (values
  ('Vera 2026 / Summer 2026', date '2026-06-15', date '2026-09-05', 1.30),
  ('Festat 2026 / Holidays 2026', date '2026-12-20', date '2027-01-06', 1.20),
  ('Vera 2027 / Summer 2027', date '2027-06-15', date '2027-09-05', 1.30)
) v(name, s, e, m)
where not exists (select 1 from seasons);

insert into duration_discounts (min_days, percent) values (7, 10), (14, 15), (28, 25)
on conflict (min_days) do nothing;

insert into extras (code, name_sq, name_en, name_de, price, per, max_qty, sort) values
  ('child_seat',  'Karrige për fëmijë',   'Child seat',            'Kindersitz',              4, 'day', 2, 1),
  ('extra_driver','Shofer shtesë',        'Additional driver',     'Zusatzfahrer',            5, 'day', 2, 2),
  ('gps',         'GPS',                  'GPS navigation',        'Navigationsgerät',        3, 'day', 1, 3),
  ('full_cover',  'Sigurim i plotë (pa franshizë)', 'Full cover (no excess)', 'Vollkasko ohne Selbstbeteiligung', 9, 'day', 1, 4),
  ('cross_border','Leje për jashtë Kosovës (Shqipëri, Maqedoni e Veriut, Mal i Zi)', 'Cross-border permit (Albania, North Macedonia, Montenegro)', 'Auslandsgenehmigung (Albanien, Nordmazedonien, Montenegro)', 30, 'rental', 1, 5)
on conflict (code) do nothing;

insert into content (key, sq, en, de) values
  ('hero.title',    'Makina e duhur, gati kur zbret.', 'The right car, ready when you land.', 'Das richtige Auto, bereit bei Ihrer Landung.'),
  ('hero.sub',      'Rezervoni online në dy minuta. Paguani në marrje — pa kartë, pa surpriza.', 'Book online in two minutes. Pay at pickup — no card needed, no surprises.', 'In zwei Minuten online buchen. Bezahlt wird bei der Abholung — ohne Karte, ohne Überraschungen.'),
  ('usp.1.title',   'Pagesa në marrje', 'Pay at pickup', 'Zahlung bei Abholung'),
  ('usp.1.text',    'Rezervimi është falas. Depozita dhe qiraja paguhen kur merrni makinën.', 'Booking is free. The deposit and rental are paid when you collect the car.', 'Die Buchung ist kostenlos. Kaution und Miete zahlen Sie bei der Abholung.'),
  ('usp.2.title',   'Çmimi i plotë, që në fillim', 'The full price, up front', 'Der volle Preis, von Anfang an'),
  ('usp.2.text',    'Shihni totalin me ekstrat dhe zbritjet para se të rezervoni.', 'See the total with extras and discounts before you book.', 'Sie sehen den Gesamtpreis mit Extras und Rabatten vor der Buchung.'),
  ('usp.3.title',   'Në aeroport ose në qytet', 'At the airport or in town', 'Am Flughafen oder in der Stadt'),
  ('usp.3.text',    'Marrje dhe kthim në Prishtinë, Gjakovë, Prizren dhe në aeroport.', 'Pickup and return in Prishtina, Gjakova, Prizren and at the airport.', 'Abholung und Rückgabe in Prishtina, Gjakova, Prizren und am Flughafen.'),
  ('fleet.title',   'Flota jonë', 'Our fleet', 'Unsere Flotte'),
  ('fleet.sub',     'Nga makina të vogla për qytet deri te furgonë me shtatë ulëse.', 'From small city cars to seven-seat vans.', 'Vom kleinen Stadtauto bis zum Siebensitzer.'),
  ('how.title',     'Si funksionon', 'How it works', 'So funktioniert es'),
  ('how.1',         'Zgjidhni datat dhe vendin e marrjes.', 'Choose your dates and pickup place.', 'Wählen Sie Daten und Abholort.'),
  ('how.2',         'Zgjidhni makinën dhe ekstrat.', 'Pick a car and extras.', 'Wählen Sie Auto und Extras.'),
  ('how.3',         'Merrni konfirmimin dhe numrin e rezervimit.', 'Get your confirmation and booking number.', 'Sie erhalten Bestätigung und Buchungsnummer.'),
  ('how.4',         'Paguani në marrje dhe nisuni.', 'Pay at pickup and drive off.', 'Bei Abholung bezahlen und losfahren.'),
  ('faq.title',     'Pyetje të shpeshta', 'Questions', 'Häufige Fragen'),
  ('faq.1.q',       'Çfarë dokumentesh më duhen?', 'What documents do I need?', 'Welche Dokumente brauche ich?'),
  ('faq.1.a',       'Patentë shoferi (së paku 2 vjet), letërnjoftim ose pasaportë. Depozita merret me para në dorë ose me kartë.', 'A driving licence held for at least 2 years and an ID card or passport. The deposit can be paid in cash or by card.', 'Einen Führerschein (seit mindestens 2 Jahren) und Personalausweis oder Reisepass. Die Kaution ist bar oder per Karte möglich.'),
  ('faq.2.q',       'A mund ta anuloj rezervimin?', 'Can I cancel?', 'Kann ich stornieren?'),
  ('faq.2.a',       'Po, falas deri 24 orë para marrjes, nga lidhja në emailin e konfirmimit.', 'Yes, free of charge up to 24 hours before pickup, from the link in your confirmation.', 'Ja, bis 24 Stunden vor Abholung kostenlos, über den Link in Ihrer Bestätigung.'),
  ('faq.3.q',       'A mund të udhëtoj jashtë Kosovës?', 'Can I drive outside Kosovo?', 'Darf ich ins Ausland fahren?'),
  ('faq.3.a',       'Po, në Shqipëri, Maqedoninë e Veriut dhe Mal të Zi me lejen për jashtë, që e shtoni në rezervim.', 'Yes, to Albania, North Macedonia and Montenegro with the cross-border permit, which you add while booking.', 'Ja, nach Albanien, Nordmazedonien und Montenegro mit der Auslandsgenehmigung, die Sie bei der Buchung hinzufügen.'),
  ('faq.4.q',       'Po nëse avioni vonohet?', 'What if my flight is late?', 'Was, wenn mein Flug Verspätung hat?'),
  ('faq.4.a',       'Shkruani numrin e fluturimit. E ndjekim dhe ju presim pa pagesë shtesë.', 'Add your flight number. We track it and wait for you at no extra cost.', 'Geben Sie Ihre Flugnummer an. Wir verfolgen den Flug und warten ohne Aufpreis.'),
  ('footer.note',   'Faqe demo e ndërtuar nga Nisja Studio. Vala Rent a Car është kompani e trilluar.', 'Demo website built by Nisja Studio. Vala Rent a Car is a fictional company.', 'Demo-Website von Nisja Studio. Vala Rent a Car ist ein fiktives Unternehmen.')
on conflict (key) do nothing;
