// app/api/fitness/exercises/route.ts
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return new NextResponse('Unauthorized', { status: 401 })
  // @ts-ignore
  const userId = session.user.id

  const exercises = await prisma.exerciseTemplate.findMany({
    where: { userId },
    orderBy: { name: 'asc' }
  })

  return NextResponse.json(exercises)
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return new NextResponse('Unauthorized', { status: 401 })
    // @ts-ignore
    const userId = session.user.id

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
