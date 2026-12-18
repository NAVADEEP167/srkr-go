-- Per-device host lockout and rate limits.
--
-- Before: every limit was keyed by IP address. Everyone on campus Wi-Fi shares
-- one public IP, so one person typing two wrong host passwords locked every
-- host on that Wi-Fi out for an hour, and the whole campus shared one feedback
-- limit.
--
-- Now: each browser sends a random device key (srkr-device.js). Limits apply
-- per device, plus a much higher limit per network, so a person who keeps
-- changing their device key is still stopped. Devices where a host has logged
-- in before skip the network-level block, so a prankster can't lock real hosts
-- out. The device key is only stored as a hash.

-- ---------------------------------------------------------------- helpers

-- A device key must be a UUID. Anything else is treated as "no device".
create or replace function public.srkr_device_hash(p_device text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when p_device ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then encode(extensions.digest('srkr-device:' || lower(p_device), 'sha256'), 'hex')
  end;
$$;

-- Devices on which the host password was entered correctly (last 30 days).
create table if not exists public.host_trusted_devices (
  device_hash text primary key,
  last_ok_at  timestamptz not null default now()
);
alter table public.host_trusted_devices enable row level security;
revoke all on public.host_trusted_devices from anon, authenticated;

-- ---------------------------------------------------------------- lockout

-- Records one host password attempt and decides if it may proceed.
-- p_ok: was the password right. Kept separate from the password check so the
-- rules can be tested without knowing the password.
create or replace function public.srkr_host_attempt(p_ok boolean, p_ip text, p_device text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  c_device_limit constant integer := 2;   -- wrong tries per device
  c_ip_limit     constant integer := 10;  -- wrong tries per network per hour
  v_dev     text := public.srkr_device_hash(p_device);
  v_dev_key text;
  v_ip_key  text := 'ip:' || left(coalesce(nullif(trim(p_ip), ''), 'unknown'), 100);
  v_trusted boolean := false;
  v_dev_row public.host_auth_attempts%rowtype;
  v_ip_row  public.host_auth_attempts%rowtype;
  v_dev_fails integer := 0;
  v_ip_fails  integer := 0;
  v_wait integer;
begin
  if v_dev is not null then
    v_dev_key := 'dev:' || v_dev;
    v_trusted := exists (
      select 1 from public.host_trusted_devices
      where device_hash = v_dev and last_ok_at > now() - interval '30 days'
    );
    insert into public.host_auth_attempts (client_key) values (v_dev_key)
      on conflict (client_key) do nothing;
    select * into v_dev_row from public.host_auth_attempts
      where client_key = v_dev_key for update;

    if v_dev_row.blocked_until > now() then
      v_wait := ceil(extract(epoch from (v_dev_row.blocked_until - now())))::integer;
      return jsonb_build_object('ok', false, 'blocked', true, 'retry_after_seconds', v_wait,
        'message', 'This device is blocked after wrong passwords. Try again in '
                   || ceil(v_wait / 60.0)::integer || ' minute(s).');
    end if;
    v_dev_fails := case when v_dev_row.last_fail_at > now() - interval '24 hours'
                        then v_dev_row.fail_count else 0 end;
  end if;

  insert into public.host_auth_attempts (client_key) values (v_ip_key)
    on conflict (client_key) do nothing;
  select * into v_ip_row from public.host_auth_attempts
    where client_key = v_ip_key for update;

  -- The network is blocked, unless this device has logged in before.
  if v_ip_row.blocked_until > now() and not v_trusted then
    v_wait := ceil(extract(epoch from (v_ip_row.blocked_until - now())))::integer;
    return jsonb_build_object('ok', false, 'blocked', true, 'retry_after_seconds', v_wait,
      'message', 'Too many wrong host passwords from this network. Try again in '
                 || ceil(v_wait / 60.0)::integer || ' minute(s), or use mobile data.');
  end if;
  v_ip_fails := case when v_ip_row.last_fail_at > now() - interval '1 hour'
                     then v_ip_row.fail_count else 0 end;

  if p_ok then
    if v_dev is not null then
      update public.host_auth_attempts
        set fail_count = 0, last_fail_at = null, blocked_until = null, updated_at = now()
        where client_key = v_dev_key;
      insert into public.host_trusted_devices (device_hash, last_ok_at) values (v_dev, now())
        on conflict (device_hash) do update set last_ok_at = now();
    end if;
    if random() < 0.02 then
      delete from public.host_trusted_devices where last_ok_at < now() - interval '30 days';
      delete from public.host_auth_attempts
        where updated_at < now() - interval '2 days' and (blocked_until is null or blocked_until < now());
    end if;
    return jsonb_build_object('ok', true);
  end if;

  -- Wrong password: count it for the network...
  update public.host_auth_attempts
    set fail_count = v_ip_fails + 1, last_fail_at = now(), updated_at = now(),
        blocked_until = case when v_ip_fails + 1 >= c_ip_limit
                             then now() + interval '1 hour' else blocked_until end
    where client_key = v_ip_key;

  -- ...and for the device.
  if v_dev is not null then
    update public.host_auth_attempts
      set fail_count = v_dev_fails + 1, last_fail_at = now(), updated_at = now(),
          blocked_until = case when v_dev_fails + 1 >= c_device_limit
                               then now() + interval '1 hour' else null end
      where client_key = v_dev_key;

    if v_dev_fails + 1 >= c_device_limit then
      return jsonb_build_object('ok', false, 'blocked', true, 'retry_after_seconds', 3600,
        'message', 'Too many wrong attempts. This device is blocked for 1 hour.');
    end if;
    return jsonb_build_object('ok', false, 'blocked', false,
      'attempts_left', c_device_limit - v_dev_fails - 1,
      'message', 'Wrong password. One more wrong attempt will block this device for 1 hour.');
  end if;

  return jsonb_build_object('ok', false, 'blocked', false, 'message', 'Wrong password.');
end;
$$;

-- Checks the host password and records the attempt.
create or replace function public.srkr_host_gate(p_password text, p_ip text, p_device text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  return public.srkr_host_attempt(
    p_password is not null and exists (
      select 1 from public.host_credentials hc
      where hc.id = 1 and extensions.crypt(p_password, hc.password_hash) = hc.password_hash
    ),
    p_ip,
    p_device
  );
end;
$$;

-- ---------------------------------------------------------------- rate limits

-- True if the action may go ahead: at most p_device_max per device and
-- p_ip_max per network in each window. Without a device key, only the
-- network limit applies.
create or replace function public.srkr_rate_limit_for(
  p_action text, p_ip text, p_device text,
  p_device_max integer, p_ip_max integer, p_window_seconds integer
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_dev text := public.srkr_device_hash(p_device);
  v_ip  text := coalesce(nullif(trim(p_ip), ''), 'unknown');
  v_window timestamptz := to_timestamp(
    floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_hits integer;
  v_ok boolean := true;
begin
  if v_ip <> 'unknown' then
    insert into public.public_action_log (client_key, action, window_start, hit_count)
      values ('ip:' || left(v_ip, 100), p_action, v_window, 1)
      on conflict (client_key, action, window_start)
      do update set hit_count = public.public_action_log.hit_count + 1
      returning hit_count into v_hits;
    v_ok := v_hits <= p_ip_max;
  end if;

  if v_dev is not null then
    insert into public.public_action_log (client_key, action, window_start, hit_count)
      values ('dev:' || v_dev, p_action, v_window, 1)
      on conflict (client_key, action, window_start)
      do update set hit_count = public.public_action_log.hit_count + 1
      returning hit_count into v_hits;
    v_ok := v_ok and v_hits <= p_device_max;
  end if;

  if random() < 0.01 then
    delete from public.public_action_log where window_start < now() - interval '2 days';
  end if;
  return v_ok;
end;
$$;

-- ---------------------------------------------------------------- public functions
-- Each gains an optional p_device parameter (default null), so pages that are
-- still on an old cached version keep working until they update.

drop function if exists public.verify_srkr_host(text);
create function public.verify_srkr_host(p_password text, p_device text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  return public.srkr_host_gate(p_password, public.srkr_client_key(), p_device);
end;
$$;

-- Called only by the go-fan Edge Function (service role), which passes the
-- visitor's IP and device key.
drop function if exists public.verify_srkr_host_for_client(text, text);
create function public.verify_srkr_host_for_client(p_password text, p_client_key text, p_device text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  return public.srkr_host_gate(p_password, p_client_key, p_device);
end;
$$;

create or replace function public.srkr_rate_limit_for_client(
  p_action text, p_ip text, p_device text,
  p_device_max integer, p_ip_max integer, p_window_seconds integer
) returns boolean language sql security definer set search_path = '' as $$
  select public.srkr_rate_limit_for(p_action, p_ip, p_device, p_device_max, p_ip_max, p_window_seconds);
$$;

drop function if exists public.srkr_host_create_alert(text, text, text, text, text, timestamptz);
create function public.srkr_host_create_alert(
  p_password text, p_title text, p_message text, p_category text default 'general',
  p_location_name text default null, p_expires_at timestamptz default null, p_device text default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_gate jsonb;
  new_id bigint;
begin
  v_gate := public.srkr_host_gate(p_password, public.srkr_client_key(), p_device);
  if coalesce((v_gate ->> 'ok')::boolean, false) is not true then
    return v_gate;
  end if;

  if p_title is null or char_length(trim(p_title)) not between 3 and 120
     or p_message is null or char_length(trim(p_message)) not between 3 and 2000
     or p_category not in ('academic', 'event', 'facility', 'closure', 'general')
     or (p_expires_at is not null and p_expires_at <= now()) then
    return jsonb_build_object('ok', false, 'message', 'Please check the alert details.');
  end if;

  insert into public.campus_alerts (title, message, category, location_name, expires_at)
  values (trim(p_title), trim(p_message), p_category,
          nullif(trim(coalesce(p_location_name, '')), ''), p_expires_at)
  returning id into new_id;

  return jsonb_build_object('ok', true, 'id', new_id);
end;
$$;

drop function if exists public.srkr_host_delete_alert(text, bigint);
create function public.srkr_host_delete_alert(p_password text, p_alert_id bigint, p_device text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_gate jsonb;
  deleted_id bigint;
begin
  v_gate := public.srkr_host_gate(p_password, public.srkr_client_key(), p_device);
  if coalesce((v_gate ->> 'ok')::boolean, false) is not true then
    return v_gate;
  end if;

  delete from public.campus_alerts where id = p_alert_id returning id into deleted_id;
  if deleted_id is null then
    return jsonb_build_object('ok', false, 'message', 'Alert not found.');
  end if;
  return jsonb_build_object('ok', true, 'message', 'Alert deleted.');
end;
$$;

drop function if exists public.srkr_host_delete_feedback(bigint, text);
create function public.srkr_host_delete_feedback(p_feedback_id bigint, p_password text, p_device text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_gate jsonb;
  deleted_feedback_id bigint;
begin
  v_gate := public.srkr_host_gate(p_password, public.srkr_client_key(), p_device);
  if coalesce((v_gate ->> 'ok')::boolean, false) is not true then
    return v_gate;
  end if;

  delete from public.feedback_posts where id = p_feedback_id returning id into deleted_feedback_id;
  if deleted_feedback_id is null then
    return jsonb_build_object('ok', false, 'message', 'Feedback not found or already deleted.');
  end if;
  return jsonb_build_object('ok', true, 'message', 'Feedback deleted successfully.');
end;
$$;

drop function if exists public.srkr_host_reply(bigint, text, text);
create function public.srkr_host_reply(p_feedback_id bigint, p_password text, p_reply text, p_device text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_gate jsonb;
begin
  v_gate := public.srkr_host_gate(p_password, public.srkr_client_key(), p_device);
  if coalesce((v_gate ->> 'ok')::boolean, false) is not true then
    return v_gate;
  end if;

  if p_reply is null or char_length(trim(p_reply)) < 1 or char_length(trim(p_reply)) > 1200 then
    return jsonb_build_object('ok', false, 'message', 'Reply must be between 1 and 1200 characters.');
  end if;

  update public.feedback_posts
  set host_reply = trim(p_reply),
      host_reply_at = now(),
      status = case when status = 'open' then 'reviewing' else status end
  where id = p_feedback_id;

  return jsonb_build_object('ok', true);
end;
$$;

-- Only the go-fan Edge Function calls this, right after it has checked the
-- password through the lockout above. So here the password is only compared,
-- without counting the attempt a second time (it used to be counted against
-- the Edge Function's own IP).
create or replace function public.srkr_host_review_go_fan(p_password text, p_post_id bigint, p_decision text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_post public.go_fan_posts%rowtype;
begin
  if p_password is null or length(p_password) = 0 then
    return jsonb_build_object('ok', false, 'message', 'Host password is required.');
  end if;
  if p_decision not in ('approve', 'reject') then
    return jsonb_build_object('ok', false, 'message', 'Invalid review decision.');
  end if;
  if not exists (
    select 1 from public.host_credentials hc
    where hc.id = 1 and extensions.crypt(p_password, hc.password_hash) = hc.password_hash
  ) then
    return jsonb_build_object('ok', false, 'message', 'Host verification failed.');
  end if;

  select * into v_post from public.go_fan_posts where id = p_post_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'message', 'Submission not found.');
  end if;
  if v_post.status <> 'pending' then
    return jsonb_build_object('ok', false, 'message', 'This submission has already been reviewed.');
  end if;

  update public.go_fan_posts
  set status = case when p_decision = 'approve' then 'approved' else 'rejected' end,
      reviewed_at = now(),
      reviewed_by = 'host'
  where id = p_post_id;

  return jsonb_build_object('ok', true,
    'status', case when p_decision = 'approve' then 'approved' else 'rejected' end);
end;
$$;

drop function if exists public.submit_srkr_feedback(text, text, text);
create function public.submit_srkr_feedback(
  p_category text, p_location_name text, p_message text, p_device text default null
) returns public.feedback_posts language plpgsql security definer set search_path = '' as $$
declare
  new_feedback public.feedback_posts;
begin
  -- 10 per device and 200 per network every 10 minutes.
  if not public.srkr_rate_limit_for('submit_feedback', public.srkr_client_key(), p_device, 10, 200, 600) then
    raise exception 'Too many submissions. Please wait a few minutes and try again.';
  end if;

  if p_category not in ('website', 'campus', 'facility', 'suggestion') then
    raise exception 'Invalid feedback category';
  end if;

  if char_length(trim(p_message)) < 3 or char_length(trim(p_message)) > 1200 then
    raise exception 'Feedback must be between 3 and 1200 characters';
  end if;

  insert into public.feedback_posts (category, location_name, message)
  values (p_category, nullif(trim(p_location_name), ''), trim(p_message))
  returning * into new_feedback;

  return new_feedback;
end;
$$;

-- The voter id is already a per-device UUID, so it doubles as the device key.
create or replace function public.cast_srkr_feedback_vote(p_feedback_id bigint, p_voter_id uuid, p_vote boolean)
returns table(true_count integer, false_count integer, your_vote boolean)
language plpgsql security definer set search_path = '' as $$
begin
  -- 120 per device and 3000 per network every 10 minutes.
  if not public.srkr_rate_limit_for('feedback_vote', public.srkr_client_key(), p_voter_id::text, 120, 3000, 600) then
    raise exception 'Too many votes. Please slow down for a few minutes.';
  end if;

  if not exists (select 1 from public.feedback_posts where id = p_feedback_id) then
    raise exception 'Feedback does not exist';
  end if;

  insert into public.feedback_votes (feedback_id, voter_id, vote)
  values (p_feedback_id, p_voter_id, p_vote)
  on conflict (feedback_id, voter_id) do update set vote = excluded.vote;

  update public.feedback_posts fp
  set true_count = (select count(*)::integer from public.feedback_votes fv
                    where fv.feedback_id = fp.id and fv.vote = true),
      false_count = (select count(*)::integer from public.feedback_votes fv
                     where fv.feedback_id = fp.id and fv.vote = false)
  where fp.id = p_feedback_id;

  return query
  select fp.true_count, fp.false_count, p_vote from public.feedback_posts fp where fp.id = p_feedback_id;
end;
$$;

drop function if exists public.log_client_error(text, text, text, integer, integer, text, text, text);
create function public.log_client_error(
  p_page text, p_message text, p_source text, p_line integer, p_col integer,
  p_stack text, p_browser text, p_app_version text, p_device text default null
) returns void language plpgsql security definer set search_path = '' as $$
begin
  -- 20 per device and 300 per network every 10 minutes.
  if not public.srkr_rate_limit_for('client_error', public.srkr_client_key(), p_device, 20, 300, 600) then
    return;
  end if;

  if (select count(*) from public.client_errors where created_at > now() - interval '1 hour') >= 300 then
    return;
  end if;

  if p_message is null or length(trim(p_message)) = 0 then
    return;
  end if;

  insert into public.client_errors (page, message, source, line, col, stack, browser, app_version)
  values (left(p_page, 200), left(trim(p_message), 500), left(p_source, 300), p_line, p_col,
          left(p_stack, 2000), left(p_browser, 200), left(p_app_version, 40));

  if random() < 0.02 then
    delete from public.client_errors where created_at < now() - interval '30 days';
  end if;
end;
$$;

drop function if exists public.increment_site_users();
create function public.increment_site_users(p_device text default null)
returns bigint language plpgsql security definer set search_path = '' as $$
declare
  new_count bigint;
begin
  -- 3 per device and 2000 per network every hour.
  if not public.srkr_rate_limit_for('increment_users', public.srkr_client_key(), p_device, 3, 2000, 3600) then
    select total_users into new_count from public.site_stats where id = 1;
    return new_count;
  end if;

  update public.site_stats set total_users = total_users + 1 where id = 1
  returning total_users into new_count;
  return new_count;
end;
$$;

-- The old two-argument gate is replaced by the device-aware one.
drop function if exists public.srkr_host_gate(text, text);

-- ---------------------------------------------------------------- permissions
revoke all on function public.srkr_device_hash(text) from public, anon, authenticated;
revoke all on function public.srkr_host_attempt(boolean, text, text) from public, anon, authenticated;
revoke all on function public.srkr_host_gate(text, text, text) from public, anon, authenticated;
revoke all on function public.srkr_rate_limit_for(text, text, text, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.verify_srkr_host_for_client(text, text, text) from public, anon, authenticated;
revoke all on function public.srkr_rate_limit_for_client(text, text, text, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.verify_srkr_host_for_client(text, text, text) to service_role;
grant execute on function public.srkr_rate_limit_for_client(text, text, text, integer, integer, integer) to service_role;
revoke all on function public.srkr_host_review_go_fan(text, bigint, text) from public, anon, authenticated;
grant execute on function public.srkr_host_review_go_fan(text, bigint, text) to service_role;

revoke all on function public.verify_srkr_host(text, text) from public;
revoke all on function public.srkr_host_create_alert(text, text, text, text, text, timestamptz, text) from public;
revoke all on function public.srkr_host_delete_alert(text, bigint, text) from public;
revoke all on function public.srkr_host_delete_feedback(bigint, text, text) from public;
revoke all on function public.srkr_host_reply(bigint, text, text, text) from public;
revoke all on function public.submit_srkr_feedback(text, text, text, text) from public;
revoke all on function public.log_client_error(text, text, text, integer, integer, text, text, text, text) from public;
revoke all on function public.increment_site_users(text) from public;
grant execute on function public.verify_srkr_host(text, text) to anon, authenticated;
grant execute on function public.srkr_host_create_alert(text, text, text, text, text, timestamptz, text) to anon, authenticated;
grant execute on function public.srkr_host_delete_alert(text, bigint, text) to anon, authenticated;
grant execute on function public.srkr_host_delete_feedback(bigint, text, text) to anon, authenticated;
grant execute on function public.srkr_host_reply(bigint, text, text, text) to anon, authenticated;
grant execute on function public.submit_srkr_feedback(text, text, text, text) to anon, authenticated;
grant execute on function public.log_client_error(text, text, text, integer, integer, text, text, text, text) to anon, authenticated;
grant execute on function public.increment_site_users(text) to anon, authenticated;
