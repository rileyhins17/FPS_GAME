// app/api/finance/holdings/route.ts
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return new NextResponse('Unauthorized', { status: 401 })

    const body = await req.json()
    const { accountId, ticker, name, shares, avgCost, sector } = body

    // Verify account belongs to user
    // @ts-ignore
    const userId = session.user.id
    const account = await prisma.account.findUnique({ where: { id: accountId } })
    if (!account || account.userId !== userId) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    const holding = await prisma.holding.create({
      data: {
        accountId,
        ticker,
        name,
        shares: parseFloat(shares),
        avgCost: parseFloat(avgCost),
        sector
      }
    })

    return NextResponse.json(holding)
}
