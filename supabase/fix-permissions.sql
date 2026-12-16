-- 처음 설정문에 빠졌던 권한을 추가합니다. 한 번만 실행하면 됩니다.
grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.events to authenticated;
grant select, insert, update, delete on public.entries to authenticated;
grant execute on function public.is_member() to authenticated;
revoke all on public.allowed_emails from anon, authenticated;

-- 확인용: 두 사람이 모두 보이면 정상입니다.
select p.name, u.email, (select count(*) from public.allowed_emails a where lower(a.email) = lower(u.email)) as allowed
from public.profiles p join auth.users u on u.id = p.id;
