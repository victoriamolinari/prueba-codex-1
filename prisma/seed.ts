import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.subGoal.deleteMany();
  await prisma.goal.deleteMany();

  await prisma.goal.create({
    data: {
      title: 'Lanzar portfolio profesional',
      description: 'Publicar portfolio y actualizar CV con logros 2026.',
      month: 2,
      quarter: 'Q1',
      status: 'IN_PROGRESS',
      subGoals: {
        create: [
          { title: 'Definir estructura del sitio', status: 'COMPLETED' },
          { title: 'Implementar versión responsive', status: 'IN_PROGRESS' },
          { title: 'Publicar dominio', status: 'NOT_STARTED' }
        ]
      }
    }
  });

  await prisma.goal.create({
    data: {
      title: 'Rutina de salud y bienestar',
      description: 'Consolidar hábitos semanales de ejercicio y descanso.',
      month: 5,
      quarter: 'Q2',
      status: 'BLOCKED',
      subGoals: {
        create: [
          { title: 'Entrenar 4 veces por semana', status: 'IN_PROGRESS' },
          { title: 'Dormir 7+ horas diarias', status: 'BLOCKED' }
        ]
      }
    }
  });

  await prisma.goal.create({
    data: {
      title: 'Completar certificación técnica',
      month: 9,
      quarter: 'Q3',
      status: 'COMPLETED',
      subGoals: {
        create: [
          { title: 'Completar curso oficial', status: 'COMPLETED' },
          { title: 'Aprobar examen final', status: 'COMPLETED' }
        ]
      }
    }
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
