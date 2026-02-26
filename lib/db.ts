import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const dataDir = path.join(process.cwd(), "data");
const dbPath = path.join(dataDir, "plan-2026.db");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbPath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS goals (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    dueDate TEXT,
    month INTEGER NOT NULL,
    quarter TEXT,
    status TEXT NOT NULL,
    statusManual INTEGER NOT NULL DEFAULT 0,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS subgoals (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    status TEXT NOT NULL,
    dueDate TEXT,
    goalId TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL,
    FOREIGN KEY(goalId) REFERENCES goals(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_goals_month ON goals(month);
  CREATE INDEX IF NOT EXISTS idx_goals_quarter ON goals(quarter);
  CREATE INDEX IF NOT EXISTS idx_goals_status ON goals(status);
  CREATE INDEX IF NOT EXISTS idx_subgoals_goalId ON subgoals(goalId);
  CREATE INDEX IF NOT EXISTS idx_subgoals_status ON subgoals(status);
`);

const goalColumns = db.prepare("PRAGMA table_info(goals)").all() as Array<{
  name: string;
}>;

const hasDueDate = goalColumns.some((col) => col.name === "dueDate");
if (!hasDueDate) {
  db.exec("ALTER TABLE goals ADD COLUMN dueDate TEXT");
}

const hasStatusManual = goalColumns.some((col) => col.name === "statusManual");
if (!hasStatusManual) {
  db.exec("ALTER TABLE goals ADD COLUMN statusManual INTEGER NOT NULL DEFAULT 0");
}

const subGoalColumns = db.prepare("PRAGMA table_info(subgoals)").all() as Array<{
  name: string;
}>;
const hasSubGoalDueDate = subGoalColumns.some((col) => col.name === "dueDate");
if (!hasSubGoalDueDate) {
  db.exec("ALTER TABLE subgoals ADD COLUMN dueDate TEXT");
}

export { db };
