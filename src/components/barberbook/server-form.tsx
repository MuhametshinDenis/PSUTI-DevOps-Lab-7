"use client"

import { useState, type FormEvent } from "react"
import { ServerIcon } from "lucide-react"
import { toast } from "@/components/ui/toast"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { createApiClient } from "@/lib/api/client"
import { readErrorMessage } from "@/lib/api/errors"
import { normalizeApiUrl } from "@/lib/api/settings"
import { useSession } from "@/components/barberbook/session"

export function ServerForm({
  title = "Адрес API",
  description = "Укажите сервер BarberBook. Адрес сохранится в этом браузере.",
  submitLabel = "Подключить",
  onConnected,
}: {
  title?: string
  description?: string
  submitLabel?: string
  onConnected?: () => void
}) {
  const { apiUrl, saveApiUrl } = useSession()
  const [value, setValue] = useState(apiUrl ?? "http://localhost:8000")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setPending(true)
    try {
      const origin = normalizeApiUrl(value)
      const health = await createApiClient(origin, null).health()
      if (health.status !== "ok") {
        throw new Error("Сервер ответил, но это не BarberBook API")
      }
      saveApiUrl(origin)
      toast.add({ title: "Сервер подключён", type: "success" })
      onConnected?.()
    } catch (caught) {
      setError(readErrorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <form onSubmit={onSubmit}>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={error ? true : undefined}>
              <FieldLabel htmlFor="api-url">Базовый URL</FieldLabel>
              <Input
                id="api-url"
                name="apiUrl"
                type="url"
                inputMode="url"
                autoComplete="url"
                placeholder="http://localhost:8000"
                value={value}
                aria-invalid={error ? true : undefined}
                onChange={(event) => setValue(event.target.value)}
                required
              />
              <FieldDescription>
                Проверяется запросом GET /v1/health. Путь в адресе не
                сохраняется, нужен только origin.
              </FieldDescription>
              {error ? <FieldError>{error}</FieldError> : null}
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={pending}>
            {pending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <ServerIcon data-icon="inline-start" />
            )}
            {pending ? "Проверка…" : submitLabel}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}

export function ServerGate({ children }: { children: React.ReactNode }) {
  const { ready, apiUrl } = useSession()

  if (!ready) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>BarberBook</CardTitle>
          <CardDescription>Загрузка сохранённого адреса…</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (!apiUrl) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
        <Alert>
          <AlertTitle>Сервер не выбран</AlertTitle>
          <AlertDescription>
            Клиент ходит в API напрямую из браузера. Адрес хранится в
            localStorage и восстанавливается после перезагрузки.
          </AlertDescription>
        </Alert>
        <ServerForm />
      </div>
    )
  }

  return children
}
