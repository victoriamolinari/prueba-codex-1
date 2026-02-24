# 2026 Plan - Web App Fullstack

Aplicación personal para planificación anual 2026 construida con Next.js (App Router), React + TypeScript, TailwindCSS, Prisma y SQLite.

## Stack

- Next.js + React + TypeScript
- TailwindCSS
- Prisma ORM
- SQLite
- API Routes internas de Next.js

## Instalación y ejecución (importante)

> Usar **scripts npm del proyecto** (no `npx prisma ...` directo antes de instalar dependencias).

```bash
npm install
npm run prisma:migrate -- --name init
npm run prisma:seed
npm run dev
```

Abrir en `http://localhost:3000`.

## Setup rápido

```bash
npm install
npm run db:setup
npm run dev
```

## Troubleshooting

### 1) `Need to install prisma@7.x` / warning de engine de Node
Esto pasa cuando corrés `npx prisma ...` sin tener instalado Prisma local del proyecto.

Solución:

```bash
npm install
npm run prisma:migrate -- --name init
```

### 2) `npm ERR! Missing script: "prisma:seed"`
Eso indica que estás ejecutando en una versión vieja del repo o no estás en la carpeta correcta.

Verificá:

```bash
pwd
npm run
```

Deberías ver los scripts `prisma:migrate`, `prisma:seed` y `db:setup`.

### 3) Limpieza completa si algo quedó inconsistente

```bash
rm -rf node_modules package-lock.json
npm install
npm run db:setup
npm run dev
```

## Funcionalidades

- CRUD completo de metas
- CRUD completo de sub-metas
- Filtros por mes, quarter y estado (combinables)
- Dashboard con progreso anual, por quarter y por mes
- Página de detalle por meta con actualización en tiempo real
- Cálculo automático de estado de meta según estado de sub-metas
- Modal de confirmación de eliminación
- Validación básica, estados de loading y error

## Estructura

- `app/` rutas UI y API
- `components/` UI reusable
- `lib/` helpers y utilidades
- `prisma/` schema y seed
