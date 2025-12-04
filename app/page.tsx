// app/page.tsx
'use client'

import React, { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { formatCurrency, formatDate } from '@/lib/utils'
import { CheckCircle, Circle } from 'lucide-react'

async function fetchDashboardData() {
  console.log('Fetching dashboard data...')
  const res = await fetch('/api/dashboard')
  if (!res.ok) {
    console.error('Dashboard fetch failed:', res.status, res.statusText)
    throw new Error('Failed to fetch dashboard')
  }
  return res.json()
}

export default function Dashboard() {
  const { data, isLoading, error } = useQuery({
      queryKey: ['dashboard'],
      queryFn: fetchDashboardData
  })

  useEffect(() => {
    if (error) console.error('Dashboard Query Error:', error)
  }, [error])

  if (isLoading) return <div className="p-8 text-center">Loading dashboard...</div>
  if (error) return <div className="p-8 text-center text-red-500">Error loading dashboard. Check console.</div>

  const { recentWorkouts, totalEquity, upcomingAssignments, habits, interactionLogs } = data

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Portfolio Summary */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Equity</CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-muted-foreground"
            >
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalEquity)}</div>
            <p className="text-xs text-muted-foreground">
              Across all accounts
            </p>
          </CardContent>
        </Card>

        {/* Last Workout */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Workout</CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-muted-foreground"
            >
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </CardHeader>
          <CardContent>
            {recentWorkouts && recentWorkouts[0] ? (
               <>
                 <div className="text-2xl font-bold">{formatDate(recentWorkouts[0].date)}</div>
                 <p className="text-xs text-muted-foreground">
                   {recentWorkouts[0].sets.length} sets logged
                 </p>
               </>
            ) : (
                <div className="text-sm text-muted-foreground">No workouts logged</div>
            )}
          </CardContent>
        </Card>

        {/* Habits */}
        <Card className="col-span-1 md:col-span-2">
             <CardHeader>
                <CardTitle>Today's Habits</CardTitle>
             </CardHeader>
             <CardContent>
                 <div className="flex space-x-4 overflow-x-auto pb-2">
                     {habits && habits.map((habit: any) => {
                         const isDone = habit.checkins.length > 0
                         return (
                             <div key={habit.id} className="flex flex-col items-center space-y-2 min-w-[80px]">
                                 <button
                                    className="rounded-full p-2 hover:bg-accent disabled:opacity-50"
                                    disabled={isDone}
                                    onClick={async () => {
                                        // Quick optimisic update or refresh would be better, but simple fetch for now
                                        await fetch('/api/habits', {
                                            method: 'POST',
                                            headers: {'Content-Type': 'application/json'},
                                            body: JSON.stringify({ habitId: habit.id })
                                        })
                                        // Refetch handled by parent usually, but here we'll just reload page or ignore
                                        window.location.reload()
                                    }}
                                 >
                                     {isDone ? <CheckCircle className="text-green-500 w-8 h-8"/> : <Circle className="text-muted-foreground w-8 h-8"/>}
                                 </button>
                                 <span className="text-xs text-center truncate w-full">{habit.name}</span>
                             </div>
                         )
                     })}
                     {habits && habits.length === 0 && <span className="text-muted-foreground text-sm">No habits set up.</span>}
                 </div>
             </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Upcoming Assignments</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
                 {upcomingAssignments && upcomingAssignments.map((assignment: any) => (
                     <div key={assignment.id} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                         <div>
                             <p className="font-medium">{assignment.title}</p>
                             <p className="text-sm text-muted-foreground">{assignment.course.name}</p>
                         </div>
                         <div className="text-right">
                             <p className="text-sm font-bold">{formatDate(assignment.dueDate)}</p>
                             <span className="text-xs bg-secondary px-2 py-0.5 rounded text-secondary-foreground">{assignment.status}</span>
                         </div>
                     </div>
                 ))}
                 {upcomingAssignments && upcomingAssignments.length === 0 && (
                     <p className="text-muted-foreground">No upcoming assignments.</p>
                 )}
             </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Interactions</CardTitle>
            <CardDescription>Stay connected</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
                {interactionLogs && interactionLogs.map((log: any) => (
                    <div key={log.id} className="flex items-center">
                        <div className="ml-4 space-y-1">
                            <p className="text-sm font-medium leading-none">{log.person.name}</p>
                            <p className="text-sm text-muted-foreground">
                                {log.type} &bull; {formatDate(log.date)}
                            </p>
                        </div>
                        <div className="ml-auto font-medium">
                            {log.rating}/10
                        </div>
                    </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
