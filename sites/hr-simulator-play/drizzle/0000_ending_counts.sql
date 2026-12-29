CREATE TABLE counted_rounds (
  round_id TEXT PRIMARY KEY NOT NULL CHECK (length(round_id) = 32)
) WITHOUT ROWID;
--> statement-breakpoint
CREATE TABLE ending_counts (
  ending_id INTEGER PRIMARY KEY CHECK (ending_id BETWEEN 0 AND 11),
  ending_name TEXT NOT NULL,
  completions INTEGER NOT NULL DEFAULT 0 CHECK (completions >= 0)
);
--> statement-breakpoint
CREATE TABLE player_counts (
  player_id TEXT PRIMARY KEY NOT NULL CHECK (length(player_id) = 32),
  completions INTEGER NOT NULL DEFAULT 0 CHECK (completions >= 0)
) WITHOUT ROWID;
