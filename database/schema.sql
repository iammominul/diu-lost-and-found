-- Tables of DIU Lost and Found (PostgreSQL). Run by database/setup.php.

-- Everything reported as lost or found
CREATE TABLE IF NOT EXISTS items (
    id          SERIAL PRIMARY KEY,
    type        VARCHAR(5)  NOT NULL CHECK (type IN ('lost', 'found')),
    status      VARCHAR(8)  NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'returned')),
    title       VARCHAR(60) NOT NULL,
    category    VARCHAR(30) NOT NULL,
    location    VARCHAR(30) NOT NULL,
    event_date  DATE        NOT NULL,               -- the day it was lost or found
    description VARCHAR(300) NOT NULL,
    photo       TEXT        NOT NULL DEFAULT '',    -- JPEG as text, a path in assets/, or empty
    is_hidden   BOOLEAN     NOT NULL DEFAULT FALSE, -- hidden by the admin
    sender_hash CHAR(64),                           -- scrambled address, for the hourly limit
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Who says a found item is theirs. Deleting an item deletes its claims.
CREATE TABLE IF NOT EXISTS claims (
    id          SERIAL PRIMARY KEY,
    item_id     INTEGER      NOT NULL REFERENCES items (id) ON DELETE CASCADE,
    name        VARCHAR(60)  NOT NULL,
    student_id  VARCHAR(18)  NOT NULL,
    proof       VARCHAR(200) NOT NULL,
    sender_hash CHAR(64),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    UNIQUE (item_id, student_id)
);

CREATE TABLE IF NOT EXISTS admins (
    id            SERIAL PRIMARY KEY,
    username      VARCHAR(30)  NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

-- Logged-in admins (backend/session.php)
CREATE TABLE IF NOT EXISTS sessions (
    id            VARCHAR(128) PRIMARY KEY,
    data          TEXT    NOT NULL,
    last_activity INTEGER NOT NULL
);

-- Wrong passwords, to slow down guessing (backend/limits.php)
CREATE TABLE IF NOT EXISTS login_attempts (
    sender_hash CHAR(64)    NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
