// app/fitness/page.tsx
'use client'

import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { formatDate } from '@/lib/utils'
import { Plus } from 'lucide-react'
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts'
import { calculate1RM } from '@/lib/fitness'

// --- Components ---

function WorkoutForm({ onClose }: { onClose: () => void }) {
    const queryClient = useQueryClient()
    const [date, setDate] = useState(new Date().toISOString().split('T')[0])
    const [bodyweight, setBodyweight] = useState('')
    const [notes, setNotes] = useState('')
    const [sets, setSets] = useState<any[]>([])

    // Exercise Templates
    const { data: exercises } = useQuery({
        queryKey: ['exercises'],
        queryFn: async () => (await fetch('/api/fitness/exercises')).json()
    })

    const addSet = () => {
        setSets([...sets, { exerciseTemplateId: exercises?.[0]?.id || '', setNumber: 1, weightKg: 0, reps: 0, rpe: 0 }])
    }

    const updateSet = (index: number, field: string, value: any) => {
        const newSets = [...sets]
        newSets[index][field] = value
        setSets(newSets)
    }

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            await fetch('/api/fitness/workouts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['workouts'] })
            onClose()
        }
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        mutation.mutate({
            date,
            bodyweightKg: bodyweight,
            notes,
            sets
        })
    }

    return (
        <Card className="mb-6">
            <CardHeader><CardTitle>Log Workout</CardTitle></CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label>Date</Label>
                            <Input type="date" value={date} onChange={e => setDate(e.target.value)} required />
                        </div>
                        <div>
                            <Label>Bodyweight (kg)</Label>
                            <Input type="number" step="0.1" value={bodyweight} onChange={e => setBodyweight(e.target.value)} />
                        </div>
                    </div>
                    <div>
                        <Label>Notes</Label>
                        <Input value={notes} onChange={e => setNotes(e.target.value)} />
                    </div>

                    <div className="space-y-2">
                        <Label>Sets</Label>
                        {sets.map((set, i) => (
                            <div key={i} className="flex gap-2 items-end">
                                <div className="flex-1">
                                    <Label className="text-xs">Exercise</Label>
                                    <select
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        value={set.exerciseTemplateId}
                                        onChange={e => updateSet(i, 'exerciseTemplateId', e.target.value)}
                                    >
                                        {exercises?.map((ex: any) => (
                                            <option key={ex.id} value={ex.id}>{ex.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="w-20">
                                    <Label className="text-xs">Kg</Label>
                                    <Input type="number" value={set.weightKg} onChange={e => updateSet(i, 'weightKg', e.target.value)} />
                                </div>
                                <div className="w-20">
                                    <Label className="text-xs">Reps</Label>
                                    <Input type="number" value={set.reps} onChange={e => updateSet(i, 'reps', e.target.value)} />
                                </div>
                                <div className="w-20">
                                    <Label className="text-xs">RPE</Label>
                                    <Input type="number" value={set.rpe} onChange={e => updateSet(i, 'rpe', e.target.value)} />
                                </div>
                            </div>
                        ))}
                        <Button type="button" variant="outline" size="sm" onClick={addSet}>Add Set</Button>
                    </div>

                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit">Save Log</Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}

export default function FitnessPage() {
    const [showLogForm, setShowLogForm] = useState(false)
    const { data: workouts, isLoading } = useQuery({
        queryKey: ['workouts'],
        queryFn: async () => (await fetch('/api/fitness/workouts')).json()
    })

    // Process data for charts (1RM for Bench Press)
    // In a real app, user selects exercise. Here we hardcode finding "Bench Press"
    const benchData = workouts?.filter((w: any) =>
        w.sets.some((s: any) => s.exerciseTemplate.name.toLowerCase().includes('bench'))
    ).map((w: any) => {
        const bestSet = w.sets
            .filter((s: any) => s.exerciseTemplate.name.toLowerCase().includes('bench'))
            .reduce((max: any, curr: any) => {
                const est1RM = calculate1RM(curr.weightKg, curr.reps)
                return (!max || est1RM > max.est1RM) ? { ...curr, est1RM } : max
            }, null)

        return {
            date: new Date(w.date).toLocaleDateString(),
            est1RM: bestSet ? bestSet.est1RM : 0
        }
    }).reverse() || []

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Fitness</h1>
                <Button onClick={() => setShowLogForm(!showLogForm)}>
                    <Plus className="mr-2 h-4 w-4" /> Log Workout
                </Button>
            </div>

            {showLogForm && <WorkoutForm onClose={() => setShowLogForm(false)} />}

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader><CardTitle>Bench Press 1RM Est.</CardTitle></CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={benchData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Line type="monotone" dataKey="est1RM" stroke="#8884d8" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader><CardTitle>Recent History</CardTitle></CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {isLoading ? <div>Loading...</div> : workouts?.slice(0, 5).map((w: any) => (
                                <div key={w.id} className="border-b pb-2">
                                    <div className="flex justify-between font-medium">
                                        <span>{formatDate(w.date)}</span>
                                        <span className="text-muted-foreground text-sm">{w.bodyweightKg ? `${w.bodyweightKg}kg BW` : ''}</span>
                                    </div>
                                    <div className="text-sm text-muted-foreground mt-1">
                                        {w.sets.length} sets completed.
                                        {w.sets.map((s: any) => s.exerciseTemplate.name).filter((v: any, i: any, a: any) => a.indexOf(v) === i).join(', ')}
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
