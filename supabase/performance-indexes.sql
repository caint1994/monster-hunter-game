-- Add indexes to the two existing squad room foreign keys.
-- Transactional and additive: no changes to player saves, rooms, rating or artwork.
-- Small table at beta scale; use a short lock timeout rather than blocking play.
set local lock_timeout = '5s';
create index if not exists squad_rooms_a_idx on seeker_arena.squad_rooms (a);
create index if not exists squad_rooms_b_idx on seeker_arena.squad_rooms (b);
