-- Core schema for West Levy Creative platform
-- Safe to rerun; uses IF NOT EXISTS guards where possible.

-- Extensions
create extension if not exists "pgcrypto";

-- Enums
do $$
begin
  if not exists (select 1 from pg_type where typname = 'app_role') then
    create type app_role as enum ('user', 'agent', 'admin', 'super_admin');
  end if;
end$$;

-- Helper function to update timestamps
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Tables
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role app_role not null default 'user',
  created_at timestamptz not null default now()
);

create table if not exists public.agent_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  slug text not null unique,
  honorific text,
  first_name text not null,
  last_name text not null,
  role_title text,
  short_bio text,
  full_bio text[],
  phone text,
  email text,
  website text,
  calendly_url text,
  contact_email text,
  portfolio_url text,
  portfolio_label text,
  specialties text[],
  profile_completeness integer not null default 0,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.agent_media (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agent_profiles (id) on delete cascade,
  url text not null,
  type text not null default 'image',
  is_primary boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.agent_sections (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agent_profiles (id) on delete cascade,
  title text not null,
  subtitle text,
  content text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.agent_socials (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agent_profiles (id) on delete cascade,
  platform text not null,
  handle text not null,
  url text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid references public.agent_profiles (id) on delete set null,
  name text not null,
  email text not null,
  inquiry_type text,
  message text,
  source text,
  metadata jsonb,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists public.content_pages (
  slug text primary key,
  title text not null,
  body_json jsonb not null,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  full_name text,
  email text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Updated-at triggers
drop trigger if exists set_timestamp_agent_profiles on public.agent_profiles;
create trigger set_timestamp_agent_profiles
before update on public.agent_profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_timestamp_content_pages on public.content_pages;
create trigger set_timestamp_content_pages
before update on public.content_pages
for each row execute function public.set_updated_at();

drop trigger if exists set_timestamp_profiles on public.profiles;
create trigger set_timestamp_profiles
before update on public.profiles
for each row execute function public.set_updated_at();

-- RLS
alter table public.user_roles enable row level security;
alter table public.agent_profiles enable row level security;
alter table public.agent_media enable row level security;
alter table public.agent_sections enable row level security;
alter table public.agent_socials enable row level security;
alter table public.inquiries enable row level security;
alter table public.content_pages enable row level security;
alter table public.profiles enable row level security;

-- Policies: agent_profiles
do $$
begin
  if not exists (select 1 from pg_policies where policyname = 'agent_profiles_select_public') then
    create policy agent_profiles_select_public on public.agent_profiles
      for select using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'agent_profiles_self_insert') then
    create policy agent_profiles_self_insert on public.agent_profiles
      for insert with check (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'agent_profiles_self_update') then
    create policy agent_profiles_self_update on public.agent_profiles
      for update using (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'agent_profiles_self_delete') then
    create policy agent_profiles_self_delete on public.agent_profiles
      for delete using (auth.uid() = user_id);
  end if;
end$$;

-- Policies: agent_media
do $$
begin
  if not exists (select 1 from pg_policies where policyname = 'agent_media_select_public') then
    create policy agent_media_select_public on public.agent_media
      for select using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'agent_media_owner_write') then
    create policy agent_media_owner_write on public.agent_media
      for all using (
        exists (
          select 1 from public.agent_profiles p
          where p.id = agent_id and p.user_id = auth.uid()
        )
      )
      with check (
        exists (
          select 1 from public.agent_profiles p
          where p.id = agent_id and p.user_id = auth.uid()
        )
      );
  end if;
end$$;

-- Policies: agent_sections
do $$
begin
  if not exists (select 1 from pg_policies where policyname = 'agent_sections_select_public') then
    create policy agent_sections_select_public on public.agent_sections
      for select using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'agent_sections_owner_write') then
    create policy agent_sections_owner_write on public.agent_sections
      for all using (
        exists (
          select 1 from public.agent_profiles p
          where p.id = agent_id and p.user_id = auth.uid()
        )
      )
      with check (
        exists (
          select 1 from public.agent_profiles p
          where p.id = agent_id and p.user_id = auth.uid()
        )
      );
  end if;
end$$;

-- Policies: agent_socials
do $$
begin
  if not exists (select 1 from pg_policies where policyname = 'agent_socials_select_public') then
    create policy agent_socials_select_public on public.agent_socials
      for select using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'agent_socials_owner_write') then
    create policy agent_socials_owner_write on public.agent_socials
      for all using (
        exists (
          select 1 from public.agent_profiles p
          where p.id = agent_id and p.user_id = auth.uid()
        )
      )
      with check (
        exists (
          select 1 from public.agent_profiles p
          where p.id = agent_id and p.user_id = auth.uid()
        )
      );
  end if;
