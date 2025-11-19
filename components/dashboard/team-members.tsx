'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

interface TeamMember {
  id: number
  name: string
  email: string
}

interface TeamMembersProps {
  token: string
}

export default function TeamMembers({ token }: TeamMembersProps) {
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const response = await fetch(`${API_URL}/v1/team/members`, {
          headers: { 'Authorization': `Bearer ${token}` },
        })
        
        if (response.ok) {
          const data = await response.json()
          setMembers(data.members)
        }
      } catch (err) {
        console.error('Failed to fetch team members:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchMembers()
  }, [token])

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-primary">Team Members</h2>

      {loading ? (
        <p className="text-muted-foreground">Loading team members...</p>
      ) : members.length === 0 ? (
        <Card className="border-border bg-card">
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No team members yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((member) => (
            <Card key={member.id} className="border-border bg-card">
              <CardContent className="p-4">
                <h3 className="font-semibold text-foreground">{member.name}</h3>
                <p className="text-sm text-muted-foreground">{member.email}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
