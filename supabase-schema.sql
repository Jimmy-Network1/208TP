-- Enable RLS on all tables

create table rooms (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users not null,
  name text not null,
  description text,
  cc_coefficient numeric default 1.5,
  tp_coefficient numeric default 2.0,
  rounding_rule text default 'tenth' check (rounding_rule in ('tenth','hundredth','integer')),
  passing_threshold numeric default 50,
  is_locked boolean default false,
  has_sr boolean default false,
  special_rule_25 boolean default false,
  invite_token uuid default gen_random_uuid(),
  invite_expiry timestamptz,
  invite_access_level text default 'stats',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table room_members (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references rooms on delete cascade,
  user_id uuid references auth.users,
  permissions jsonb default '{}',
  created_at timestamptz default now(),
  unique(room_id, user_id)
);

create table students (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references rooms on delete cascade,
  last_name text not null,
  first_name text not null,
  student_id text not null,
  created_at timestamptz default now(),
  unique(room_id, student_id)
);

create table cc_components (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references rooms on delete cascade,
  name text not null,
  weight_percentage numeric not null check (weight_percentage > 0),
  order_index integer not null,
  created_at timestamptz default now()
);

create table tp_components (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references rooms on delete cascade,
  name text not null,
  weight_percentage numeric not null check (weight_percentage > 0),
  order_index integer not null,
  created_at timestamptz default now()
);

create table grades (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students on delete cascade,
  component_id uuid not null,
  component_type text not null check (component_type in ('cc','tp','sn','sr')),
  score numeric,
  attendance text default 'present'
    check (attendance in ('present','absent_justified','absent_unjustified')),
  updated_at timestamptz default now(),
  unique(student_id, component_id)
);

create table bonuses_maluses (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students on delete cascade,
  room_id uuid references rooms on delete cascade,
  value numeric not null,
  reason text not null check (char_length(reason) <= 200),
  created_by uuid references auth.users,
  created_at timestamptz default now()
);

create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references rooms on delete cascade,
  user_id uuid references auth.users,
  action_type text not null,
  entity_type text,
  entity_id uuid,
  old_value jsonb,
  new_value jsonb,
  created_at timestamptz default now()
);

-- RLS Policies

-- ROOMS
alter table rooms enable row level security;
create policy "Owners can do everything on their rooms" on rooms
  for all using (auth.uid() = owner_id);
create policy "Members can view rooms" on rooms
  for select using (
    exists (select 1 from room_members where room_id = rooms.id and user_id = auth.uid())
  );
create policy "Invite token access" on rooms
  for select using (invite_token is not null); -- Simplified for now

-- ROOM MEMBERS
alter table room_members enable row level security;
create policy "Owners can manage members" on room_members
  for all using (
    exists (select 1 from rooms where id = room_id and owner_id = auth.uid())
  );
create policy "Users can see their memberships" on room_members
  for select using (user_id = auth.uid());

-- STUDENTS
alter table students enable row level security;
create policy "Room access for students" on students
  for all using (
    exists (select 1 from rooms where id = room_id and owner_id = auth.uid()) or
    exists (select 1 from room_members where room_id = students.room_id and user_id = auth.uid())
  );

-- GRADES
alter table grades enable row level security;
create policy "Room access for grades" on grades
  for all using (
    exists (
      select 1 from students s
      join rooms r on s.room_id = r.id
      where s.id = grades.student_id and (r.owner_id = auth.uid() or exists (select 1 from room_members rm where rm.room_id = r.id and rm.user_id = auth.uid()))
    )
  );

-- COMPONENTS
alter table cc_components enable row level security;
alter table tp_components enable row level security;
create policy "Room access for cc_components" on cc_components for all using (exists (select 1 from rooms where id = room_id and owner_id = auth.uid()) or exists (select 1 from room_members where room_id = cc_components.room_id and user_id = auth.uid()));
create policy "Room access for tp_components" on tp_components for all using (exists (select 1 from rooms where id = room_id and owner_id = auth.uid()) or exists (select 1 from room_members where room_id = tp_components.room_id and user_id = auth.uid()));

-- BONUSES_MALUSES
alter table bonuses_maluses enable row level security;
create policy "Room access for bonuses" on bonuses_maluses for all using (exists (select 1 from rooms where id = room_id and owner_id = auth.uid()) or exists (select 1 from room_members where room_id = bonuses_maluses.room_id and user_id = auth.uid()));

-- AUDIT LOGS
alter table audit_logs enable row level security;
create policy "Room access for audit" on audit_logs for all using (exists (select 1 from rooms where id = room_id and owner_id = auth.uid()) or exists (select 1 from room_members where room_id = audit_logs.room_id and user_id = auth.uid()));