end$$;

-- Policies: user_roles
do $$
begin
  if not exists (select 1 from pg_policies where policyname = 'user_roles_self_access') then
    create policy user_roles_self_access on public.user_roles
      for all using (auth.uid() = user_id)
      with check (auth.uid() = user_id);
  end if;
end$$;

-- Policies: inquiries
do $$
begin
  if not exists (select 1 from pg_policies where policyname = 'inquiries_public_insert') then
    create policy inquiries_public_insert on public.inquiries
      for insert with check (
        agent_id is null or exists (
          select 1 from public.agent_profiles p where p.id = inquiries.agent_id
        )
      );
  end if;
  if not exists (select 1 from pg_policies where policyname = 'inquiries_owner_select') then
    create policy inquiries_owner_select on public.inquiries
      for select using (
        exists (
          select 1
          from public.agent_profiles p
          where p.id = inquiries.agent_id
            and p.user_id = auth.uid()
        )
      );
  end if;
  if not exists (select 1 from pg_policies where policyname = 'inquiries_owner_update') then
    create policy inquiries_owner_update on public.inquiries
      for update using (
        exists (
          select 1
          from public.agent_profiles p
          where p.id = inquiries.agent_id
            and p.user_id = auth.uid()
        )
      )
      with check (
        exists (
          select 1
          from public.agent_profiles p
          where p.id = inquiries.agent_id
            and p.user_id = auth.uid()
        )
      );
  end if;
end$$;

-- Policies: content_pages
do $$
begin
  if not exists (select 1 from pg_policies where policyname = 'content_pages_public_select') then
    create policy content_pages_public_select on public.content_pages
      for select using (published = true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'content_pages_admin_write') then
    create policy content_pages_admin_write on public.content_pages
      for all using (auth.role() = 'service_role')
      with check (auth.role() = 'service_role');
  end if;
end$$;

-- Policies: profiles
do $$
begin
  if not exists (select 1 from pg_policies where policyname = 'profiles_self_access') then
    create policy profiles_self_access on public.profiles
      for all using (auth.uid() = user_id)
      with check (auth.uid() = user_id);
  end if;
end$$;

-- Storage bucket and policies
insert into storage.buckets (id, name, public)
values ('agent-images', 'agent-images', true)
on conflict (id) do nothing;

-- Storage policies
do $$
begin
  if not exists (select 1 from pg_policies where policyname = 'agent_images_public_read') then
    create policy agent_images_public_read on storage.objects
      for select using (bucket_id = 'agent-images');
  end if;
  if not exists (select 1 from pg_policies where policyname = 'agent_images_owner_write') then
    create policy agent_images_owner_write on storage.objects
      for all using (
        bucket_id = 'agent-images'
        and auth.uid()::text = split_part(name, '/', 1)
      )
      with check (
        bucket_id = 'agent-images'
        and auth.uid()::text = split_part(name, '/', 1)
      );
  end if;
end$$;

-- Rate limit inquiries per email (e.g., max 10 per hour)
create or replace function public.enforce_inquiry_rate_limit()
returns trigger as $$
declare
  recent_count int;
begin
  select count(*) into recent_count
  from public.inquiries
  where email = new.email
    and created_at > now() - interval '1 hour';

  if recent_count >= 10 then
    raise exception 'Rate limit exceeded: too many inquiries for this email in the past hour';
  end if;

  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists inquiries_rate_limit on public.inquiries;
create trigger inquiries_rate_limit
before insert on public.inquiries
for each row execute function public.enforce_inquiry_rate_limit();
