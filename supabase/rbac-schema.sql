-- =====================================================================
-- SCC RBAC + Supabase Auth + RLS  (v29.2)
-- منصة العلاقات العامة والحكومية — شركة الأندية للرياضة
--
-- يُشغَّل مرة واحدة من: Supabase Dashboard > SQL Editor.
-- لم يُختبر على مشروعكم من بيئة التطوير (لا يوجد وصول لـ Supabase منها)،
-- لذلك: شغّله أولًا على مشروع تجريبي أو بعد نسخة احتياطية، وراجع القسم 9.
-- الحماية الحقيقية لا تبدأ إلا بعد القسم 8 (تفعيل RLS على app_state).
-- =====================================================================

-- ---------- 1) الجداول ----------
create table if not exists public.roles (
  id          text primary key,                 -- admin, manager, ...
  label_ar    text not null,
  rank        int  not null default 0
);

create table if not exists public.permissions (
  id          text primary key,                 -- app.licenses.view, users.manage ...
  label_ar    text not null
);

create table if not exists public.role_permissions (
  role_id       text references public.roles(id)       on delete cascade,
  permission_id text references public.permissions(id) on delete cascade,
  primary key (role_id, permission_id)
);

-- المستخدمون: ملف تعريف مرتبط بـ auth.users (كلمات المرور تُحفظ مشفّرة bcrypt داخل Supabase Auth ولا تصل لجداولنا)
create table if not exists public.profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  username        text unique not null,
  full_name       text not null,
  email           text,
  status          text not null default 'active' check (status in ('active','suspended')),
  must_change_pw  boolean not null default true,
  last_login_at   timestamptz,
  created_at      timestamptz not null default now(),
  created_by      uuid references auth.users(id)
);

-- ربط المستخدم بدور واحد أو أكثر (الافتراضي الأدنى: viewer)
create table if not exists public.user_roles (
  user_id  uuid references public.profiles(id) on delete cascade,
  role_id  text references public.roles(id)    on delete restrict,
  primary key (user_id, role_id)
);

-- سجل العمليات (لا يُعدَّل ولا يُحذف)
create table if not exists public.audit_log (
  id         bigserial primary key,
  at         timestamptz not null default now(),
  actor_id   uuid,
  actor_name text,
  action     text not null,
  target     text,
  detail     jsonb not null default '{}'::jsonb
);
create index if not exists audit_log_at_idx on public.audit_log (at desc);

-- ---------- 2) البيانات المرجعية للأدوار والصلاحيات ----------
insert into public.roles(id,label_ar,rank) values
 ('admin','مدير النظام',100),('manager','مدير',80),('supervisor','مشرف',60),('legal','أخصائي قانوني',60),
 ('employee','موظف',40),('officer','مسؤول متابعة',40),('pr','علاقات عامة',40),
 ('finance','موظف مالية',30),('hr','موظف موارد بشرية',30),('viewer','مستخدم جديد (بلا صلاحيات)',0)
on conflict (id) do update set label_ar=excluded.label_ar, rank=excluded.rank;

insert into public.permissions(id,label_ar)
select 'app.'||m||'.'||a, m||' / '||a
from unnest(array['licenses','cases','contracts','correspondence','projects','shomoos','violations','opportunities','daily-work','utilities','home']) m,
     unnest(array['view','create','edit','delete','export']) a
on conflict do nothing;
insert into public.permissions(id,label_ar) values
 ('users.manage','إدارة المستخدمين'),('audit.view','عرض سجل العمليات'),('settings.sync','إعدادات المزامنة')
on conflict do nothing;

-- المصفوفة (مطابقة لما في assets/scc-rbac.js)
truncate public.role_permissions;
insert into public.role_permissions(role_id,permission_id)
select r, 'app.'||m||'.'||a
from unnest(array['manager','supervisor','legal','employee','officer','pr']) r,
     unnest(array['licenses','cases','contracts','correspondence','projects','shomoos','violations','opportunities','daily-work','utilities','home']) m,
     unnest(array['view','create','edit','export']) a;
