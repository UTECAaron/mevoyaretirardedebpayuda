import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/auth-context'
import Button from '@/components/common/button'
import Input from '@/components/common/input'
import Card from '@/components/common/card'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register, isLoading, error, clearError } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [formErrors, setFormErrors] = useState<{ name?: string; email?: string; password?: string; confirmPassword?: string }>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormErrors({})
    clearError()

    const errors: typeof formErrors = {}
    if (!name) errors.name = 'Nombre requerido'
    if (!email) errors.email = 'Email requerido'
    if (!password) errors.password = 'Contraseña requerida'
    if (password !== confirmPassword) errors.confirmPassword = 'Las contraseñas no coinciden'
    if (password && password.length < 6) errors.password = 'Mínimo 6 caracteres'

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    try {
      await register(email, password, name)
      navigate('/login')
    } catch {
      // Error is handled by context
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="text-center">
          <h1 className="text-3xl font-bold mb-2 text-primary">TechFlow</h1>
          <p className="text-muted-foreground mb-8">Crea tu cuenta</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Nombre Completo"
              type="text"
              placeholder="Juan Pérez"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={formErrors.name}
            />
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
            <Input
              label="Confirmar Contraseña"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={formErrors.confirmPassword}
            />

            {error && <p className="text-sm text-destructive bg-destructive/10 p-3 rounded">{error}</p>}

            <Button type="submit" variant="primary" size="md" isLoading={isLoading} className="w-full">
              Registrarse
            </Button>
          </form>

          <p className="text-sm text-muted-foreground mt-6">
            ¿Ya tienes cuenta?{' '}
            <button onClick={() => navigate('/login')} className="text-primary hover:underline font-medium">
              Inicia sesión
            </button>
          </p>
        </Card>
      </div>
    </div>
  )
}
