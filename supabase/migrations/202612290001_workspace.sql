-- Run in your own Supabase project's SQL editor / migration runner.
begin;
create table public.becoming_states (
 user_id uuid primary key references auth.users(id) on delete cascade,
 payload jsonb not null,
 revision integer not null default 1 check (revision > 0),
 updated_at timestamptz not null default now(),
 constraint valid_payload check (
  (jsonb_typeof(payload) = 'object' and payload->>'version' = '1'
  and jsonb_typeof(payload->'days') = 'object'
  and jsonb_typeof(payload->'goals') = 'array'
  and jsonb_typeof(payload->'habits') = 'array'
  and jsonb_typeof(payload->'sessions') = 'object'
  and jsonb_typeof(payload->'entries') = 'array'
  and jsonb_typeof(payload->'creator') = 'array'
  and jsonb_typeof(payload->'reviews') = 'object'
  and jsonb_typeof(payload->'journal') = 'object'
  and octet_length(payload::text) <= 5000000) is true
 )
);
alter table public.becoming_states enable row level security;
revoke all on public.becoming_states from anon, authenticated;
grant select,insert,update on public.becoming_states to authenticated;
create policy "Read own workspace" on public.becoming_states for select to authenticated using ((select auth.uid()) = user_id);
create policy "Create own workspace" on public.becoming_states for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own workspace" on public.becoming_states for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create function public.save_becoming_state(new_payload jsonb,expected_revision integer,expected_user_id uuid)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare saved public.becoming_states;
begin
 if auth.uid() is null or expected_user_id is null or auth.uid() <> expected_user_id then raise exception 'Authentication required for this workspace' using errcode='42501'; end if;
 if expected_revision < 0 or expected_revision is null then raise exception 'Invalid revision' using errcode='22023'; end if;
 if expected_revision = 0 then
  insert into public.becoming_states(user_id,payload,revision) values(auth.uid(),new_payload,1)
  on conflict(user_id) do nothing returning * into saved;
 else
  update public.becoming_states set payload=new_payload,revision=revision+1,updated_at=now()
  where user_id=auth.uid() and revision=expected_revision returning * into saved;
 end if;
 if saved.user_id is null then raise exception 'Workspace changed on another device' using errcode='40001'; end if;
 return jsonb_build_object('payload',saved.payload,'revision',saved.revision);
end $$;
revoke all on function public.save_becoming_state(jsonb,integer,uuid) from public,anon;
grant execute on function public.save_becoming_state(jsonb,integer,uuid) to authenticated;
commit;
