-- Supabase Initialization Script for Email Platform SaaS
-- Run this script in your Supabase SQL Editor.

-- Enable required extensions
create extension if not exists "uuid-ossp";

-- 1. Templates Table
create table public.templates (
    id uuid default uuid_generate_v4() primary key,
    name text not null,
    subject text not null,
    body_html text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Rules Table
create table public.rules (
    id uuid default uuid_generate_v4() primary key,
    name text not null,
    event_name text not null,
    template_id uuid references public.templates(id) on delete cascade not null,
    conditions jsonb default '[]'::jsonb,
    config jsonb default '{}'::jsonb,
    is_active boolean default true not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Email Logs Table
create table public.email_logs (
    id uuid default uuid_generate_v4() primary key,
    rule_id uuid references public.rules(id) on delete set null,
    template_id uuid references public.templates(id) on delete set null,
    recipient_email text not null,
    status text not null, -- 'sent', 'error'
    error_message text,
    sent_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Event Logs Table
create table public.event_logs (
    id uuid default uuid_generate_v4() primary key,
    event_name text not null,
    recipient_email text,
    payload jsonb not null,
    processed_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Row Level Security (RLS) Policies

-- For this minimum version, we will allow authenticated users to do anything,
-- or just use the service_role key for admin operations to bypass RLS.
-- Let's just turn off RLS for these tables for simplicity in a server-driven app,
-- since the client UI will be protected or use the service role.
-- BUT, Supabase warns about disabling RLS. So let's enable it and add policies.

alter table public.templates enable row level security;
alter table public.rules enable row level security;
alter table public.email_logs enable row level security;
alter table public.event_logs enable row level security;

-- Create permissive policies for now (in production, restrict to authenticated admin users)
create policy "Allow public read for templates" on public.templates for select using (true);
create policy "Allow public insert for templates" on public.templates for insert with check (true);
create policy "Allow public update for templates" on public.templates for update using (true);
create policy "Allow public delete for templates" on public.templates for delete using (true);

create policy "Allow public read for rules" on public.rules for select using (true);
create policy "Allow public insert for rules" on public.rules for insert with check (true);
create policy "Allow public update for rules" on public.rules for update using (true);
create policy "Allow public delete for rules" on public.rules for delete using (true);

create policy "Allow public read for email_logs" on public.email_logs for select using (true);
create policy "Allow public insert for email_logs" on public.email_logs for insert with check (true);

create policy "Allow public read for event_logs" on public.event_logs for select using (true);
create policy "Allow public insert for event_logs" on public.event_logs for insert with check (true);

-- Insert dummy data for Templates
insert into public.templates (name, subject, body_html) values
('Welcome to Pro', 'Welcome to Pro, {{user.name}}!', '<p>Hi {{user.name}},</p><p>Thanks for upgrading to Pro. You now have access to all premium features.</p>');

-- Insert dummy data for Rules
-- Wait, we need the UUID of the template. It's better to let the user create rules in the UI.

-- Create a helper function to check for existing email sends (used in the trigger engine)
create or replace function public.has_received_email(p_rule_id uuid, p_email text)
returns boolean
language plpgsql
security definer
as $$
declare
    v_count integer;
begin
    select count(*) into v_count
    from public.email_logs
    where rule_id = p_rule_id and recipient_email = p_email and status = 'sent';
    
    return v_count > 0;
end;
$$;

-- Grant required table privileges to API roles
GRANT ALL ON public.templates TO anon, authenticated, service_role;
GRANT ALL ON public.rules TO anon, authenticated, service_role;
GRANT ALL ON public.email_logs TO anon, authenticated, service_role;
GRANT ALL ON public.event_logs TO anon, authenticated, service_role;
