-- Supabase also exposes every public table through its REST API. This site never uses that API (the server
-- talks to Postgres directly), so row-level security is switched on with no policies: the API sees nothing.
alter table settings enable row level security;
alter table content enable row level security;
alter table locations enable row level security;
alter table cars enable row level security;
alter table seasons enable row level security;
alter table duration_discounts enable row level security;
alter table extras enable row level security;
alter table bookings enable row level security;
alter table booking_extras enable row level security;
alter table admins enable row level security;
alter table login_attempts enable row level security;
alter table activity enable row level security;
alter table images enable row level security;
