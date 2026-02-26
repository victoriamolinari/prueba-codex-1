# 2026 Plan

Web app de planificación anual 2026 para metas personales. Incluye frontend y backend en Next.js (App Router), TailwindCSS y SQLite usando `better-sqlite3`.

## Stack

- React + TypeScript
- Next.js App Router
- TailwindCSS
- SQLite (`better-sqlite3`)
- API Routes internas de Next.js

## Instalación y ejecución

```bash
npm install
npm run db:seed
npm run dev
```

La base de datos se crea automáticamente en `data/plan-2026.db`.
La app corre en `http://localhost:3000`.

## Estructura principal

- `app/` UI (Dashboard + Detalle de meta) y rutas API
- `lib/` helpers y lógica de negocio
- `scripts/` seed inicial
- `data/` base SQLite local (ignorada por git)

## Scripts útiles

- `npm run db:seed`: carga datos de ejemplo

## Funcionalidades

- CRUD completo de metas y sub-metas
- Filtros combinables por mes, quarter y estado
- Progreso por meta, mes, quarter y total anual
- Confirmación antes de eliminar
- Validación básica y estados de carga
