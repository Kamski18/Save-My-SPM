  -- Save My SPM — accounts, attempts, targets, challenges and community uploads.
  --
  -- How to use this file:
  --   1. Create a project at supabase.com (free tier is enough).
  --   2. Project → SQL Editor → paste this whole file → Run.
  --   3. Authentication → Providers → Email: turn OFF "Confirm email". Accounts are
  --      username + password and no mail is ever sent.
  --   4. Project Settings → API: copy the Project URL and the anon public key into
  --      frontend/.env (see frontend/.env.example).
  --   5. Community uploads arrive as status = 'pending'. Approve one by editing its
  --      row to 'approved' in the Table Editor; only approved ones are listed.
  --
  -- Every table is protected by row level security. The anon key in the browser can
  -- only read what these policies allow.

  create extension if not exists pgcrypto;

  -- ---------------------------------------------------------------- profiles ---
  -- The public display name. Accounts are created by the app, which writes the
  -- matching row right after sign-up.
  create table if not exists public.profiles (
    id uuid primary key references auth.users (id) on delete cascade,
    username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
    created_at timestamptz not null default now()
  );

  alter table public.profiles enable row level security;

  drop policy if exists "profiles are public" on public.profiles;
  create policy "profiles are public" on public.profiles for select using (true);

  drop policy if exists "insert own profile" on public.profiles;
  create policy "insert own profile" on public.profiles for insert with check (id = auth.uid());

  drop policy if exists "update own profile" on public.profiles;
  create policy "update own profile" on public.profiles for update using (id = auth.uid());

  -- ------------------------------------------------------------ profile photos ---
  -- One public bucket, one folder per account: `<user id>/avatar-<timestamp>.<ext>`.
  -- The storage policies only let a signed-in user insert, replace or delete
  -- inside the folder named after their own id, so a guessed path cannot be
  -- overwritten and another reader's photo cannot be touched. The bucket also
  -- enforces the 2 MB cap and the image types itself, so the limits hold even if
  -- someone calls the storage API directly instead of using the app.
  -- The bucket is public-read on purpose: a profile photo is shown to other
  -- readers, so its URL is not a secret, and only this bucket is exposed.
  alter table public.profiles add column if not exists avatar_path text;

  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
  on conflict (id) do update
    set public = true,
        file_size_limit = excluded.file_size_limit,
        allowed_mime_types = excluded.allowed_mime_types;

  drop policy if exists "upload own avatar" on storage.objects;
  create policy "upload own avatar" on storage.objects for insert to authenticated
    with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

  drop policy if exists "replace own avatar" on storage.objects;
  create policy "replace own avatar" on storage.objects for update to authenticated
    using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
    with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

  drop policy if exists "delete own avatar" on storage.objects;
  create policy "delete own avatar" on storage.objects for delete to authenticated
    using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

  -- The caller's username, so challenge policies can match by name.
  create or replace function public.my_username()
  returns text
  language sql
  stable
  security definer
  set search_path = public
  as $$
    select username from public.profiles where id = auth.uid()
  $$;

  -- ---------------------------------------------------------------- friends ---
  -- A personal list of usernames. Every row belongs to the account that added
  -- it, and every policy below is limited to `owner_id = auth.uid()`, so one
  -- reader can neither read nor write another reader's list. Adding a name does
  -- not create a row for the other reader and does not notify them.
  create table if not exists public.friends (
    owner_id uuid not null references public.profiles (id) on delete cascade,
    friend_id uuid not null references public.profiles (id) on delete cascade,
    created_at timestamptz not null default now(),
    primary key (owner_id, friend_id),
    constraint friends_not_self check (owner_id <> friend_id)
  );

  alter table public.friends enable row level security;

  drop policy if exists "read own friends" on public.friends;
  create policy "read own friends" on public.friends for select using (owner_id = auth.uid());

  drop policy if exists "add own friends" on public.friends;
  create policy "add own friends" on public.friends for insert with check (owner_id = auth.uid());

  drop policy if exists "remove own friends" on public.friends;
  create policy "remove own friends" on public.friends for delete using (owner_id = auth.uid());

  -- ---------------------------------------------------------------- attempts ---
  -- One row per graded question, written when a set is finished. The analysis page
  -- groups these by topic.
  create table if not exists public.attempts (
    id bigint generated always as identity primary key,
    user_id uuid not null references auth.users (id) on delete cascade,
    set_key text not null,
    set_label text,
    subject text,
    chapter text,
    topic text,
    question_key text not null,
    correct boolean not null,
    marks int not null default 1 check (marks > 0),
    created_at timestamptz not null default now()
  );

  create index if not exists attempts_user_time_idx on public.attempts (user_id, created_at desc);

  alter table public.attempts enable row level security;

  drop policy if exists "read own attempts" on public.attempts;
  create policy "read own attempts" on public.attempts for select using (user_id = auth.uid());

  drop policy if exists "write own attempts" on public.attempts;
  create policy "write own attempts" on public.attempts for insert with check (user_id = auth.uid());

  drop policy if exists "delete own attempts" on public.attempts;
  create policy "delete own attempts" on public.attempts for delete using (user_id = auth.uid());

  -- ----------------------------------------------------------------- targets ---
  -- The mark a reader is aiming for on a question set, per set.
  create table if not exists public.targets (
    user_id uuid not null references auth.users (id) on delete cascade,
    set_key text not null,
    set_label text,
    target_marks int not null check (target_marks >= 0),
    updated_at timestamptz not null default now(),
    primary key (user_id, set_key)
  );

  alter table public.targets enable row level security;

  drop policy if exists "own targets" on public.targets;
  create policy "own targets" on public.targets for all
    using (user_id = auth.uid()) with check (user_id = auth.uid());

  -- ------------------------------------------------------------ study state ---
  -- One row per reader: the highlights, saved chapters and reading positions the
  -- note tools keep. Stored as jsonb because the app reads and writes the whole
  -- list at once; accounts, not the calendar, are what make it portable.
  create table if not exists public.study_state (
    user_id uuid primary key references auth.users (id) on delete cascade,
    bookmarks jsonb not null default '[]'::jsonb,
    highlights jsonb not null default '[]'::jsonb,
    positions jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now()
  );

  alter table public.study_state enable row level security;

  drop policy if exists "own study state" on public.study_state;
  create policy "own study state" on public.study_state for all
    using (user_id = auth.uid()) with check (user_id = auth.uid());

  -- -------------------------------------------------------------- challenges ---
  -- The question set is copied into the row, so both players answer exactly the
  -- same questions and later content edits cannot invalidate an open challenge.
  create table if not exists public.challenges (
    id uuid primary key default gen_random_uuid(),
    challenger uuid not null references auth.users (id) on delete cascade,
    challenger_name text not null,
    challenger_score int not null default 0,
    challenger_total int not null default 0,
    challenger_answers jsonb,
    opponent_name text not null,
    opponent uuid references auth.users (id) on delete set null,
    opponent_score int,
    opponent_total int,
    set_key text not null,
    set_label text not null,
    questions jsonb not null,
    created_at timestamptz not null default now()
  );

  create index if not exists challenges_name_idx on public.challenges (opponent_name, created_at desc);

  alter table public.challenges enable row level security;

  -- Visible to the two players. An opponent who has not opened it yet is matched
  -- by username, which is how a challenge reaches someone before they accept.
  drop policy if exists "read own challenges" on public.challenges;
  create policy "read own challenges" on public.challenges for select using (
    challenger = auth.uid()
    or opponent = auth.uid()
    or opponent_name = public.my_username()
  );

  drop policy if exists "create own challenge" on public.challenges;
  create policy "create own challenge" on public.challenges for insert with check (
    challenger = auth.uid() and challenger_name = public.my_username()
  );

  drop policy if exists "play or delete own challenge" on public.challenges;
  create policy "play or delete own challenge" on public.challenges for update using (
    challenger = auth.uid()
    or opponent = auth.uid()
    or opponent_name = public.my_username()
  );

  drop policy if exists "delete own challenge" on public.challenges;
  create policy "delete own challenge" on public.challenges for delete using (challenger = auth.uid());

  -- Known limit, accepted for now: a row is one row, so the policy above lets
  -- either player write any column of their own challenge, including the other
  -- player's score after they submit. Nothing is exposed and nobody can touch a
  -- challenge that is not theirs, but a challenger determined to win could fake
  -- one result in a friendly scoreboard. Closing it properly means submitting
  -- through a security-definer function that writes only the caller's side
  -- (challenger_* or opponent_*) instead of a table update; worth doing if the
  -- challenges ever carry a prize.

  -- ------------------------------------------------------- community questions ---
  -- Uploaded by readers and shown only once approved, so the public list cannot be
  -- used to publish anything unreviewed.
  create table if not exists public.community_questions (
    id uuid primary key default gen_random_uuid(),
    author uuid not null references auth.users (id) on delete cascade,
    author_name text not null,
    subject text not null,
    chapter text,
    topic text,
    prompt text not null check (char_length(prompt) between 10 and 2000),
    choices jsonb not null check (jsonb_array_length(choices) between 2 and 6),
    answer int not null check (answer >= 0),
    explanation text,
    marks int not null default 1 check (marks > 0),
    status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
    created_at timestamptz not null default now()
  );

  create index if not exists community_status_idx on public.community_questions (status, created_at desc);

  alter table public.community_questions enable row level security;

  drop policy if exists "read approved or own uploads" on public.community_questions;
  create policy "read approved or own uploads" on public.community_questions for select using (
    status = 'approved' or author = auth.uid()
  );

  drop policy if exists "upload own questions" on public.community_questions;
  create policy "upload own questions" on public.community_questions for insert with check (
    author = auth.uid() and status = 'pending' and author_name = public.my_username()
  );

  drop policy if exists "delete own uploads" on public.community_questions;
  create policy "delete own uploads" on public.community_questions for delete using (author = auth.uid());

  -- ------------------------------------------------- challenge rules, 2026-11 ---
  -- A challenge is now decided on correct answers; when the challenger ticks
  -- "count time too", the faster player wins a tie on corrects. The limit, if
  -- any, caps the opponent's attempt. Columns are additive so older rows (no
  -- seconds, no correct counts) still read.
  alter table public.challenges
    add column if not exists challenger_correct int,
    add column if not exists opponent_correct int,
    add column if not exists challenger_seconds int,
    add column if not exists opponent_seconds int,
    add column if not exists seconds_limit int,
    add column if not exists by_time boolean not null default false;

  -- ----------------------------------------------------- community question sets ---
  -- One row per uploaded paper instead of one per question: a reader can send a
  -- whole set, mixing Paper 1 (choices, any number from 2 to 6, each its own
  -- text) and Paper 2 (no choices, a model answer worth marks). `questions` is
  -- [{ q, choices?, answer?, model?, marks }]. The old community_questions table
  -- is left in place so earlier single uploads are not lost; nothing reads it now.
  create table if not exists public.community_sets (
    id uuid primary key default gen_random_uuid(),
    author uuid not null references auth.users (id) on delete cascade,
    author_name text not null,
    subject text not null,
    chapter text,
    title text not null check (char_length(title) between 3 and 120),
    paper text not null default 'mixed' check (paper in ('paper1', 'paper2', 'mixed')),
    questions jsonb not null check (jsonb_array_length(questions) between 1 and 40),
    status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
    created_at timestamptz not null default now()
  );

  create index if not exists community_sets_status_idx on public.community_sets (status, created_at desc);

  alter table public.community_sets enable row level security;

  drop policy if exists "read approved or own sets" on public.community_sets;
  create policy "read approved or own sets" on public.community_sets for select using (
    status = 'approved' or author = auth.uid()
  );

  drop policy if exists "upload own sets" on public.community_sets;
  create policy "upload own sets" on public.community_sets for insert with check (
    author = auth.uid() and status = 'pending' and author_name = public.my_username()
  );

  drop policy if exists "delete own sets" on public.community_sets;
  create policy "delete own sets" on public.community_sets for delete using (author = auth.uid());

  -- ----------------------------------------------------------------- admins ---
  -- Moderation is a database fact, never a front-end one. The table is created
  -- with row-level security on and *no* policies, so the API cannot read it at
  -- all; an admin is added from the SQL editor:
  --
  --   insert into public.admins (user_id)
  --   select id from public.profiles where username = 'your-username'
  --   on conflict do nothing;
  --
  -- is_admin() is the only way in, and every write it unlocks is checked again by
  -- the policies below.
  create table if not exists public.admins (
    user_id uuid primary key references auth.users (id) on delete cascade,
    created_at timestamptz not null default now()
  );

  alter table public.admins enable row level security;

  create or replace function public.is_admin()
  returns boolean
  language sql
  stable
  security definer
  set search_path = public
  as $$
    select exists (select 1 from public.admins where user_id = auth.uid());
  $$;

  revoke all on function public.is_admin() from public;
  grant execute on function public.is_admin() to authenticated;

  -- A moderator sees every paper, whatever its status, and can approve, reject or
  -- remove any of them.
  drop policy if exists "admins read all sets" on public.community_sets;
  create policy "admins read all sets" on public.community_sets for select
    using (public.is_admin());

  drop policy if exists "admins review sets" on public.community_sets;
  create policy "admins review sets" on public.community_sets for update
    using (public.is_admin()) with check (public.is_admin());

  drop policy if exists "admins delete any set" on public.community_sets;
  create policy "admins delete any set" on public.community_sets for delete
    using (public.is_admin());

  -- ------------------------------------------------------ community notes, 2026-11 ---
  -- A reader can send a note they wrote themselves (Markdown, LaTeX allowed) for
  -- the same review a paper gets. `body` is the raw Markdown, rendered in the
  -- browser; it is not build HTML. Notes share the five-upload allowance below
  -- with papers, so one account cannot flood the moderation queue.
  create table if not exists public.community_notes (
    id uuid primary key default gen_random_uuid(),
    author uuid not null references auth.users (id) on delete cascade,
    author_name text not null,
    subject text not null,
    chapter text,
    title text not null check (char_length(title) between 3 and 120),
    body text not null check (char_length(body) between 40 and 20000),
    status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
    created_at timestamptz not null default now()
  );

  create index if not exists community_notes_status_idx on public.community_notes (status, created_at desc);

  alter table public.community_notes enable row level security;

  drop policy if exists "read approved or own notes" on public.community_notes;
  create policy "read approved or own notes" on public.community_notes for select using (
    status = 'approved' or author = auth.uid()
  );

  drop policy if exists "upload own notes" on public.community_notes;
  create policy "upload own notes" on public.community_notes for insert with check (
    author = auth.uid() and status = 'pending' and author_name = public.my_username()
  );

  drop policy if exists "delete own notes" on public.community_notes;
  create policy "delete own notes" on public.community_notes for delete using (author = auth.uid());

  drop policy if exists "admins read all notes" on public.community_notes;
  create policy "admins read all notes" on public.community_notes for select
    using (public.is_admin());

  drop policy if exists "admins review notes" on public.community_notes;
  create policy "admins review notes" on public.community_notes for update
    using (public.is_admin()) with check (public.is_admin());

  drop policy if exists "admins delete any note" on public.community_notes;
  create policy "admins delete any note" on public.community_notes for delete
    using (public.is_admin());

  -- --------------------------------------- challenges you create up front, 2026-11 ---
  -- A challenge can now be created before the challenger plays, from the
  -- challenges page. Both correct counts are NULL until that player submits, which
  -- is also how the page knows whose turn it is. `target_marks` is the score the
  -- challenger set as the goal; it is shown on both screens and never decides the
  -- winner.
  alter table public.challenges add column if not exists target_marks int;

  -- ------------------------------------------------------- daily write limits ---
  -- Spam is refused by the database, not by the browser, so a scripted client
  -- cannot skip it. Counting inside the policy would read the table the policy
  -- guards, which Postgres refuses to plan ("infinite recursion detected in
  -- policy"), so the count goes through a security-definer function instead.
  --
  -- Auth endpoints have their own limits, set in Supabase → Authentication →
  -- Rate Limits (sign-ups, sign-ins, token refreshes). Nothing here duplicates
  -- them; these two cover writes to ordinary tables.
  create or replace function public.uploads_today()
  returns int
  language sql
  stable
  security definer
  set search_path = public
  as $$
    select (
      (select count(*) from public.community_sets
        where author = auth.uid() and created_at > now() - interval '24 hours')
      + (select count(*) from public.community_notes
        where author = auth.uid() and created_at > now() - interval '24 hours')
    )::int
  $$;

  create or replace function public.challenges_today()
  returns int
  language sql
  stable
  security definer
  set search_path = public
  as $$
    select count(*)::int from public.challenges
    where challenger = auth.uid() and created_at > now() - interval '24 hours'
  $$;

  revoke all on function public.uploads_today() from public;
  revoke all on function public.challenges_today() from public;
  grant execute on function public.uploads_today() to authenticated;
  grant execute on function public.challenges_today() to authenticated;

  -- Five uploads a day (papers and notes together) and twenty challenges a day,
  -- as separate *restrictive* policies: Postgres ands those with the permissive
  -- ones above, so the existing ownership checks stay exactly as written. Both
  -- numbers are far above what a reader doing the work needs and low enough that
  -- one account cannot flood the moderation queue or someone's challenge list.
  drop policy if exists "five uploads a day" on public.community_sets;
  create policy "five uploads a day" on public.community_sets as restrictive for insert
    with check (public.uploads_today() < 5);

  drop policy if exists "five uploads a day" on public.community_notes;
  create policy "five uploads a day" on public.community_notes as restrictive for insert
    with check (public.uploads_today() < 5);

  drop policy if exists "twenty challenges a day" on public.challenges;
  create policy "twenty challenges a day" on public.challenges as restrictive for insert
    with check (public.challenges_today() < 20);

  -- ------------------------------------------- community explanations, 2026-12 ---
  -- A reader explains a question they have just met: a trial Paper 1 question or a
  -- question inside someone's community paper. `question_key` is the set key plus
  -- the question's position — "trial/<trial id>/paper1/3" or
  -- "community/<set id>/2" — so the thread follows the question itself and not a
  -- row that is renumbered when a paper changes.
  --
  -- Every explanation carries the writer's username, because credit is the point of
  -- the feature. There is no approval step (a sentence under a question is not a
  -- published paper); the daily cap and the admin delete policy keep it usable.
  create table if not exists public.community_explanations (
    id uuid primary key default gen_random_uuid(),
    question_key text not null check (char_length(question_key) between 4 and 200),
    subject text,
    body text not null check (char_length(body) between 20 and 4000),
    author uuid not null references auth.users (id) on delete cascade,
    author_name text not null,
    created_at timestamptz not null default now()
  );

  create index if not exists community_explanations_key_idx
    on public.community_explanations (question_key, created_at desc);

  alter table public.community_explanations enable row level security;

  -- Anyone may read an explanation, including a signed-out visitor: the answer is
  -- already on the page, so the explanation is not a secret.
  drop policy if exists "explanations are public" on public.community_explanations;
  create policy "explanations are public" on public.community_explanations
    for select using (true);

  drop policy if exists "explain as yourself" on public.community_explanations;
  create policy "explain as yourself" on public.community_explanations for insert with check (
    author = auth.uid() and author_name = public.my_username()
  );

  drop policy if exists "delete own explanation" on public.community_explanations;
  create policy "delete own explanation" on public.community_explanations for delete
    using (author = auth.uid());

  drop policy if exists "admins delete any explanation" on public.community_explanations;
  create policy "admins delete any explanation" on public.community_explanations for delete
    using (public.is_admin());

  -- ------------------------------------------------------------------ votes ---
  -- One row per reader per explanation: +1 (helpful) or -1 (not). `voter` defaults
  -- to auth.uid(), so the browser sends a vote and the database decides who cast
  -- it; the policies then stop anyone writing a row in another reader's name.
  -- Tapping the same button again removes the row, which is why "no vote" has no
  -- row of its own.
  create table if not exists public.explanation_votes (
    explanation_id uuid not null references public.community_explanations (id) on delete cascade,
    voter uuid not null default auth.uid() references auth.users (id) on delete cascade,
    value smallint not null check (value in (-1, 1)),
    created_at timestamptz not null default now(),
    primary key (explanation_id, voter)
  );

  alter table public.explanation_votes enable row level security;

  -- A reader sees their own votes only. The counts everyone sees come from the
  -- view below, which publishes totals and never who voted.
  drop policy if exists "read own votes" on public.explanation_votes;
  create policy "read own votes" on public.explanation_votes for select using (voter = auth.uid());

  drop policy if exists "vote as yourself" on public.explanation_votes;
  create policy "vote as yourself" on public.explanation_votes for insert
    with check (voter = auth.uid());

  drop policy if exists "change own vote" on public.explanation_votes;
  create policy "change own vote" on public.explanation_votes for update
    using (voter = auth.uid()) with check (voter = auth.uid());

  drop policy if exists "remove own vote" on public.explanation_votes;
  create policy "remove own vote" on public.explanation_votes for delete using (voter = auth.uid());

  -- Explanations with their totals, in one read. The view is owned by the role
  -- that runs this script, so it may count the vote rows that the policy above
  -- hides from the browser; only the two numbers are exposed.
  create or replace view public.community_explanations_scored as
    select
      e.id,
      e.question_key,
      e.subject,
      e.body,
      e.author_name,
      e.created_at,
      (count(*) filter (where v.value = 1))::int as likes,
      (count(*) filter (where v.value = -1))::int as dislikes
    from public.community_explanations e
    left join public.explanation_votes v on v.explanation_id = e.id
    group by e.id;

  grant select on public.community_explanations_scored to anon, authenticated;

  -- ------------------------------------------------------------ leaderboard ---
  -- Contributions per reader: questions sent in an approved community paper, and
  -- explanations given, with the votes those explanations collected. Points are
  -- computed in the app (3 per explanation, 1 per question, 2 per like, -1 per
  -- dislike) so the formula can change without a migration.
  -- Only approved papers count: work waiting in the moderation queue is not yet a
  -- contribution to anyone else.
  create or replace view public.community_leaderboard as
    select
      p.id as user_id,
      p.username,
      coalesce(s.questions, 0)::int as questions,
      coalesce(x.explanations, 0)::int as explanations,
      coalesce(x.likes, 0)::int as likes,
      coalesce(x.dislikes, 0)::int as dislikes
    from public.profiles p
    left join (
      select author, sum(jsonb_array_length(questions)) as questions
      from public.community_sets
      where status = 'approved'
      group by author
    ) s on s.author = p.id
    left join (
      select
        e.author,
        count(distinct e.id) as explanations,
        count(*) filter (where v.value = 1) as likes,
        count(*) filter (where v.value = -1) as dislikes
      from public.community_explanations e
      left join public.explanation_votes v on v.explanation_id = e.id
      group by e.author
    ) x on x.author = p.id
    where coalesce(s.questions, 0) + coalesce(x.explanations, 0) > 0;

  grant select on public.community_leaderboard to anon, authenticated;

  -- Thirty explanations a day per account. Same shape as the upload limit: the
  -- count runs through a security-definer function because a policy that reads
  -- its own table cannot be planned.
  create or replace function public.explanations_today()
  returns int
  language sql
  stable
  security definer
  set search_path = public
  as $$
    select count(*)::int from public.community_explanations
    where author = auth.uid() and created_at > now() - interval '24 hours'
  $$;

  revoke all on function public.explanations_today() from public;
  grant execute on function public.explanations_today() to authenticated;

  drop policy if exists "thirty explanations a day" on public.community_explanations;
  create policy "thirty explanations a day" on public.community_explanations as restrictive for insert
    with check (public.explanations_today() < 30);
