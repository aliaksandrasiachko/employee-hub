import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
const uid=n=>'00000000-0000-0000-0000-00000000000'+n;
const co=n=>'10000000-0000-0000-0000-00000000000'+n;
const type=n=>'30000000-0000-0000-0000-00000000000'+n;
const task=n=>'50000000-0000-0000-0000-00000000000'+n;
const sql=async path=>readFile(new URL(path,import.meta.url),'utf8');
test('PostgreSQL RLS tenant and role boundaries',async t=>{
 const db=new PGlite();
 try{
 await db.exec("create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; grant usage on schema auth to authenticated,anon; grant execute on function auth.uid() to authenticated,anon;");
 await db.exec(await sql('../supabase/migrations/202612290001_foundation.sql'));
 await db.exec(await sql('../supabase/tests/fixtures.sql'));
 const as=async(n)=>{await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[n?uid(n):'']);await db.exec('set role '+(n?'authenticated':'anon'))};
 const rows=async q=>(await db.query(q)).rows;
 const count=async q=>Number((await db.query(q)).rows[0].count);
 const requests=()=>rows('select subject from public.tickets order by subject');
 const call=(c,r,subject='New request')=>db.query("select public.create_request($1,$2,$3,'Description','normal') as id",[c,r,subject]);
 await t.test('anon cannot read tickets or execute create RPC',async()=>{await as(0);await assert.rejects(db.query('select * from public.tickets'),/permission denied/i);await assert.rejects(call(co(1),type(1)),/permission denied/i)});
 await t.test('employee sees only own active company and own ticket',async()=>{await as(1);assert.equal(await count('select count(*) from public.companies'),1);assert.deepEqual(await requests(),[{subject:'A housing own'}]);assert.deepEqual(await rows('select body from public.ticket_comments'),[{body:'Public reply'}]);assert.equal(await count('select count(*) from public.articles'),1)});
 await t.test('employee cannot escalate role, mutate ticket or read another employee assignment',async()=>{await as(1);await assert.rejects(db.query("update public.memberships set role='admin'"),/permission denied/i);await assert.rejects(db.query("update public.tickets set status='closed'"),/permission denied/i);assert.equal(await count('select count(*) from public.onboarding_tasks'),1);await assert.rejects(db.query('select public.complete_onboarding_task($1,$2,true)',[co(1),task(2)]),/not assigned/i)});
 await t.test('department agent can see own department, not accounting or Company B',async()=>{await as(3);assert.deepEqual(await requests(),[{subject:'A housing own'}]);assert.equal(await count('select count(*) from public.ticket_comments'),2);assert.equal(await count('select count(*) from public.memberships'),1)});
 await t.test('company admin sees Company A only; cannot write arbitrary grants',async()=>{await as(4);assert.equal(await count('select count(*) from public.tickets'),2);assert.equal(await count('select count(*) from public.companies'),1);await assert.rejects(db.query('delete from public.memberships'),/permission denied/i)});
 await t.test('inactive user cannot see company data or create requests',async()=>{await as(6);assert.equal(await count('select count(*) from public.companies'),0);assert.equal(await count('select count(*) from public.tickets'),0);await assert.rejects(call(co(1),type(1)),/not authorized/i)});
 await t.test('multi-company editor role is local to Company A',async()=>{await as(7);assert.equal(await count('select count(*) from public.companies'),2);assert.deepEqual((await rows('select title_en from public.articles order by title_en')).map(r=>r.title_en),['A draft','A published','B published']);assert.equal(await count('select count(*) from public.tickets'),0)});
 await t.test('RPC accepts valid request and binds authenticated requester; rejects cross-tenant, disabled and blank input',async()=>{await as(1);await assert.rejects(call(co(2),type(3)),/not authorized/i);await assert.rejects(call(co(1),type(3)),/unavailable/i);await assert.rejects(call(co(1),type(4)),/unavailable/i);await assert.rejects(call(co(1),type(1),'  '),/invalid request/i);const result=await call(co(1),type(1));const id=result.rows[0].id;const r=(await db.query('select company_id,requester_id,status,reference from public.tickets where id=$1',[id])).rows[0];assert.deepEqual({...r,reference:Number(r.reference)},{company_id:co(1),requester_id:uid(1),status:'open',reference:1003});await as(2);assert.equal(await count("select count(*) from public.tickets where subject='New request'"),0)});
 await t.test('task completion updates only authenticated employee assignment',async()=>{await as(1);await db.query('select public.complete_onboarding_task($1,$2,true)',[co(1),task(1)]);assert.equal(await count('select count(*) from public.onboarding_assignments where completed_at is not null'),1);await as(2);assert.equal(await count('select count(*) from public.onboarding_assignments where completed_at is not null'),0)});
 }finally{await db.close()}
});
