# GEN B database model

Each child row references one parent per solid relationship unless marked optional. Amounts use INR paise. See [baseline](../db/001.sql) and [plan migration](../db/002.sql) for composite keys and constraints.

```mermaid
erDiagram
  spending_plans {
    uuid id PK
    uuid user_id FK
    varchar name
    bigint balance
    bigint bills
    bigint reserve
    integer revision
    timestamptz created_at
  }
  users ||--o{ spending_plans : "user_id"
  users {
    uuid id PK
    text email
    text name
    timestamptz created_at
  }
  sessions {
    uuid id PK
    uuid user_id FK
    text token_hash
    timestamptz expires_at
  }
  users ||--o{ sessions : "user_id"
  accounts {
    uuid id PK
    uuid user_id FK
    text name
    bigint opening_paise
  }
  users ||--o{ accounts : "user_id"
  categories {
    uuid id PK
    uuid user_id FK
    text name
  }
  users ||--o{ categories : "user_id"
  transactions {
    uuid id PK
    uuid user_id FK
    uuid account_id FK
    uuid category_id FK
    text kind
    bigint amount
    timestamptz created_at
  }
  users ||--o{ transactions : "user_id"
  accounts ||--o{ transactions : "account_id"
  categories |o--o{ transactions : "category_id"
  subscriptions {
    uuid id PK
    uuid user_id FK
    text name
    bigint amount
    text cadence
    date next_due
  }
  users ||--o{ subscriptions : "user_id"
  bills {
    uuid id PK
    uuid user_id FK
    text name
    uuid subscription_id FK
    bigint amount
    date due_on
  }
  users ||--o{ bills : "user_id"
  subscriptions |o--o{ bills : "subscription_id"
  bill_payments {
    uuid id PK
    uuid user_id FK
    uuid bill_id FK
    uuid transaction_id FK
  }
  users ||--o{ bill_payments : "user_id"
  bills ||--o{ bill_payments : "bill_id"
  transactions ||--o{ bill_payments : "transaction_id"
  reminders {
    uuid id PK
    uuid user_id FK
    uuid bill_id FK
    timestamptz scheduled_at
    timestamptz sent_at
  }
  users ||--o{ reminders : "user_id"
  bills ||--o{ reminders : "bill_id"
  notifications {
    uuid id PK
    uuid user_id FK
    text message
    timestamptz created_at
    timestamptz read_at
  }
  users ||--o{ notifications : "user_id"
  budgets {
    uuid id PK
    uuid user_id FK
    uuid category_id FK
    bigint amount
    date month_start
  }
  users ||--o{ budgets : "user_id"
  categories |o--o{ budgets : "category_id"
  savings_goals {
    uuid id PK
    uuid user_id FK
    text name
    bigint amount
    date target_date
  }
  users ||--o{ savings_goals : "user_id"
  savings_contributions {
    uuid id PK
    uuid user_id FK
    uuid goal_id FK
    bigint amount
    timestamptz created_at
  }
  users ||--o{ savings_contributions : "user_id"
  savings_goals ||--o{ savings_contributions : "goal_id"
  groups {
    uuid id PK
    uuid user_id FK
    text name
  }
  users ||--o{ groups : "user_id"
  group_members {
    uuid id PK
    uuid user_id FK
    uuid group_id FK
  }
  users ||--o{ group_members : "user_id"
  groups ||--o{ group_members : "group_id"
  split_expenses {
    uuid id PK
    uuid group_id FK
    uuid payer_id FK
    text name
    bigint amount
    timestamptz created_at
  }
  groups ||--o{ split_expenses : "group_id"
  group_members ||--o{ split_expenses : "payer_id"
  expense_splits {
    uuid id PK
    uuid group_id FK
    uuid expense_id FK
    uuid participant_id FK
    bigint amount
  }
  split_expenses ||--o{ expense_splits : "expense_id"
  group_members ||--o{ expense_splits : "participant_id"
  settlements {
    uuid id PK
    uuid group_id FK
    uuid sender_id FK
    uuid recipient_id FK
    bigint amount
    timestamptz created_at
  }
  groups ||--o{ settlements : "group_id"
  group_members ||--o{ settlements : "sender_id"
  group_members ||--o{ settlements : "recipient_id"
```
