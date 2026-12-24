INSERT INTO users(id,email,name)
VALUES ('00000000-0000-4000-8000-000000000001','local@genb.invalid','Local workspace');

CREATE TABLE spending_plans (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id),
  name varchar(48) NOT NULL CHECK(length(trim(name)) > 0),
  balance bigint NOT NULL CHECK(balance BETWEEN 0 AND 999999999999),
  bills bigint NOT NULL CHECK(bills BETWEEN 0 AND 999999999999),
  reserve bigint NOT NULL CHECK(reserve BETWEEN 0 AND 999999999999),
  revision integer NOT NULL DEFAULT 1 CHECK(revision>0),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX plan_history ON spending_plans(user_id,created_at DESC);
