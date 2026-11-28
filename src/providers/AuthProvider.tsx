import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut as fbSignOut,
  updateProfile,
  type User,
} from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { ensureProfile, watchProfile } from '@/services/users'
import type { UserProfile } from '@/types'

interface AuthContextValue {
  user: User | null
  profile: UserProfile | null
  ready: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (name: string, email: string, password: string) => Promise<void>
  signInWithGoogle: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [profileReady, setProfileReady] = useState(false)
  const pendingName = useRef<string | null>(null)

  useEffect(() => {
    let stopProfile: (() => void) | undefined
    const stopAuth = onAuthStateChanged(auth, async (next) => {
      stopProfile?.()
      stopProfile = undefined
      setUser(next)
      setProfile(null)
      setProfileReady(!next)
      setAuthReady(true)
      if (!next) return
      try {
        await ensureProfile(next, pendingName.current ?? undefined)
      } finally {
        pendingName.current = null
      }
      stopProfile = watchProfile(
        next.uid,
        (p) => {
          setProfile(p)
          setProfileReady(true)
        },
        () => setProfileReady(true),
      )
    })
    return () => {
      stopAuth()
      stopProfile?.()
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      ready: authReady && profileReady,
      async signIn(email, password) {
        await signInWithEmailAndPassword(auth, email.trim(), password)
      },
      async signUp(name, email, password) {
        pendingName.current = name.trim()
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
        await updateProfile(cred.user, { displayName: name.trim() })
      },
      async signInWithGoogle() {
        const provider = new GoogleAuthProvider()
        provider.setCustomParameters({ prompt: 'select_account' })
        try {
          await signInWithPopup(auth, provider)
        } catch (error) {
          const code = (error as { code?: string }).code
          if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
            await signInWithRedirect(auth, provider)
            return
          }
          throw error
        }
      },
      async resetPassword(email) {
        await sendPasswordResetEmail(auth, email.trim())
      },
      async signOut() {
        await fbSignOut(auth)
      },
    }),
    [user, profile, authReady, profileReady],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
