// app/api/study/courses/route.ts
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return new NextResponse('Unauthorized', { status: 401 })
  // @ts-ignore
  const userId = session.user.id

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
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return new NextResponse('Unauthorized', { status: 401 })
    // @ts-ignore
    const userId = session.user.id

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
