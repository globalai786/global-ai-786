-- GLOBAL AI account and user-data schema.
-- Run once in the Supabase SQL Editor before starting the application.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'GLOBAL AI user' check (char_length(display_name) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default 'New chat' check (char_length(title) <= 160),
  assistant text not null default 'General' check (assistant in ('General', 'Marketing', 'Work', 'Study', 'Personal')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint conversations_id_user_unique unique (id, user_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null default '' check (char_length(content) <= 12000),
  feedback text check (feedback in ('good', 'bad')),
  created_at timestamptz not null default now(),
  constraint messages_id_conversation_unique unique (id, conversation_id),
  constraint messages_user_conversation_fk foreign key (conversation_id, user_id)
    references public.conversations (id, user_id) on delete cascade
);

create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  message_id uuid not null references public.messages (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  storage_path text not null unique,
  original_name text not null check (char_length(original_name) <= 255),
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  file_size bigint not null check (file_size > 0 and file_size <= 8388608),
  created_at timestamptz not null default now(),
  constraint attachments_storage_path_owner check (storage_path like user_id::text || '/%'),
  constraint attachments_message_conversation_fk foreign key (message_id, conversation_id)
    references public.messages (id, conversation_id) on delete cascade,
  constraint attachments_user_conversation_fk foreign key (conversation_id, user_id)
    references public.conversations (id, user_id) on delete cascade
);

create table public.saved_answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  message_id uuid not null references public.messages (id) on delete cascade,
  content text not null check (char_length(content) <= 12000),
  created_at timestamptz not null default now(),
  constraint saved_answers_user_message_unique unique (user_id, message_id),
  constraint saved_answers_user_conversation_fk foreign key (conversation_id, user_id)
    references public.conversations (id, user_id) on delete cascade,
  constraint saved_answers_message_conversation_fk foreign key (message_id, conversation_id)
    references public.messages (id, conversation_id) on delete cascade
);

create index conversations_user_updated_idx on public.conversations (user_id, updated_at desc);
create index messages_conversation_created_idx on public.messages (conversation_id, created_at);
create index messages_user_created_idx on public.messages (user_id, created_at desc);
create index attachments_user_created_idx on public.attachments (user_id, created_at desc);
create index saved_answers_user_created_idx on public.saved_answers (user_id, created_at desc);

create or replace function public.create_global_ai_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    left(coalesce(
      nullif(new.raw_user_meta_data ->> 'display_name', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Guest'
    ), 80)
  );
  return new;
end;
$$;

create trigger on_global_ai_user_created
  after insert on auth.users
  for each row execute procedure public.create_global_ai_profile();

alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.attachments enable row level security;
alter table public.saved_answers enable row level security;

revoke all on public.profiles, public.conversations, public.messages, public.attachments, public.saved_answers from anon, authenticated;
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles, public.conversations, public.messages, public.attachments, public.saved_answers to authenticated;
revoke update on public.messages from authenticated;
grant update (feedback) on public.messages to authenticated;

create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Users can read their own conversations"
  on public.conversations for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can create their own conversations"
  on public.conversations for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users can update their own conversations"
  on public.conversations for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users can delete their own conversations"
  on public.conversations for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can read their own messages"
  on public.messages for select to authenticated
  using (
    (select auth.uid()) = user_id and
    exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = (select auth.uid()))
  );
create policy "Users can add messages to their own conversations"
  on public.messages for insert to authenticated
  with check (
    (select auth.uid()) = user_id and
    exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = (select auth.uid()))
  );
create policy "Users can update their own assistant feedback"
  on public.messages for update to authenticated
  using ((select auth.uid()) = user_id and role = 'assistant')
  with check (
    (select auth.uid()) = user_id and role = 'assistant' and
    exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = (select auth.uid()))
  );
create policy "Users can delete their own messages"
  on public.messages for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can read their own attachment metadata"
  on public.attachments for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can add attachment metadata to their own messages"
  on public.attachments for insert to authenticated
  with check (
    (select auth.uid()) = user_id and
    exists (
      select 1 from public.messages m
      where m.id = message_id and m.conversation_id = conversation_id and m.user_id = (select auth.uid())
    )
  );
create policy "Users can update their own attachment metadata"
  on public.attachments for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users can delete their own attachment metadata"
  on public.attachments for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can read their own saved answers"
  on public.saved_answers for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can save their own assistant answers"
  on public.saved_answers for insert to authenticated
  with check (
    (select auth.uid()) = user_id and
    exists (
      select 1 from public.messages m
      where m.id = message_id and m.conversation_id = conversation_id
        and m.user_id = (select auth.uid()) and m.role = 'assistant'
    )
  );
create policy "Users can delete their own saved answers"
  on public.saved_answers for delete to authenticated
  using ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('chat-images', 'chat-images', false, 8388608, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Users can read images in their own folder"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'chat-images' and
    (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy "Users can upload images in their own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'chat-images' and
    (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy "Users can update images in their own folder"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'chat-images' and
    (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'chat-images' and
    (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy "Users can delete images in their own folder"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'chat-images' and
    (storage.foldername(name))[1] = (select auth.uid())::text
  );
