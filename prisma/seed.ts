// prisma/seed.ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const email = 'demo@example.com'

  // Cleanup existing data
  // We can't really do this easily without cascade deletes or knowing the order
  // But since it's dev, we can just hope it's clean or upsert.
  // Actually, let's delete the user if exists
  await prisma.user.deleteMany({ where: { email } })

  const user = await prisma.user.create({
    data: {
      email,
      name: 'Riley',
    },
  })

  console.log('Created user:', user.id)

  // 1. Fitness
  const benchPress = await prisma.exerciseTemplate.create({
    data: {
      userId: user.id,
      name: 'Barbell Bench Press',
      muscleGroup: 'CHEST',
    },
  })

  const pullUps = await prisma.exerciseTemplate.create({
    data: {
      userId: user.id,
      name: 'Pull Up',
      muscleGroup: 'BACK',
      isBodyweight: true,
    },
  })

  const workout = await prisma.workoutSession.create({
    data: {
      userId: user.id,
      date: new Date(),
      bodyweightKg: 80.5,
      notes: 'Great session, felt strong.',
    },
  })

  await prisma.exerciseSet.create({
    data: {
      workoutSessionId: workout.id,
      exerciseTemplateId: benchPress.id,
      setNumber: 1,
      weightKg: 80,
      reps: 8,
      rpe: 8,
    },
  })

  await prisma.exerciseSet.create({
    data: {
      workoutSessionId: workout.id,
      exerciseTemplateId: pullUps.id,
      setNumber: 1,
      weightKg: 0,
      reps: 12,
      rpe: 9,
    },
  })

  console.log('Seeded Fitness module')

  // 2. Finance
  const tfsa = await prisma.account.create({
    data: {
      userId: user.id,
      name: 'TFSA - Questrade',
      currency: 'CAD',
    },
  })

  const holding = await prisma.holding.create({
    data: {
      accountId: tfsa.id,
      ticker: 'VFV.TO',
      name: 'S&P 500 ETF',
      shares: 50,
      avgCost: 98.50,
      sector: 'Core ETFs',
    },
  })

  await prisma.priceSnapshot.create({
    data: {
      holdingId: holding.id,
      date: new Date(),
      price: 115.20,
      source: 'manual',
    },
  })

  console.log('Seeded Finance module')

  // 3. Study
  const course = await prisma.course.create({
    data: {
      userId: user.id,
      name: 'Advanced Algorithms',
      code: 'CS300',
      semester: 'W2024',
    },
  })

  await prisma.assignment.create({
    data: {
      courseId: course.id,
      title: 'Graph Theory Project',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
      weightPercentage: 20,
      status: 'TODO',
    },
  })

  console.log('Seeded Study module')

  // 4. Habits
  const habit = await prisma.habit.create({
    data: {
      userId: user.id,
      name: 'Read 30 mins',
      frequency: 'DAILY',
    },
  })

  await prisma.habitCheckin.create({
    data: {
      habitId: habit.id,
      date: new Date(),
      value: 1,
    },
  })

  console.log('Seeded Habits module')

  // 5. Relationships
  const gf = await prisma.person.create({
    data: {
      userId: user.id,
      name: 'Jessica',
      relation: 'girlfriend',
    },
  })

  await prisma.interactionLog.create({
    data: {
      personId: gf.id,
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      type: 'DATE',
      summary: 'Dinner at Italian place',
      rating: 9,
    },
  })

  console.log('Seeded Relationships module')

  // 6. Automation
  const project = await prisma.projectIdea.create({
    data: {
      userId: user.id,
      title: 'Home Assistant Setup',
      description: 'Migrate everything to HA Yellow',
      status: 'IN_PROGRESS',
      tags: 'smart-home,pi',
    },
  })

  await prisma.projectTask.create({
    data: {
      projectIdeaId: project.id,
      title: 'Flash SD card',
      status: 'DONE',
      order: 0,
    },
  })

    await prisma.projectTask.create({
    data: {
      projectIdeaId: project.id,
      title: 'Connect Zigbee dongle',
      status: 'TODO',
      order: 1,
    },
  })

  console.log('Seeded Automation module')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
