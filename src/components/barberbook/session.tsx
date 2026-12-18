"use client"

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import {
  clearStoredAccessToken,
  clearStoredApiUrl,
  normalizeApiUrl,
  readStoredAccessToken,
  readStoredApiUrl,
  subscribeSettings,
  writeStoredAccessToken,
  writeStoredApiUrl,
} from "@/lib/api/settings"

interface SessionValue {
  ready: boolean
  apiUrl: string | null
  token: string | null
  saveApiUrl: (value: string) => string
  clearApiUrl: () => void
  saveToken: (token: string) => void
  clearToken: () => void
}

const SessionContext = createContext<SessionValue | null>(null)

function clientReady() {
  return true
}

function serverReady() {
  return false
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const ready = useSyncExternalStore(
    subscribeSettings,
    clientReady,
    serverReady
  )
  const apiUrl = useSyncExternalStore(
    subscribeSettings,
    readStoredApiUrl,
    () => null
  )
  const token = useSyncExternalStore(
    subscribeSettings,
    readStoredAccessToken,
    () => null
  )

  const saveApiUrl = useCallback((value: string) => {
    const origin = normalizeApiUrl(value)
    const current = readStoredApiUrl()
    writeStoredApiUrl(origin)
    if (origin !== current) {
      clearStoredAccessToken()
    }
    return origin
  }, [])

  const clearApiUrl = useCallback(() => {
    clearStoredApiUrl()
    clearStoredAccessToken()
  }, [])

  const saveToken = useCallback((next: string) => {
    writeStoredAccessToken(next)
  }, [])

  const clearToken = useCallback(() => {
    clearStoredAccessToken()
  }, [])

  const value = useMemo(
    () => ({
      ready,
      apiUrl,
      token,
      saveApiUrl,
      clearApiUrl,
      saveToken,
      clearToken,
    }),
    [ready, apiUrl, token, saveApiUrl, clearApiUrl, saveToken, clearToken]
  )

  return <SessionContext value={value}>{children}</SessionContext>
}

export function useSession() {
  const value = useContext(SessionContext)
  if (!value) {
    throw new Error("useSession должен вызываться внутри SessionProvider")
  }
  return value
}
