// app/api/fitness/workouts/route.ts
import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/session-helper'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return new NextResponse('Unauthorized', { status: 401 })
  // @ts-ignore
  const userId = user.id

  const workouts = await prisma.workoutSession.findMany({
    where: { userId },
    orderBy: { date: 'desc' },
    include: {
      sets: {
        include: { exerciseTemplate: true }
      }
    }
  })

  return NextResponse.json(workouts)
}

export async function POST(req: Request) {
  const user = await getSessionUser()
  if (!user) return new NextResponse('Unauthorized', { status: 401 })
  // @ts-ignore
  const userId = user.id

  const body = await req.json()
  const { date, bodyweightKg, notes, sets } = body

  const workout = await prisma.workoutSession.create({
    data: {
      userId,
      date: new Date(date),
      bodyweightKg: bodyweightKg ? parseFloat(bodyweightKg) : null,
      notes,
      sets: {
        create: sets.map((s: any) => ({
          exerciseTemplateId: s.exerciseTemplateId,
          setNumber: s.setNumber,
          weightKg: parseFloat(s.weightKg),
          reps: parseInt(s.reps),
          rpe: s.rpe ? parseFloat(s.rpe) : null,
          isPR: s.isPR || false
        }))
      }
    }
  })

  return NextResponse.json(workout)
}
