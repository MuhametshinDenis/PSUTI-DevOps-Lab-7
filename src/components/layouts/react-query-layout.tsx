"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ReactNode } from "react"
import { Toaster } from "@/components/ui/toast"

interface ReactQueryLayoutProps {
  children: ReactNode
}

const queryClient = new QueryClient()

function ReactQueryLayout({ children }: ReactQueryLayoutProps) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster />
    </QueryClientProvider>
  )
}

export default ReactQueryLayout
