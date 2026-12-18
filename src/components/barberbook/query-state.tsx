"use client"

import type { ReactNode } from "react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { readErrorMessage } from "@/lib/api/errors"

export function QueryState({
  pending,
  error,
  empty,
  isEmpty,
  children,
}: {
  pending: boolean
  error: unknown
  empty: ReactNode
  isEmpty: boolean
  children: ReactNode
}) {
  if (pending) {
    return (
      <div className="flex flex-col gap-2">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Не удалось загрузить данные</AlertTitle>
        <AlertDescription>{readErrorMessage(error)}</AlertDescription>
      </Alert>
    )
  }

  if (isEmpty) {
    return empty
  }

  return children
}
