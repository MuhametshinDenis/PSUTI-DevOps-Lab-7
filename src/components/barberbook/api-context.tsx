"use client"

import { useQuery } from "@tanstack/react-query"
import axios from "axios"
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react"
import { createApiClient, type ApiClient } from "@/lib/api/client"
import type { UserResponseDto } from "@/lib/api/types"
import { useSession } from "@/components/barberbook/session"

interface ApiContextValue {
  client: ApiClient
  user: UserResponseDto | null
  userPending: boolean
}

const ApiContext = createContext<ApiContextValue | null>(null)

export function ApiProvider({ children }: { children: ReactNode }) {
  const { apiUrl, token, clearToken } = useSession()
  const client = useMemo(
    () => createApiClient(apiUrl ?? "", token),
    [apiUrl, token]
  )

  const me = useQuery({
    queryKey: ["me", apiUrl, token],
    enabled: Boolean(apiUrl && token),
    retry: false,
    queryFn: () => client.me(),
  })

  useEffect(() => {
    if (!me.isError || !token) {
      return
    }
    if (axios.isAxiosError(me.error) && me.error.response?.status === 401) {
      clearToken()
    }
  }, [me.isError, me.error, token, clearToken])

  const value = useMemo(
    () => ({
      client,
      user: me.data ?? null,
      userPending: Boolean(token) && me.isPending,
    }),
    [client, me.data, me.isPending, token]
  )

  return <ApiContext value={value}>{children}</ApiContext>
}

export function useApi() {
  const value = useContext(ApiContext)
  if (!value) {
    throw new Error("useApi должен вызываться внутри ApiProvider")
  }
  return value
}
