// app/api/fitness/exercises/route.ts
import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/session-helper'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return new NextResponse('Unauthorized', { status: 401 })
  // @ts-ignore
  const userId = user.id

  const exercises = await prisma.exerciseTemplate.findMany({
    where: { userId },
    orderBy: { name: 'asc' }
  })

  return NextResponse.json(exercises)
}

export async function POST(req: Request) {
    const user = await getSessionUser()
    if (!user) return new NextResponse('Unauthorized', { status: 401 })
    // @ts-ignore
    const userId = user.id

    const body = await req.json()
    const { name, muscleGroup, isBodyweight } = body

    const exercise = await prisma.exerciseTemplate.create({
      data: {
        userId,
        name,
        muscleGroup,
        isBodyweight: isBodyweight || false
      }
    })

    return NextResponse.json(exercise)
}
