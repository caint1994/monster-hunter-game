// Shared prerequisites for disposable PostgreSQL clusters only.
import {readFile} from 'node:fs/promises';

const root = new URL('../../', import.meta.url);
export const knockturnMigration = '20261228181000_knockturn.sql';

export async function applyMigration(client, filename) {
  if (filename === knockturnMigration) {
    await client.query(await readFile(new URL('../knockturn-db.fixture.sql', import.meta.url), 'utf8'));
  }
  if (filename === '20261227210001_item_combat.sql') {
    const {installWildItemFixture}=await import('../pvp/item-combat.mjs');
    await installWildItemFixture(client);
  }
  if (filename === '20261227122055_radiant_forms.sql') {
    // The deployed scanner v3 patch predates the Radiant registry.
    await client.query(await readFile(new URL('supabase/patches/scanner_randomisation.sql', root), 'utf8'));
  }
  if (filename === '20261221225000_rechargeable_scanner.sql') {
    await client.query(await readFile(new URL('../pvp/wild-overload-fixture.sql', import.meta.url), 'utf8'));
  }
  // The deployed combat catalogue is a prerequisite to the PvP migration.
  // Reproduce it in each disposable database, including the legacy upgrade.
  if (filename === '20261219163000_squad_pvp_combat.sql') {
    const prerequisite = await client.query("select to_regprocedure('private.scanborn_gear_bonus(text,integer)') is not null as ready");
    if (!prerequisite.rows[0].ready) await client.query(await readFile(new URL('../pvp/combat-rules-fixture.sql', import.meta.url), 'utf8'));
  }
  if (filename === '20261220230000_wild_battle_interface_parity.sql') {
    // Wild encounter tables predate the versioned repository migrations.
    // Reproduce their schema in this disposable database.
    // The independent wild parity suite exercises the actual combat RPC.
    await client.query(`create schema if not exists private;
      create table if not exists private.wild_encounters(
        id uuid primary key,user_id uuid not null references auth.users(id),status text not null,barcode text not null);
      create table if not exists private.wild_battle_sessions(
        encounter_id uuid primary key references private.wild_encounters(id),rules_version text,state jsonb,turn_number integer,status text,updated_at timestamptz);`);
  }
  await client.query(await readFile(new URL('supabase/migrations/' + filename, root), 'utf8'));
}
