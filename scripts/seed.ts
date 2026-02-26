import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";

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
    goalId TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL,
    FOREIGN KEY(goalId) REFERENCES goals(id) ON DELETE CASCADE
  );
`);

const now = () => new Date().toISOString();

const goals = [
  {
    title: "Publicar portafolio personal",
    description: "Actualizar diseño y proyectos destacados.",
    dueDate: "2026-02-20",
    month: 2,
    quarter: "Q1",
    subGoals: [
      { title: "Definir estructura", status: "COMPLETED" },
      { title: "Redactar casos", status: "IN_PROGRESS" },
      { title: "Deploy final", status: "NOT_STARTED" },
    ],
  },
  {
    title: "Plan financiero 2026",
    description: "Ajustar presupuesto y hábitos de ahorro.",
    dueDate: "2026-03-10",
    month: 3,
    quarter: "Q1",
    subGoals: [
      { title: "Revisar gastos Q1", status: "COMPLETED" },
      { title: "Definir objetivos", status: "COMPLETED" },
    ],
  },
  {
    title: "Curso de diseño avanzado",
    description: "Completar el programa antes de mitad de año.",
    dueDate: "2026-06-22",
    month: 6,
    quarter: "Q2",
    subGoals: [
      { title: "Módulo 1", status: "COMPLETED" },
      { title: "Módulo 2", status: "IN_PROGRESS" },
      { title: "Proyecto final", status: "NOT_STARTED" },
    ],
  },
  {
    title: "Viaje de reconexión",
    description: "Planificación y reservas.",
    dueDate: "2026-09-15",
    month: 9,
    quarter: "Q3",
    subGoals: [
      { title: "Elegir destino", status: "COMPLETED" },
      { title: "Reservar vuelos", status: "BLOCKED" },
      { title: "Armar itinerario", status: "NOT_STARTED" },
    ],
  },
  {
    title: "Cierre anual con wellness",
    description: "Rutinas consistentes de ejercicio y descanso.",
    dueDate: "2026-11-28",
    month: 11,
    quarter: "Q4",
    subGoals: [
      { title: "Rutina semanal", status: "IN_PROGRESS" },
      { title: "Seguimiento de sueño", status: "NOT_STARTED" },
    ],
  },
];

const computeGoalStatus = (subStatuses: string[]) => {
  if (subStatuses.length === 0) return "NOT_STARTED";
  if (subStatuses.every((s) => s === "COMPLETED")) return "COMPLETED";
  if (subStatuses.some((s) => s === "IN_PROGRESS")) return "IN_PROGRESS";
  if (subStatuses.some((s) => s === "BLOCKED")) return "BLOCKED";
  return "NOT_STARTED";
};

const main = () => {
  db.prepare("DELETE FROM subgoals").run();
  db.prepare("DELETE FROM goals").run();

  for (const goal of goals) {
    const goalId = crypto.randomUUID();
    const createdAt = now();
    const status = computeGoalStatus(goal.subGoals.map((sg) => sg.status));

    db.prepare(
      `INSERT INTO goals (id, title, description, dueDate, month, quarter, status, statusManual, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      goalId,
      goal.title,
      goal.description,
      goal.dueDate ?? null,
      goal.month,
      goal.quarter,
      status,
      0,
      createdAt,
      createdAt
    );

    for (const sub of goal.subGoals) {
      db.prepare(
        `INSERT INTO subgoals (id, title, status, goalId, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).run(crypto.randomUUID(), sub.title, sub.status, goalId, createdAt, createdAt);
    }
  }

  console.log("Seed completado.");
};

main();
