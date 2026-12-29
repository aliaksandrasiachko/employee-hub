-- Phase 1: tenant isolation, scoped department access and employee request capture.
-- Run as a trusted migration owner. No public sign-up or self-managed roles.
begin;
create type public.company_role as enum ('employee','agent','content_editor','admin');
create type public.department_role as enum ('agent','manager');
create type public.ticket_status as enum ('open','in_progress','waiting_employee','waiting_approval','on_hold','resolved','closed','cancelled');
create type public.ticket_priority as enum ('low','normal','high','urgent');
create table public.companies (
 id uuid primary key default gen_random_uuid(), name text not null check(length(name) between 1 and 160),
 slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), created_at timestamptz not null default now()
);
create table public.memberships (
 company_id uuid references public.companies(id) on delete cascade, user_id uuid references auth.users(id) on delete cascade,
 role public.company_role not null default 'employee', active boolean not null default true,
 display_name text not null check(length(display_name) between 1 and 160), primary key(company_id,user_id)
);
create table public.departments (
 id uuid primary key default gen_random_uuid(), company_id uuid not null references public.companies(id) on delete cascade,
 name_en text not null, name_ru text not null, description_en text not null default '', description_ru text not null default '',
 icon text not null default 'support', enabled boolean not null default true, position int not null default 0,
 unique(company_id,id), unique(company_id,name_en)
);
create table public.department_memberships (
 company_id uuid not null, department_id uuid not null, user_id uuid not null, role public.department_role not null,
 primary key(company_id,department_id,user_id),
 foreign key(company_id,department_id) references public.departments(company_id,id) on delete cascade,
 foreign key(company_id,user_id) references public.memberships(company_id,user_id) on delete cascade
);
create table public.request_types (
 id uuid primary key default gen_random_uuid(), company_id uuid not null, department_id uuid not null,
 name_en text not null, name_ru text not null, enabled boolean not null default true,
 foreign key(company_id,department_id) references public.departments(company_id,id) on delete cascade,
 unique(company_id,department_id,id), unique(company_id,department_id,name_en)
);
create table public.articles (
 id uuid primary key default gen_random_uuid(), company_id uuid not null references public.companies(id) on delete cascade,
 department_id uuid, title_en text not null, title_ru text not null, body_en text not null, body_ru text not null,
 published boolean not null default false, updated_at timestamptz not null default now(),
 foreign key(company_id,department_id) references public.departments(company_id,id),
 unique(company_id,id)
);
create table public.ticket_counters (
 company_id uuid primary key references public.companies(id) on delete cascade, last_reference bigint not null check(last_reference>=1000)
);
create table public.tickets (
 id uuid primary key default gen_random_uuid(), reference bigint not null check(reference>=1001),
 company_id uuid not null, department_id uuid not null, request_type_id uuid not null, requester_id uuid not null,
 subject text not null check(length(btrim(subject)) between 1 and 120),
 description text not null check(length(btrim(description)) between 1 and 4000),
 status public.ticket_status not null default 'open', priority public.ticket_priority not null default 'normal',
 created_at timestamptz not null default now(),
 foreign key(company_id,department_id,request_type_id) references public.request_types(company_id,department_id,id),
 foreign key(company_id,requester_id) references public.memberships(company_id,user_id),
 unique(company_id,id), unique(company_id,reference)
);
create table public.ticket_comments (
 id uuid primary key default gen_random_uuid(), company_id uuid not null, ticket_id uuid not null, author_id uuid not null,
 body text not null check(length(btrim(body)) between 1 and 4000), internal boolean not null default false, created_at timestamptz not null default now(),
 foreign key(company_id,ticket_id) references public.tickets(company_id,id) on delete cascade,
 foreign key(company_id,author_id) references public.memberships(company_id,user_id)
);
create table public.onboarding_tasks (
 id uuid primary key default gen_random_uuid(), company_id uuid not null references public.companies(id) on delete cascade,
 title_en text not null, title_ru text not null, stage text not null, position int not null default 0, unique(company_id,id)
);
create table public.onboarding_assignments (
 company_id uuid not null, task_id uuid not null, user_id uuid not null, completed_at timestamptz,
 primary key(company_id,task_id,user_id),
 foreign key(company_id,task_id) references public.onboarding_tasks(company_id,id) on delete cascade,
 foreign key(company_id,user_id) references public.memberships(company_id,user_id) on delete cascade
);
create index memberships_user_active on public.memberships(user_id,company_id) where active;
create index department_memberships_user on public.department_memberships(user_id,company_id,department_id);
create index tickets_requester on public.tickets(company_id,requester_id,created_at desc);
create index tickets_department on public.tickets(company_id,department_id,status,created_at desc);
create index comments_ticket on public.ticket_comments(company_id,ticket_id,created_at);
create index articles_company_pub on public.articles(company_id,published);
create index assignments_user on public.onboarding_assignments(user_id,company_id);

-- Helpers are owned by the migration owner, restricted to the caller's auth.uid().
-- Security definer prevents recursive policies; no dynamic SQL, locked search_path.
create function public.is_member(p_company uuid) returns boolean language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.memberships m where m.company_id=p_company and m.user_id=auth.uid() and m.active)
$$;
create function public.is_admin(p_company uuid) returns boolean language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.memberships m where m.company_id=p_company and m.user_id=auth.uid() and m.active and m.role='admin')
$$;
create function public.can_edit_knowledge(p_company uuid) returns boolean language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.memberships m where m.company_id=p_company and m.user_id=auth.uid() and m.active and m.role in ('content_editor','admin'))
$$;
create function public.can_manage_department(p_company uuid,p_department uuid) returns boolean language sql stable security definer set search_path = '' as $$
 select public.is_admin(p_company) or exists(
 select 1 from public.department_memberships d join public.memberships m on m.company_id=d.company_id and m.user_id=d.user_id
 where d.company_id=p_company and d.department_id=p_department and d.user_id=auth.uid() and m.active and m.role='agent')
