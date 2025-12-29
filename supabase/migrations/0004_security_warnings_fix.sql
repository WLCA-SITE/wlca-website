-- Fix security warnings: Set search_path on functions to prevent injection attacks
-- Reference: https://supabase.com/docs/guides/database/database-linter?lint=0011_function_search_path_mutable

-- Fix set_updated_at function search_path
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql
set search_path = public, pg_temp;

-- Fix enforce_inquiry_rate_limit function search_path
create or replace function public.enforce_inquiry_rate_limit()
returns trigger as $$
declare recent_count int;
begin
  select count(*) into recent_count
  from public.inquiries
  where email = new.email and created_at > now() - interval '1 hour';
  if recent_count >= 10 then
    raise exception 'Rate limit exceeded: too many inquiries for this email in the past hour';
  end if;
  return new;
end;
$$ language plpgsql
security definer
set search_path = public, pg_temp;
