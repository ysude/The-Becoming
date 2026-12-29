-- Additive to 20261229135916_create_becoming_workspace.sql. Preserves workspaces and the old RPC.
begin;
create table public.becoming_sync_receipts (
  user_id uuid not null references auth.users(id) on delete cascade,
  mutation_id uuid not null,
  expected_revision integer not null check (expected_revision >= 0),
  revision integer not null check (revision > 0),
  payload_hash text not null,
  created_at timestamptz not null default now(),
  primary key(user_id, mutation_id)
);
alter table public.becoming_sync_receipts enable row level security;
revoke all on public.becoming_sync_receipts from public, anon, authenticated;
grant usage on schema public to authenticated;
grant select, insert on public.becoming_sync_receipts to authenticated;
create policy "Read own sync receipts" on public.becoming_sync_receipts for select to authenticated using ((select auth.uid()) = user_id);
create policy "Create own sync receipts" on public.becoming_sync_receipts for insert to authenticated with check ((select auth.uid()) = user_id);

create function public.sync_becoming_state(new_payload jsonb, expected_revision integer, expected_user_id uuid, mutation_id uuid)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare receipt public.becoming_sync_receipts; result jsonb; digest text;
begin
  if auth.uid() is null or expected_user_id is null or auth.uid() <> expected_user_id then
    raise exception 'Authentication required for this workspace' using errcode='42501';
  end if;
  if mutation_id is null or expected_revision is null or expected_revision < 0 then
    raise exception 'Invalid sync operation' using errcode='22023';
  end if;
  -- Serialize only this account, including concurrent retries of one operation.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(auth.uid()::text, 0));
  digest := pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(new_payload::text, 'UTF8')), 'hex');
  select * into receipt from public.becoming_sync_receipts r where r.user_id=auth.uid() and r.mutation_id=sync_becoming_state.mutation_id;
  if found then
    if receipt.expected_revision <> expected_revision or receipt.payload_hash <> digest then
      raise exception 'Operation ID already used for different data' using errcode='22023';
    end if;
    return jsonb_build_object('payload',new_payload,'revision',receipt.revision);
  end if;
  result := public.save_becoming_state(new_payload,expected_revision,expected_user_id);
  insert into public.becoming_sync_receipts(user_id,mutation_id,expected_revision,revision,payload_hash)
    values(auth.uid(),mutation_id,expected_revision,(result->>'revision')::integer,digest);
  return result;
end $$;
revoke all on function public.sync_becoming_state(jsonb,integer,uuid,uuid) from public, anon;
grant execute on function public.sync_becoming_state(jsonb,integer,uuid,uuid) to authenticated;
-- Explicit Data API privileges, including projects with automatic grants disabled.
revoke all on public.becoming_states from public, anon, authenticated;
grant select, insert, update on public.becoming_states to authenticated;
commit;
