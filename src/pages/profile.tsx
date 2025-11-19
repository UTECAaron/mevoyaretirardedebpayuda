import { useAuth } from '@/context/auth-context'
import { useNavigate } from 'react-router-dom'
import Card from '@/components/common/card'
import Button from '@/components/common/button'

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-foreground">Mi Perfil</h1>

        <Card>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-2xl font-bold text-primary-foreground">
                {user?.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-foreground">{user?.name}</h2>
                <p className="text-muted-foreground">{user?.email}</p>
              </div>
            </div>
          </div>

          <div className="space-y-4 border-t border-border pt-6">
            <div>
              <p className="text-sm text-muted-foreground">ID de Usuario</p>
              <p className="text-foreground font-mono text-sm break-all">{user?.id}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Miembro desde</p>
              <p className="text-foreground">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString('es-ES') : '-'}</p>
            </div>
          </div>

          <div className="mt-8 flex gap-4">
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              Volver al Dashboard
            </Button>
            <Button variant="destructive" onClick={handleLogout}>
              Cerrar Sesión
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
