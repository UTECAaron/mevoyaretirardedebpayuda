import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/auth-context'
import { teamApi } from '@/services/api'
import { TeamMember, Task } from '@/types'
import Card from '@/components/common/card'
import Button from '@/components/common/button'

export default function TeamPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [members, setMembers] = useState<TeamMember[]>([])
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null)
  const [memberTasks, setMemberTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }
    loadMembers()
  }, [token])

  const loadMembers = async () => {
    if (!token) return
    try {
      setIsLoading(true)
      const res = await teamApi.getMembers(token)
      setMembers(res.members)
      if (res.members.length > 0) {
        setSelectedMemberId(res.members[0].id)
        loadMemberTasks(res.members[0].id)
      }
    } catch (err) {
      console.error('Error loading team members:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const loadMemberTasks = async (memberId: string) => {
    if (!token) return
    try {
      const res = await teamApi.getMemberTasks(token, memberId)
      setMemberTasks(res.tasks || [])
    } catch (err) {
      console.error('Error loading member tasks:', err)
    }
  }

  const handleSelectMember = (memberId: string) => {
    setSelectedMemberId(memberId)
    loadMemberTasks(memberId)
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="bg-card border-b border-border p-4 md:p-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl md:text-3xl font-bold text-primary">Equipo</h1>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              Dashboard
            </Button>
            <Button variant="destructive" onClick={() => { logout(); navigate('/login'); }}>
              Salir
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        {isLoading ? (
          <p className="text-muted-foreground text-center py-8">Cargando equipo...</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Members List */}
            <div>
              <h2 className="text-xl font-semibold mb-4 text-foreground">Miembros del Equipo</h2>
              <div className="space-y-2">
                {members.map((member) => (
                  <button
                    key={member.id}
                    onClick={() => handleSelectMember(member.id)}
                    className={`w-full p-4 rounded-lg text-left transition-colors ${
                      selectedMemberId === member.id
                        ? 'bg-primary/20 text-primary border border-primary'
                        : 'bg-card border border-border hover:bg-muted'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center text-sm font-bold">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{member.name}</p>
                        <p className="text-xs text-muted-foreground">{member.email}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Member Details & Tasks */}
            <div className="lg:col-span-2">
              {selectedMemberId && members.find((m) => m.id === selectedMemberId) ? (
                <>
                  <Card className="mb-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center text-xl font-bold">
                        {members.find((m) => m.id === selectedMemberId)?.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h2 className="text-2xl font-semibold text-foreground">
                          {members.find((m) => m.id === selectedMemberId)?.name}
                        </h2>
                        <p className="text-muted-foreground">{members.find((m) => m.id === selectedMemberId)?.email}</p>
                      </div>
                    </div>
                  </Card>

                  <Card>
                    <h3 className="text-lg font-semibold mb-4 text-foreground">Tareas Asignadas</h3>
                    {memberTasks.length > 0 ? (
                      <div className="space-y-3">
                        {memberTasks.map((task) => (
                          <div key={task.id} className="p-3 bg-muted rounded-lg">
                            <div className="flex justify-between items-start gap-2 mb-2">
                              <p className="font-medium text-foreground">{task.title}</p>
                              <span className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${
                                task.status === 'COMPLETED'
                                  ? 'bg-accent/20 text-accent'
                                  : task.status === 'IN_PROGRESS'
                                    ? 'bg-yellow-500/20 text-yellow-500'
                                    : 'bg-primary/20 text-primary'
                              }`}>
                                {task.status}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground">{task.description}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-center py-4">Sin tareas asignadas</p>
                    )}
                  </Card>
                </>
              ) : (
                <Card className="text-center py-8">
                  <p className="text-muted-foreground">Selecciona un miembro del equipo</p>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