$$;
create function public.can_read_ticket(p_company uuid,p_ticket uuid,p_internal boolean) returns boolean language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.tickets t where t.company_id=p_company and t.id=p_ticket and
 (public.can_manage_department(t.company_id,t.department_id) or (not p_internal and public.is_member(t.company_id) and t.requester_id=auth.uid())))
$$;
revoke all on function public.is_member(uuid), public.is_admin(uuid), public.can_edit_knowledge(uuid), public.can_manage_department(uuid,uuid), public.can_read_ticket(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function public.is_member(uuid), public.is_admin(uuid), public.can_edit_knowledge(uuid), public.can_manage_department(uuid,uuid), public.can_read_ticket(uuid,uuid,boolean) to authenticated;

alter table public.companies enable row level security;
alter table public.memberships enable row level security;
alter table public.departments enable row level security;
alter table public.department_memberships enable row level security;
alter table public.request_types enable row level security;
alter table public.articles enable row level security;
alter table public.tickets enable row level security;
alter table public.ticket_counters enable row level security;
alter table public.ticket_comments enable row level security;
alter table public.onboarding_tasks enable row level security;
alter table public.onboarding_assignments enable row level security;

create policy companies_read on public.companies for select to authenticated using(public.is_member(id));
create policy memberships_read on public.memberships for select to authenticated using((user_id=auth.uid() and active) or public.is_admin(company_id));
create policy departments_read on public.departments for select to authenticated using(public.is_member(company_id));
create policy department_memberships_read on public.department_memberships for select to authenticated using(
 (user_id=auth.uid() and public.is_member(company_id)) or public.is_admin(company_id));
create policy request_types_read on public.request_types for select to authenticated using(public.is_member(company_id));
create policy articles_read on public.articles for select to authenticated using(public.is_member(company_id) and (published or public.can_edit_knowledge(company_id)));
create policy tickets_read on public.tickets for select to authenticated using(public.is_member(company_id) and (requester_id=auth.uid() or public.can_manage_department(company_id,department_id)));
create policy comments_read on public.ticket_comments for select to authenticated using(public.can_read_ticket(company_id,ticket_id,internal));
create policy onboarding_tasks_read on public.onboarding_tasks for select to authenticated using(public.is_member(company_id) and
 (public.is_admin(company_id) or exists(select 1 from public.onboarding_assignments a where a.company_id=onboarding_tasks.company_id and a.task_id=onboarding_tasks.id and a.user_id=auth.uid())));
create policy onboarding_assignments_read on public.onboarding_assignments for select to authenticated using(public.is_member(company_id) and (user_id=auth.uid() or public.is_admin(company_id)));

-- Explicit grants: no direct writes, even for app admins. All future mutations require reviewed RPCs.
revoke all on public.companies,public.memberships,public.departments,public.department_memberships,public.request_types,public.articles,public.tickets,public.ticket_comments,public.onboarding_tasks,public.onboarding_assignments from public,anon,authenticated;
grant select on public.companies,public.memberships,public.departments,public.department_memberships,public.request_types,public.articles,public.tickets,public.ticket_comments,public.onboarding_tasks,public.onboarding_assignments to authenticated;
revoke all on public.ticket_counters from public,anon,authenticated;

-- Only the verified caller can create a ticket; no client-controlled requester/status/tenant override.
create function public.create_request(p_company uuid,p_type uuid,p_subject text,p_description text,p_priority public.ticket_priority default 'normal')
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_department uuid; v_id uuid; v_reference bigint;
begin
 if not public.is_member(p_company) then raise exception 'Not authorized' using errcode='42501'; end if;
 select r.department_id into v_department from public.request_types r join public.departments d on d.company_id=r.company_id and d.id=r.department_id
 where r.company_id=p_company and r.id=p_type and r.enabled and d.enabled;
 if v_department is null then raise exception 'Request type unavailable' using errcode='22023'; end if;
 if p_subject is null or length(btrim(p_subject)) not between 1 and 120 or p_description is null or length(btrim(p_description)) not between 1 and 4000 then
 raise exception 'Invalid request content' using errcode='22023'; end if;
 if p_priority is null then raise exception 'Invalid priority' using errcode='22023'; end if;
 insert into public.ticket_counters(company_id,last_reference) values(p_company,1001)
 on conflict(company_id) do update set last_reference=public.ticket_counters.last_reference+1 returning last_reference into v_reference;
 insert into public.tickets(company_id,reference,department_id,request_type_id,requester_id,subject,description,priority)
 values(p_company,v_reference,v_department,p_type,auth.uid(),btrim(p_subject),btrim(p_description),p_priority) returning id into v_id;
 return v_id;
end;
$$;
revoke all on function public.create_request(uuid,uuid,text,text,public.ticket_priority) from public,anon,authenticated;
grant execute on function public.create_request(uuid,uuid,text,text,public.ticket_priority) to authenticated;

-- Employee may mark only their own assigned tasks, no arbitrary assignment.
create function public.complete_onboarding_task(p_company uuid,p_task uuid,p_done boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
 if not public.is_member(p_company) then raise exception 'Not authorized' using errcode='42501'; end if;
 update public.onboarding_assignments set completed_at=case when p_done then now() else null end
 where company_id=p_company and task_id=p_task and user_id=auth.uid();
 if not found then raise exception 'Task not assigned' using errcode='42501'; end if;
end;
$$;
revoke all on function public.complete_onboarding_task(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function public.complete_onboarding_task(uuid,uuid,boolean) to authenticated;
commit;
