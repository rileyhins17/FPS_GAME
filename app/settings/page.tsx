// app/settings/page.tsx
'use client'

import React from 'react'
import { useSession, signOut } from 'next-auth/react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Label } from '@/components/ui/Label'

export default function SettingsPage() {
  const { data: session } = useSession()

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Settings</h1>

      <Card>
          <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>Manage your user account</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                  <div>
                      <Label>Name</Label>
                      <div className="p-2 border rounded bg-muted">{session?.user?.name}</div>
                  </div>
                  <div>
                      <Label>Email</Label>
                      <div className="p-2 border rounded bg-muted">{session?.user?.email}</div>
                  </div>
              </div>
              <div className="pt-4">
                  <Button variant="destructive" onClick={() => signOut()}>Sign Out</Button>
              </div>
          </CardContent>
      </Card>

      <Card>
          <CardHeader>
              <CardTitle>Appearance</CardTitle>
          </CardHeader>
          <CardContent>
              <p className="text-sm text-muted-foreground">Dark mode is enabled by default.</p>
          </CardContent>
      </Card>
    </div>
  )
}
