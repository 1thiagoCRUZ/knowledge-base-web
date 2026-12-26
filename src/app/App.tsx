import { QueryClientProvider } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { RouterProvider } from 'react-router/dom'
import { Toaster } from '../components/ui/Toaster'
import { Login } from '../features/auth/components/Login'
import { TimerProvider } from '../features/pomodoro/components/TimerProvider'
import { hasSession, setSignOutHandler } from '../lib/http'
import { queryClient } from '../lib/query'
import { router } from './router'
import { SessionContext } from './session'

export function App() {
  const [signedIn, setSignedIn] = useState(hasSession)
  const signOut = () => {
    queryClient.clear()
    setSignedIn(false)
  }
  useEffect(() => setSignOutHandler(signOut), [])
  return (
    <QueryClientProvider client={queryClient}>
      {signedIn ? (
        <SessionContext value={signOut}>
          <TimerProvider>
            <RouterProvider router={router} />
          </TimerProvider>
        </SessionContext>
      ) : (
        <Login onLogin={() => setSignedIn(true)} />
      )}
      <Toaster />
    </QueryClientProvider>
  )
}
