-- 우리 다이어리: Supabase 스키마
-- Supabase 대시보드 > SQL Editor 에 이 파일 전체를 붙여넣고 Run 하세요.
-- 맨 아래 "허용할 이메일" 두 줄은 꼭 본인과 남편 이메일로 바꿔 주세요.

-- 1) 이 앱을 쓸 수 있는 이메일 목록 (두 사람만)
create table if not exists public.allowed_emails (
  email text primary key
);

create or replace function public.is_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.allowed_emails
    where lower(email) = lower(auth.jwt() ->> 'email')
  );
$$;

-- 2) 프로필 (이름, 색상, 마지막으로 확인한 시각)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  color text not null default '#e8837e',
  last_seen_calendar timestamptz not null default now(),
  last_seen_diary timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name)
  values (new.id, split_part(new.email, '@', 1))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3) 일정
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title text not null,
  start_date date not null,
  end_date date not null,
  start_time text,          -- 'HH:MM', 비어 있으면 하루 종일
  end_time text,
  memo text not null default '',
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);
create index if not exists events_dates_idx on public.events (start_date, end_date);

-- 4) 다이어리 글
create table if not exists public.entries (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  date date not null,
  body text not null default '',
  photo_paths text[] not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists entries_date_idx on public.entries (date desc);

-- 5) 보안 규칙 (RLS): 두 사람만 읽고, 글쓴이만 고치고 지울 수 있음
alter table public.allowed_emails enable row level security;
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.entries enable row level security;

drop policy if exists "members read profiles" on public.profiles;
create policy "members read profiles" on public.profiles
  for select using (public.is_member());
drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles
  for update using (public.is_member() and id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "members read events" on public.events;
create policy "members read events" on public.events
  for select using (public.is_member());
drop policy if exists "members add events" on public.events;
create policy "members add events" on public.events
  for insert with check (public.is_member() and author_id = auth.uid());
drop policy if exists "author edits events" on public.events;
create policy "author edits events" on public.events
  for update using (public.is_member() and author_id = auth.uid())
  with check (author_id = auth.uid());
drop policy if exists "author deletes events" on public.events;
create policy "author deletes events" on public.events
  for delete using (public.is_member() and author_id = auth.uid());

drop policy if exists "members read entries" on public.entries;
create policy "members read entries" on public.entries
  for select using (public.is_member());
drop policy if exists "members add entries" on public.entries;
create policy "members add entries" on public.entries
  for insert with check (public.is_member() and author_id = auth.uid());
drop policy if exists "author edits entries" on public.entries;
create policy "author edits entries" on public.entries
  for update using (public.is_member() and author_id = auth.uid())
  with check (author_id = auth.uid());
drop policy if exists "author deletes entries" on public.entries;
create policy "author deletes entries" on public.entries
  for delete using (public.is_member() and author_id = auth.uid());

-- 5-1) 로그인한 사람이 표를 쓸 수 있게 권한 주기 (실제 허용 범위는 아래 RLS 규칙이 정함)
grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.events to authenticated;
grant select, insert, update, delete on public.entries to authenticated;
grant execute on function public.is_member() to authenticated;
revoke all on public.allowed_emails from anon, authenticated;

-- 6) 사진 저장소 (비공개 버킷)
insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do nothing;

drop policy if exists "members read photos" on storage.objects;
create policy "members read photos" on storage.objects
  for select using (bucket_id = 'photos' and public.is_member());
drop policy if exists "members upload photos" on storage.objects;
create policy "members upload photos" on storage.objects
  for insert with check (bucket_id = 'photos' and public.is_member());
drop policy if exists "owner deletes photos" on storage.objects;
create policy "owner deletes photos" on storage.objects
  for delete using (bucket_id = 'photos' and public.is_member() and owner = auth.uid());

-- 7) 허용할 이메일: 아래 두 주소를 실제 이메일로 바꾸세요
insert into public.allowed_emails (email) values
  ('me@example.com'),
  ('husband@example.com')
on conflict do nothing;