insert into public.role_permissions(role_id,permission_id)
select 'admin', id from public.permissions;
insert into public.role_permissions(role_id,permission_id) values ('manager','audit.view');
insert into public.role_permissions(role_id,permission_id)
select 'finance','app.'||m||'.'||a from unnest(array['contracts','home']) m, unnest(array['view','create','edit','export']) a;
insert into public.role_permissions(role_id,permission_id)
select 'hr','app.'||m||'.'||a from unnest(array['shomoos','home']) m, unnest(array['view','create','edit','export']) a;
insert into public.role_permissions(role_id,permission_id) values ('viewer','app.home.view');
-- 'app.home.*' يغطي الصفحة الرئيسية وبياناتها المشتركة (alandiyah-home)

-- ---------- 3) دوال التحقق (SECURITY DEFINER لتفادي تكرار RLS) ----------
create or replace function public.is_active_user() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id = auth.uid() and status = 'active');
$$;

create or replace function public.has_permission(perm text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_active_user() and exists(
    select 1 from public.user_roles ur
    join public.role_permissions rp on rp.role_id = ur.role_id
    where ur.user_id = auth.uid() and rp.permission_id = perm);
$$;

-- يحوّل workspace_id (alandiyah-licenses) إلى اسم النظام (licenses)
create or replace function public.ws_module(ws text) returns text
language sql immutable as $$ select regexp_replace(ws, '^alandiyah-', ''); $$;

-- ---------- 4) سجل العمليات: إدراج فقط ----------
create or replace function public.log_event(p_action text, p_target text default null, p_detail jsonb default '{}')
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_log(actor_id, actor_name, action, target, detail)
  values (auth.uid(), (select username from public.profiles where id = auth.uid()), p_action, p_target, coalesce(p_detail,'{}'));
end $$;
revoke all on function public.log_event(text,text,jsonb) from public, anon;
grant execute on function public.log_event(text,text,jsonb) to authenticated;

create or replace function public.audit_profiles() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op='UPDATE' and old.status is distinct from new.status then
    perform public.log_event(case when new.status='suspended' then 'user_suspend' else 'user_activate' end, new.username);
  end if;
  return new;
end $$;
drop trigger if exists trg_audit_profiles on public.profiles;
create trigger trg_audit_profiles after update on public.profiles for each row execute function public.audit_profiles();

create or replace function public.audit_user_roles() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.log_event('user_role_change', coalesce(new.user_id,old.user_id)::text,
          jsonb_build_object('op',tg_op,'role',coalesce(new.role_id,old.role_id)));
  return coalesce(new,old);
end $$;
drop trigger if exists trg_audit_user_roles on public.user_roles;
create trigger trg_audit_user_roles after insert or update or delete on public.user_roles for each row execute function public.audit_user_roles();

-- ---------- 5) تسجيل دخول المستخدم الجديد بأقل صلاحية تلقائيًا ----------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, username, full_name, email)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'username', split_part(new.email,'@',1)),
          coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
          new.email)
  on conflict do nothing;
  insert into public.user_roles(user_id, role_id) values (new.id,'viewer') on conflict do nothing;  -- Least Privilege
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ---------- 6) RLS على جداول الصلاحيات ----------
alter table public.roles            enable row level security;
alter table public.permissions      enable row level security;
alter table public.role_permissions enable row level security;
alter table public.profiles         enable row level security;
alter table public.user_roles       enable row level security;
alter table public.audit_log        enable row level security;

drop policy if exists ref_read_roles  on public.roles;            create policy ref_read_roles  on public.roles            for select to authenticated using (true);
drop policy if exists ref_read_perms  on public.permissions;      create policy ref_read_perms  on public.permissions      for select to authenticated using (true);
drop policy if exists ref_read_rp     on public.role_permissions; create policy ref_read_rp     on public.role_permissions for select to authenticated using (true);

drop policy if exists prof_self_or_admin on public.profiles;
create policy prof_self_or_admin on public.profiles for select to authenticated
  using (id = auth.uid() or public.has_permission('users.manage'));
drop policy if exists prof_admin_write on public.profiles;
create policy prof_admin_write on public.profiles for update to authenticated
  using (public.has_permission('users.manage')) with check (public.has_permission('users.manage'));
-- المستخدم يستطيع فقط إلغاء علم "تغيير كلمة المرور" لنفسه بعد تغييرها
drop policy if exists prof_self_pwflag on public.profiles;
create policy prof_self_pwflag on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid() and status = 'active');


