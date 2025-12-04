// app/api/projects/route.ts
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return new NextResponse('Unauthorized', { status: 401 })
  // @ts-ignore
  const userId = session.user.id

  const projects = await prisma.projectIdea.findMany({
    where: { userId },
    include: {
      tasks: {
        orderBy: { order: 'asc' }
      }
    }
  })

  return NextResponse.json(projects)
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return new NextResponse('Unauthorized', { status: 401 })
    // @ts-ignore
    const userId = session.user.id

    const body = await req.json()

    if (body.title && !body.projectIdeaId) {
        // Create Project
        const project = await prisma.projectIdea.create({
            data: {
                userId,
                title: body.title,
                description: body.description,
                status: body.status || 'IDEA'
            }
        })
        return NextResponse.json(project)
    } else if (body.projectIdeaId) {
        // Create Task
        const task = await prisma.projectTask.create({
            data: {
                projectIdeaId: body.projectIdeaId,
                title: body.title,
                status: 'TODO'
            }
        })
        return NextResponse.json(task)
    } else if (body.taskId && body.status) {
        // Update Task Status
        const task = await prisma.projectTask.update({
            where: { id: body.taskId },
            data: { status: body.status }
        })
        return NextResponse.json(task)
    }

    return new NextResponse('Bad Request', { status: 400 })
}

export async function PUT(req: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return new NextResponse('Unauthorized', { status: 401 })

    const body = await req.json()
    // Move project status
    if (body.projectId && body.status) {
         const project = await prisma.projectIdea.update({
             where: { id: body.projectId },
             data: { status: body.status }
         })
         return NextResponse.json(project)
    }
    return new NextResponse('Bad Request', { status: 400 })
}
