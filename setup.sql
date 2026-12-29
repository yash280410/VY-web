-- Run once in Supabase > SQL Editor
create extension if not exists pg_net;
create table public.leads(
 id uuid primary key,
 full_name text not null check(length(full_name) between 2 and 80),
 email text not null check(length(email)<=120 and email like '%_@_%'),
 phone text not null check(length(phone) between 8 and 18),
 service_type text not null check(service_type in ('Website Development','E-commerce','Booking System','Business Automation','Custom Application','Website Maintenance','Other')),
 project_description text not null check(length(project_description) between 10 and 2000),
 budget_range text check(length(budget_range)<=60),
 expected_timeline text check(length(expected_timeline)<=60),
 consent boolean not null check(consent),
 status text not null default 'new' check(status in ('new','reviewing','contacted','proposal','in_progress','completed','archived')),
 notes text,
 created_at timestamptz not null default now()
);
alter table public.leads enable row level security;
revoke all on public.leads from anon, authenticated;
grant insert(id,full_name,email,phone,service_type,project_description,budget_range,expected_timeline,consent) on public.leads to anon;
create policy "public can submit" on public.leads for insert to anon with check (true);

-- Spam limit: 30 per hour in total, 3 per email
create function public.limit_leads() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if (select count(*) from public.leads where created_at>now()-interval '1 hour')>=30
 or (select count(*) from public.leads where email=new.email and created_at>now()-interval '1 hour')>=3
 then raise exception 'rate limit'; end if;
 return new;
end $$;
create trigger limit_leads before insert on public.leads for each row execute function public.limit_leads();

-- Email alert through Resend. A failed alert never blocks the lead.
create function public.notify_lead() returns trigger language plpgsql security definer set search_path='' as $$
declare k text;
begin
 select decrypted_secret into k from vault.decrypted_secrets where name='resend_key';
 if k is not null then
  perform net.http_post(url:='https://api.resend.com/emails',
   headers:=jsonb_build_object('Authorization','Bearer '||k,'Content-Type','application/json'),
   body:=jsonb_build_object('from','VY Studio <onboarding@resend.dev>','to','yashnarwade2121@gmail.com',
    'subject','New enquiry: '||new.service_type,
    'text',new.full_name||' | ref '||left(new.id::text,8)||' | open Supabase to view'));
 end if;
 return new;
exception when others then return new;
end $$;
create trigger notify_lead after insert on public.leads for each row execute function public.notify_lead();

-- Then, with your own free Resend key:
-- select vault.create_secret('re_xxx','resend_key');
