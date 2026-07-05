/**
 * Populates the `seats` table in Supabase from src/data/seatLayout.js.
 * Safe to re-run: uses upsert, so it won't wipe out prices/purchasers
 * already entered — it only adds missing seats or fixes floor/row/number.
 *
 * Usage (from project root, Windows PowerShell or cmd):
 *   npm run seed
 *
 * Requires a .env file with VITE_SUPABASE_URL and a SERVICE ROLE key
 * (not the anon key) in SUPABASE_SERVICE_ROLE_KEY — the service role key
 * bypasses Row Level Security so the seed script can write seats before
 * any staff account exists. Find it in Supabase Dashboard → Project
 * Settings → API → service_role key. Never put this key in the app itself
 * or commit it to source control — it's only used here, from your own
 * machine, one time.
 */
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { buildAllSeats } from '../src/data/seatLayout.js';

dotenv.config();

const url = process.env.VITE_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    'Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env — see scripts/seedSeats.mjs header.'
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey);

async function run() {
  const seats = buildAllSeats().map((s) => ({
    id: s.id,
    floor: s.floor,
    row_label: s.row,
    seat_number: s.number,
  }));

  console.log(`Seeding ${seats.length} seats...`);

  const chunkSize = 200;
  for (let i = 0; i < seats.length; i += chunkSize) {
    const chunk = seats.slice(i, i + chunkSize);
    const { error } = await supabase
      .from('seats')
      .upsert(chunk, { onConflict: 'id', ignoreDuplicates: false });
    if (error) {
      console.error('Error seeding chunk', i, error.message);
      process.exit(1);
    }
    console.log(`  seeded ${Math.min(i + chunkSize, seats.length)}/${seats.length}`);
  }

  console.log('Done. Check the seats table in Supabase Table Editor.');
}

run();
