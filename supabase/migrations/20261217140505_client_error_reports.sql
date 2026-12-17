-- Applied to the live project on 2026-12-17.
-- Crash reports sent by the SRKR Go web app (srkr-error-report.js), so the
-- developer can see when something breaks on a user's phone.
-- No personal data is stored.
create table if not exists public.client_errors (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  page        text,
  message     text not null,
  source      text,
  line        integer,
  col         integer,
  stack       text,
  browser     text,
  app_version text
);

create index if not exists client_errors_created_at_idx
  on public.client_errors (created_at desc);

-- Locked down: the public API can neither read nor write this table directly.
alter table public.client_errors enable row level security;
revoke all on public.client_errors from anon, authenticated;

create or replace function public.log_client_error(
  p_page text,
  p_message text,
  p_source text,
  p_line integer,
  p_col integer,
  p_stack text,
  p_browser text,
  p_app_version text
) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- At most 20 reports per device per 10 minutes.
  if not public.srkr_rate_limit('client_error', 20, 600) then
    return;
  end if;

  -- Never more than 300 reports an hour in total, even under abuse.
  if (select count(*) from public.client_errors
      where created_at > now() - interval '1 hour') >= 300 then
    return;
  end if;

  if p_message is null or length(trim(p_message)) = 0 then
    return;
  end if;

  insert into public.client_errors
    (page, message, source, line, col, stack, browser, app_version)
  values (
    left(p_page, 200),
    left(trim(p_message), 500),
    left(p_source, 300),
    p_line,
    p_col,
    left(p_stack, 2000),
    left(p_browser, 200),
    left(p_app_version, 40)
  );

  -- Keep 30 days of reports.
  if random() < 0.02 then
    delete from public.client_errors where created_at < now() - interval '30 days';
  end if;
end;
$$;

revoke all on function public.log_client_error(text, text, text, integer, integer, text, text, text) from public;
grant execute on function public.log_client_error(text, text, text, integer, integer, text, text, text) to anon, authenticated;
