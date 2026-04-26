-- ============================================================
-- Questism — Full PostgreSQL Schema
-- Run once: docker exec -i questism_postgres psql -U $POSTGRES_USER -d $POSTGRES_DB < src/db/schema.sql
-- ============================================================

-- 1. users
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT now()
);

-- 2. character_profiles
CREATE TABLE IF NOT EXISTS character_profiles (
  user_id               UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name          VARCHAR(100),
  username              VARCHAR(100) UNIQUE,
  bio                   TEXT,
  level                 INT DEFAULT 1,
  rank                  VARCHAR(10) DEFAULT 'E',
  current_xp            INT DEFAULT 0,
  xp_to_next_level      INT DEFAULT 100,
  arc                   VARCHAR(100),
  avatar_url            TEXT,
  coins                 INT DEFAULT 0,
  login_count           INT DEFAULT 0,
  daily_streak          INT DEFAULT 0,
  daily_tasks_completed INT DEFAULT 0,
  last_check_date       DATE,
  theme                 VARCHAR(20) DEFAULT 'green',
  updated_at            TIMESTAMPTZ DEFAULT now()
);

-- 3. stats
CREATE TABLE IF NOT EXISTS stats (
  user_id   UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  physical  INT DEFAULT 0,
  psyche    INT DEFAULT 0,
  intellect INT DEFAULT 0,
  craft     INT DEFAULT 0,
  spiritual INT DEFAULT 0,
  core      INT DEFAULT 0
);

-- 4. energy
CREATE TABLE IF NOT EXISTS energy (
  user_id       UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  hp            INT DEFAULT 100,
  mood          INT DEFAULT 100,
  concentration INT DEFAULT 0,
  motivation    INT DEFAULT 0
);

-- 5. quests
CREATE TABLE IF NOT EXISTS quests (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title       VARCHAR(255) NOT NULL,
  completed   BOOLEAN DEFAULT false,
  xp_reward   INT DEFAULT 10,
  stat_reward INT DEFAULT 5,
  section     VARCHAR(20) NOT NULL CHECK (section IN ('morning','evening','routine','pending')),
  priority    VARCHAR(20) CHECK (priority IN ('urgent','main','side')),
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- 6. quest_tags
CREATE TABLE IF NOT EXISTS quest_tags (
  id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quest_id UUID NOT NULL REFERENCES quests(id) ON DELETE CASCADE,
  label    VARCHAR(100) NOT NULL,
  stat     VARCHAR(20) NOT NULL CHECK (stat IN ('physical','psyche','intellect','craft','spiritual','core'))
);

-- 7. project_quests
CREATE TABLE IF NOT EXISTS project_quests (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title       VARCHAR(255) NOT NULL,
  sub_stat    VARCHAR(100),
  category    VARCHAR(100),
  progress    INT DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  cover_image TEXT,
  stat_area   VARCHAR(20) CHECK (stat_area IN ('physical','psyche','intellect','craft','spiritual','core')),
  icon        VARCHAR(100),
  description TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- 8. project_tasks
CREATE TABLE IF NOT EXISTS project_tasks (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id  UUID NOT NULL REFERENCES project_quests(id) ON DELETE CASCADE,
  title       VARCHAR(255) NOT NULL,
  completed   BOOLEAN DEFAULT false,
  xp_reward   INT DEFAULT 20,
  stat_reward INT DEFAULT 10,
  deadline    DATE,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- 9. todos
CREATE TABLE IF NOT EXISTS todos (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title       VARCHAR(255) NOT NULL,
  description TEXT,
  completed   BOOLEAN DEFAULT false,
  xp_reward   INT DEFAULT 20,
  coin_reward INT DEFAULT 10,
  deadline    DATE,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- 10. rewards
CREATE TABLE IF NOT EXISTS rewards (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title       VARCHAR(255) NOT NULL,
  description TEXT,
  cost        INT DEFAULT 10,
  icon        VARCHAR(100),
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- 13. activity_log
CREATE TABLE IF NOT EXISTS activity_log (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  year_month CHAR(7) NOT NULL,
  day        INT NOT NULL CHECK (day BETWEEN 1 AND 31),
  xp         INT DEFAULT 0,
  UNIQUE(user_id, year_month, day)
);

-- ============================================================
-- Indexes
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_quests_user_id          ON quests(user_id);
CREATE INDEX IF NOT EXISTS idx_project_quests_user_id  ON project_quests(user_id);
CREATE INDEX IF NOT EXISTS idx_project_tasks_project_id ON project_tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_todos_user_id           ON todos(user_id);
CREATE INDEX IF NOT EXISTS idx_rewards_user_id         ON rewards(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_user_month     ON activity_log(user_id, year_month);

-- ============================================================
-- Helper: auto-update updated_at on character_profiles
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_character_updated_at ON character_profiles;
CREATE TRIGGER trg_character_updated_at
  BEFORE UPDATE ON character_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
