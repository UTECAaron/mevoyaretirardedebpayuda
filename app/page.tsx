'use client'

import { useState } from 'react'
import LoginForm from '@/components/auth/login-form'
import RegisterForm from '@/components/auth/register-form'
import Dashboard from '@/components/dashboard/dashboard'

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  const [token, setToken] = useState<string | null>(null)

  if (isLoggedIn && token) {
    return <Dashboard token={token} onLogout={() => {
      setIsLoggedIn(false)
      setToken(null)
    }} />
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {showRegister ? (
          <RegisterForm 
            onSuccess={() => setShowRegister(false)} 
            onToggle={() => setShowRegister(false)}
          />
        ) : (
          <LoginForm 
            onSuccess={(token) => {
              setToken(token)
              setIsLoggedIn(true)
            }} 
            onToggle={() => setShowRegister(true)}
          />
        )}
      </div>
    </div>
  )
}
