import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/auth-context'
import Button from '@/components/common/button'
import Input from '@/components/common/input'
import Card from '@/components/common/card'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, isLoading, error, clearError } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formErrors, setFormErrors] = useState<{ email?: string; password?: string }>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormErrors({})
    clearError()

    if (!email) setFormErrors((p) => ({ ...p, email: 'Email requerido' }))
    if (!password) setFormErrors((p) => ({ ...p, password: 'Contraseña requerida' }))
    if (!email || !password) return

    try {
      await login(email, password)
      navigate('/dashboard')
    } catch {
      // Error is handled by context
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="text-center">
          <h1 className="text-3xl font-bold mb-2 text-primary">TechFlow</h1>
          <p className="text-muted-foreground mb-8">Gestión de proyectos y tareas</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={formErrors.email}
            />
            <Input
              label="Contraseña"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={formErrors.password}
            />

            {error && <p className="text-sm text-destructive bg-destructive/10 p-3 rounded">{error}</p>}

            <Button type="submit" variant="primary" size="md" isLoading={isLoading} className="w-full">
              Iniciar Sesión
            </Button>
          </form>

          <p className="text-sm text-muted-foreground mt-6">
            ¿No tienes cuenta?{' '}
            <button onClick={() => navigate('/register')} className="text-primary hover:underline font-medium">
              Regístrate
            </button>
          </p>
        </Card>
      </div>
    </div>
  )
}