-- غير المدير لا يستطيع تعديل غير علمي must_change_pw و last_login_at في ملفه
create or replace function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.has_permission('users.manage') then
    if (new.id,new.username,new.full_name,new.email,new.status,new.created_by)
       is distinct from (old.id,old.username,old.full_name,old.email,old.status,old.created_by) then
      raise exception 'غير مسموح بتعديل هذه الحقول';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_guard_profile on public.profiles;
create trigger trg_guard_profile before update on public.profiles for each row execute function public.guard_profile_update();

drop policy if exists ur_read on public.user_roles;
create policy ur_read on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_permission('users.manage'));
drop policy if exists ur_admin_write on public.user_roles;
create policy ur_admin_write on public.user_roles for all to authenticated
  using (public.has_permission('users.manage')) with check (public.has_permission('users.manage'));

drop policy if exists audit_read on public.audit_log;
create policy audit_read on public.audit_log for select to authenticated using (public.has_permission('audit.view'));
-- لا سياسات insert/update/delete: الكتابة فقط عبر log_event والمشغّلات.

-- ---------- 7) أمان إضافي ----------
revoke all on public.audit_log, public.profiles, public.user_roles, public.role_permissions from anon;
revoke insert, update, delete on public.audit_log from authenticated;

-- ---------- 8) حماية بيانات التطبيقات (app_state) ----------
-- ⚠ لا تُشغَّل هذه الفقرة قبل ترحيل واجهة الدخول إلى Supabase Auth (القسم 9)،
--   وإلا ستفقد الأنظمة الحالية القدرة على القراءة والكتابة بالمفتاح العام (anon).
-- alter table public.app_state enable row level security;
-- drop policy if exists "anon all" on public.app_state;      -- احذف أي سياسة مفتوحة موجودة
-- drop policy if exists as_select on public.app_state;
-- create policy as_select on public.app_state for select to authenticated
--   using (public.has_permission('app.'||public.ws_module(workspace_id)||'.view'));
-- drop policy if exists as_insert on public.app_state;
-- create policy as_insert on public.app_state for insert to authenticated
--   with check (public.has_permission('app.'||public.ws_module(workspace_id)||'.create'));
-- drop policy if exists as_update on public.app_state;
-- create policy as_update on public.app_state for update to authenticated
--   using      (public.has_permission('app.'||public.ws_module(workspace_id)||'.edit'))
--   with check (public.has_permission('app.'||public.ws_module(workspace_id)||'.edit'));
-- -- لا سياسة delete: لا حذف لصفوف الحالة من العميل.
-- -- مساحات daily-work و utilities العامة لها منظومتها؛ أبقِ لها سياسة منفصلة إن لزم.

-- ---------- 9) خطوات التفعيل (مرتبة) ----------
-- 1. شغّل هذا الملف (الأقسام 1–7 آمنة ولا تؤثر على الأنظمة الحالية).
-- 2. Authentication > Providers > Email: فعّل، وعطّل "Confirm email"،
--    وعطّل التسجيل الذاتي (Disable signups) حتى لا ينشئ أحد حسابًا بنفسه.
--    Authentication > Policies: الحد الأدنى لكلمة المرور 8 + "Leaked password protection".
-- 3. أنشئ المستخدمين من Authentication > Users > Add user بالبريد التقني
--    <username>@scc.internal وكلمة مرور مؤقتة، ثم عيّن دورهم:
--      insert into public.user_roles(user_id, role_id)
--      select id,'manager' from public.profiles where username='مشاري الوعلان'
--      on conflict do nothing;
--      delete from public.user_roles where user_id=(select id from public.profiles where username='مشاري الوعلان') and role_id='viewer';
--    وأنشئ مدير النظام بنفس الطريقة بدور admin.
--    (إنشاء المستخدمين من المتصفح غير ممكن بأمان لأنه يحتاج service_role؛ استخدم لوحة Supabase
--     أو Edge Function خاصة بالمدير.)
-- 4. بعد التأكد من دخولكم بحساب Supabase Auth: فعّل القسم 8 (RLS على app_state).
-- 5. لا تضع service_role في أي ملف أو متصفح — المنصة تمنع ذلك تلقائيًا.
