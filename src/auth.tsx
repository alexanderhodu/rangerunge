import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { api } from './lib/api'
import type { Profile } from './lib/types'

interface Ctx {
  userId: string | null
  ready: boolean
  profiles: Profile[]
  me: Profile | undefined
  partner: Profile | undefined
  profileOf: (id: string) => Profile | undefined
  refreshProfiles: () => Promise<void>
}

const AuthCtx = createContext<Ctx>(null as unknown as Ctx)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [profiles, setProfiles] = useState<Profile[]>([])

  const refreshProfiles = useCallback(async () => {
    setProfiles(await api.listProfiles())
  }, [])

  useEffect(() => {
    api.getUserId().then((id) => {
      setUserId(id)
      setReady(true)
    })
    return api.onAuthChange(setUserId)
  }, [])

  useEffect(() => {
    if (userId) refreshProfiles().catch(() => setProfiles([]))
    else setProfiles([])
  }, [userId, refreshProfiles])

  const me = profiles.find((p) => p.id === userId)
  const partner = profiles.find((p) => p.id !== userId)
  const profileOf = useCallback((id: string) => profiles.find((p) => p.id === id), [profiles])

  return (
    <AuthCtx.Provider value={{ userId, ready, profiles, me, partner, profileOf, refreshProfiles }}>
      {children}
    </AuthCtx.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthCtx)
