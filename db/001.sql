BEGIN;

CREATE TABLE users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null check(email=lower(email)),
  name text not null,
  created_at timestamptz not null default now()
);

CREATE TABLE sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  token_hash text unique not null,
  expires_at timestamptz not null,
  unique(user_id,id)
);

CREATE TABLE accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  name text not null,
  opening_paise bigint not null default 0,
  unique(user_id,id)
);

CREATE TABLE categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  name text not null,
  unique(user_id,name),
  unique(user_id,id)
);

CREATE TABLE transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  account_id uuid not null,
  foreign key(user_id,account_id) references accounts(user_id,id),
  category_id uuid,
  foreign key(user_id,category_id) references categories(user_id,id),
  kind text not null check(kind in ('income','expense')),
  amount bigint not null check(amount>0),
  created_at timestamptz not null default now(),
  unique(user_id,id)
);

CREATE TABLE subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  name text not null,
  amount bigint not null check(amount>0),
  cadence text not null check(cadence in ('monthly','yearly')),
  next_due date not null,
  unique(user_id,id)
);

CREATE TABLE bills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  name text not null,
  subscription_id uuid,
  foreign key(user_id,subscription_id) references subscriptions(user_id,id),
  amount bigint not null check(amount>0),
  due_on date not null,
  unique(subscription_id,due_on),
  unique(user_id,id)
);

CREATE TABLE bill_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  bill_id uuid not null,
  foreign key(user_id,bill_id) references bills(user_id,id),
  transaction_id uuid not null,
  foreign key(user_id,transaction_id) references transactions(user_id,id),
  unique(transaction_id),
  unique(user_id,id)
);

CREATE TABLE reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  bill_id uuid not null,
  foreign key(user_id,bill_id) references bills(user_id,id),
  scheduled_at timestamptz not null,
  sent_at timestamptz,
  unique(user_id,id)
);

CREATE TABLE notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  message text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  unique(user_id,id)
);

CREATE TABLE budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  category_id uuid not null,
  foreign key(user_id,category_id) references categories(user_id,id),
  amount bigint not null check(amount>0),
  month_start date not null check(extract(day from month_start)=1),
  unique(user_id,category_id,month_start),
  unique(user_id,id)
);

CREATE TABLE savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  name text not null,
  amount bigint not null check(amount>0),
  target_date date,
  unique(user_id,id)
);

CREATE TABLE savings_contributions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  goal_id uuid not null,
  foreign key(user_id,goal_id) references savings_goals(user_id,id),
  amount bigint not null check(amount>0),
  created_at timestamptz not null default now(),
  unique(user_id,id)
);

CREATE TABLE groups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  name text not null,
  unique(user_id,id)
);

CREATE TABLE group_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  group_id uuid not null references groups(id),
  unique(group_id,user_id),
  unique(user_id,id)
);

CREATE TABLE split_expenses (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references groups(id),
  payer_id uuid not null,
  foreign key(group_id,payer_id) references group_members(group_id,user_id),
  name text not null,
  amount bigint not null check(amount>0),
  created_at timestamptz not null default now(),
  unique(group_id,id)
);

CREATE TABLE expense_splits (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null,
  expense_id uuid not null,
  foreign key(group_id,expense_id) references split_expenses(group_id,id),
  participant_id uuid not null,
  foreign key(group_id,participant_id) references group_members(group_id,user_id),
  amount bigint not null check(amount>0),
  unique(expense_id,participant_id)
);

CREATE TABLE settlements (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references groups(id),
  sender_id uuid not null,
  foreign key(group_id,sender_id) references group_members(group_id,user_id),
  recipient_id uuid not null,
  foreign key(group_id,recipient_id) references group_members(group_id,user_id),
  check(sender_id<>recipient_id),
  amount bigint not null check(amount>0),
  created_at timestamptz not null default now()
);

CREATE INDEX ledger_history ON transactions(user_id,created_at DESC);
CREATE INDEX bills_due ON bills(user_id,due_on);
CREATE INDEX pending_reminders ON reminders(scheduled_at) WHERE sent_at IS NULL;
COMMIT;
