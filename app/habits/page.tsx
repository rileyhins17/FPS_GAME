// app/habits/page.tsx
'use client'

import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { CheckCircle, Circle, Plus } from 'lucide-react'

// --- Components ---

function AddHabitForm({ onClose }: { onClose: () => void }) {
    const queryClient = useQueryClient()
    const [name, setName] = useState('')
    const [frequency, setFrequency] = useState('DAILY')

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            await fetch('/api/habits', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['habits'] })
            onClose()
        }
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        mutation.mutate({ name, frequency })
    }

    return (
        <Card className="mb-6">
            <CardHeader><CardTitle>Add Habit</CardTitle></CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <Label>Habit Name</Label>
                        <Input value={name} onChange={e => setName(e.target.value)} required />
                    </div>
                    <div>
                         <Label>Frequency</Label>
                         <select
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            value={frequency}
                            onChange={e => setFrequency(e.target.value)}
                         >
                            <option value="DAILY">Daily</option>
                            <option value="WEEKLY">Weekly</option>
                         </select>
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit">Save</Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}

export default function HabitsPage() {
    const [showAddForm, setShowAddForm] = useState(false)
    const queryClient = useQueryClient()
    const { data: habits, isLoading } = useQuery({
        queryKey: ['habits'],
        queryFn: async () => (await fetch('/api/habits')).json()
    })

    const checkinMutation = useMutation({
        mutationFn: async (habitId: string) => {
             await fetch('/api/habits', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ habitId })
            })
        },
        onSuccess: () => {
             queryClient.invalidateQueries({ queryKey: ['habits'] })
        }
    })

    if (isLoading) return <div>Loading...</div>

    return (
        <div className="space-y-6">
             <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Habits</h1>
                <Button onClick={() => setShowAddForm(!showAddForm)}>
                    <Plus className="mr-2 h-4 w-4" /> Add Habit
                </Button>
            </div>

            {showAddForm && <AddHabitForm onClose={() => setShowAddForm(false)} />}

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {habits?.map((habit: any) => {
                    const isDone = habit.checkins.length > 0
                    return (
                        <Card key={habit.id} className="flex flex-col items-center p-6 space-y-4">
                            <h3 className="font-semibold text-lg">{habit.name}</h3>
                            <button
                                onClick={() => checkinMutation.mutate(habit.id)}
                                disabled={isDone}
                                className="transition-transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isDone ? (
                                    <CheckCircle className="w-16 h-16 text-green-500" />
                                ) : (
                                    <Circle className="w-16 h-16 text-muted-foreground" />
                                )}
                            </button>
                            <span className="text-sm text-muted-foreground">{habit.frequency}</span>
                        </Card>
                    )
                })}
            </div>
        </div>
    )
}
