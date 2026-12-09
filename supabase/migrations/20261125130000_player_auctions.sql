-- Sàn đấu giá giữa người chơi. Chỉ Edge API (service role) được truy cập.
-- Lô/ví/hộp thư được đổi trong một transaction; trình duyệt chỉ gửi ý định.
begin;

create table if not exists game.player_auctions (
  id uuid primary key,
  seller_owner uuid not null references auth.users(id) on delete cascade,
  seller_name text not null check (length(seller_name) between 1 and 80),
  item_code text not null check (item_code ~ '^[A-Z0-9][A-Z0-9_-]{2,39}$'),
  realm integer not null check (realm between 0 and 13),
  starting_bid bigint not null check (starting_bid between 1 and 1000000000000),
  current_bid bigint not null check (current_bid between starting_bid and 1000000000000),
  leader_owner uuid references auth.users(id) on delete set null,
  bid_count integer not null default 0 check (bid_count between 0 and 1000000),
  created_at bigint not null,
  ends_at bigint not null check (ends_at > created_at),
  status text not null check (status in ('open','sold','returned','cancelled')),
  settled_at bigint,
  check (leader_owner is null or leader_owner <> seller_owner),
  check (status <> 'open' or (bid_count = 0 and leader_owner is null) or (bid_count > 0 and leader_owner is not null)),
  check ((status = 'open' and settled_at is null) or (status <> 'open' and settled_at is not null))
);

create unique index if not exists game_player_auctions_one_open_per_seller
  on game.player_auctions(seller_owner) where status = 'open';
create index if not exists game_player_auctions_open_ends
  on game.player_auctions(ends_at, created_at, id) where status = 'open';
create index if not exists game_player_auctions_seller_history
  on game.player_auctions(seller_owner, created_at desc);

alter table game.player_auctions enable row level security;
revoke all on game.player_auctions from public, anon, authenticated;

-- Xóa tài khoản không được làm mất giá đã giữ của người khác. Nếu chủ lô xóa,
-- hoàn người giữ giá cao nhất; nếu người giữ giá xóa, trả đồ cho người bán.
create or replace function game.close_auctions_before_account_delete()
returns trigger language plpgsql security definer set search_path = pg_catalog as $$
declare lot record; now_ms bigint;
begin
  now_ms := (extract(epoch from clock_timestamp()) * 1000)::bigint;
  for lot in
    select * from game.player_auctions
    where status = 'open' and (seller_owner = old.id or leader_owner = old.id)
    order by id for update
  loop
    if lot.seller_owner = old.id then
      if lot.leader_owner is not null then
        insert into game.account_mail
          (id, owner_id, seed_key, kind, title, body, attachments, created_at, expires_at)
        values (gen_random_uuid(), lot.leader_owner, null, 'event', 'Hoàn linh thạch đấu giá',
          'Lô bị đóng do chủ lô xóa tài khoản. Số linh thạch đã giữ được hoàn lại.',
          jsonb_build_object('stone', lot.current_bid, 'items', '{}'::jsonb), now_ms, null);
      end if;
    else
      insert into game.account_mail
        (id, owner_id, seed_key, kind, title, body, attachments, created_at, expires_at)
      values (gen_random_uuid(), lot.seller_owner, null, 'event', 'Đấu giá bị hủy',
        'Lô bị đóng do người giữ giá cao nhất xóa tài khoản. Pháp bảo được trả lại.',
        jsonb_build_object('stone', 0, 'items', jsonb_build_object(lot.item_code, 1)), now_ms, null);
    end if;
    update game.player_auctions set status = 'cancelled', settled_at = now_ms,
      leader_owner = case when lot.leader_owner = old.id then null else leader_owner end
      where id = lot.id;
  end loop;
  return old;
end;
$$;
revoke all on function game.close_auctions_before_account_delete() from public, anon, authenticated;
drop trigger if exists trg_close_auctions_before_account_delete on auth.users;
create trigger trg_close_auctions_before_account_delete
  before delete on auth.users
  for each row execute function game.close_auctions_before_account_delete();

comment on table game.player_auctions is
  'Private player-to-player escrow auctions; item, bids, settlement and delivery are server-authoritative.';

commit;
