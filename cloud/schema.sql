CREATE TABLE IF NOT EXISTS packlist_state (
  owner TEXT PRIMARY KEY,
  state TEXT NOT NULL CHECK(json_valid(state)),
  revision INTEGER NOT NULL,
  updated_at TEXT NOT NULL
);
