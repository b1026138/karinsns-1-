-- =========================================================
-- クローズドSNS：データベース設定
-- Supabase の SQL Editor に全文を貼り付けて「Run」してください。
-- =========================================================

-- ---------- テーブル ----------

-- メンバー（招待コードで参加した人だけがここに入る）
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 30),
  created_at timestamptz not null default now()
);

-- 招待コード
create table public.invites (
  code text primary key,
  created_by uuid references public.profiles(id) on delete set null,
  used_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz
);

-- 投稿
create table public.posts (
  id bigint generated always as identity primary key,
  author_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);

-- ---------- 関数 ----------

-- ログイン中の人がメンバーかどうか
create or replace function public.is_member()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid());
$$;

-- 招待コードを使ってメンバーになる
create or replace function public.redeem_invite(invite_code text, name text)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  v_code text;
begin
  if auth.uid() is null then
    raise exception 'not logged in';
  end if;
  if exists (select 1 from public.profiles where id = auth.uid()) then
    raise exception 'already a member';
  end if;

  select code into v_code
    from public.invites
   where code = upper(trim(invite_code))
     and used_by is null
     and (expires_at is null or expires_at > now())
   for update;

  if v_code is null then
    raise exception 'invalid invite code';
  end if;

  insert into public.profiles (id, display_name) values (auth.uid(), trim(name));
  update public.invites set used_by = auth.uid() where code = v_code;
end;
$$;

-- メンバーが新しい招待コードを発行する（7日間有効・1回限り）
create or replace function public.create_invite()
returns text
language plpgsql security definer set search_path = public
as $$
declare
  v_code text;
begin
  if not public.is_member() then
    raise exception 'not a member';
  end if;
  v_code := upper(substr(md5(gen_random_uuid()::text), 1, 8));
  insert into public.invites (code, created_by, expires_at)
  values (v_code, auth.uid(), now() + interval '7 days');
  return v_code;
end;
$$;

-- 未ログインの人には関数を呼ばせない
revoke execute on function public.is_member() from public, anon;
revoke execute on function public.redeem_invite(text, text) from public, anon;
revoke execute on function public.create_invite() from public, anon;
grant execute on function public.is_member() to authenticated;
grant execute on function public.redeem_invite(text, text) to authenticated;
grant execute on function public.create_invite() to authenticated;

-- ---------- アクセス制御（RLS） ----------
-- ここが「クローズド」の本体です。メンバー以外は何も読めません。

alter table public.profiles enable row level security;
alter table public.invites  enable row level security;  -- ポリシーなし＝直接は誰も触れない（関数経由のみ）
alter table public.posts    enable row level security;

create policy "members can read profiles" on public.profiles
  for select to authenticated using (public.is_member());

create policy "members can update own profile" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "members can read posts" on public.posts
  for select to authenticated using (public.is_member());

create policy "members can create own posts" on public.posts
  for insert to authenticated with check (author_id = auth.uid() and public.is_member());

create policy "authors can delete own posts" on public.posts
  for delete to authenticated using (author_id = auth.uid());

-- ---------- リアルタイム更新 ----------
alter publication supabase_realtime add table public.posts;

-- ---------- 最初の招待コード ----------
-- 最初の1人（あなた）が参加するためのコードです。好きな文字列に変えてください（英大文字推奨）。
insert into public.invites (code) values ('WELCOME-2026');
