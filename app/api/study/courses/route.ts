// app/api/study/courses/route.ts
import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/session-helper'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return new NextResponse('Unauthorized', { status: 401 })
  // @ts-ignore
  const userId = user.id

  const courses = await prisma.course.findMany({
    where: { userId },
    include: {
      assignments: {
        orderBy: { dueDate: 'asc' }
      }
    }
  })

  return NextResponse.json(courses)
}

export async function POST(req: Request) {
    const user = await getSessionUser()
    if (!user) return new NextResponse('Unauthorized', { status: 401 })
    // @ts-ignore
    const userId = user.id

    const body = await req.json()
    const { name, code, semester } = body

    const course = await prisma.course.create({
      data: {
        userId,
        name,
        code,
        semester
      }
    })

    return NextResponse.json(course)
}
