import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { beforeAll, afterAll, it, expect } from "vitest";
import { freshState } from "../src/lib/storage";
const a = "10000000-0000-4000-8000-000000000001",
  b = "10000000-0000-4000-8000-000000000002";
let db: PGlite;
beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; grant usage on schema auth to authenticated,anon; grant execute on function auth.uid() to authenticated,anon; insert into auth.users values('${a}'),('${b}');`,
  );
  await db.exec(
    "alter default privileges in schema public grant all on tables to anon, authenticated;",
  );
  await db.exec(
    await readFile(
      new URL(
        "../supabase/migrations/202612290001_workspace.sql",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  await db.exec("set role authenticated;");
}, 30000);
afterAll(async () => {
  await db?.close();
});
async function login(id: string) {
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
}
async function save(id: string, rev: number, payload: unknown = freshState()) {
  return db.query<{ saved: { revision: number } }>(
    "select public.save_becoming_state($1::jsonb,$2,$3::uuid) as saved",
    [JSON.stringify(payload), rev, id],
  );
}
it("creates a workspace and increments its revision", async () => {
  await login(a);
  expect((await save(a, 0)).rows[0].saved.revision).toBe(1);
  expect((await save(a, 1)).rows[0].saved.revision).toBe(2);
});
it("rejects a stale save instead of overwriting the newer revision", async () => {
  await login(a);
  await expect(save(a, 1)).rejects.toMatchObject({ code: "40001" });
  expect(
    (
      await db.query<{ revision: number }>(
        "select revision from public.becoming_states",
      )
    ).rows[0].revision,
  ).toBe(2);
});
it("isolates two authenticated accounts through actual RLS", async () => {
  await login(b);
  expect(
    (await db.query("select * from public.becoming_states")).rows,
  ).toHaveLength(0);
  await expect(save(a, 2)).rejects.toMatchObject({ code: "42501" });
  await save(b, 0);
  expect(
    (await db.query("select * from public.becoming_states")).rows,
  ).toHaveLength(1);
  expect(
    (
      await db.query(
        "update public.becoming_states set revision=99 where user_id=$1 returning user_id",
        [a],
      )
    ).rows,
  ).toHaveLength(0);
});
it("rejects anonymous reads and saves", async () => {
  await db.exec("reset role;set role anon");
  await login("");
  await expect(
    db.query("select * from public.becoming_states"),
  ).rejects.toMatchObject({ code: "42501" });
  await expect(save(a, 0)).rejects.toMatchObject({ code: "42501" });
  await db.exec("reset role;set role authenticated");
});
it("rejects malformed server payloads including missing fields", async () => {
  await login(b);
  await expect(save(b, 1, { version: 1 })).rejects.toMatchObject({
    code: "23514",
  });
  await expect(
    save(b, 1, { ...freshState(), goals: "wrong" }),
  ).rejects.toMatchObject({ code: "23514" });
});
it("revokes default destructive privileges from browser roles", async () => {
  const result = await db.query<{ can_truncate: boolean; can_delete: boolean }>(
    "select has_table_privilege('authenticated','public.becoming_states','TRUNCATE') as can_truncate, has_table_privilege('authenticated','public.becoming_states','DELETE') as can_delete",
  );
  expect(result.rows[0]).toEqual({ can_truncate: false, can_delete: false });
  await expect(
    db.query("truncate public.becoming_states"),
  ).rejects.toMatchObject({ code: "42501" });
});
