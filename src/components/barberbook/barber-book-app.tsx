"use client"

import { useState, type FormEvent } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { LogOutIcon, PlusIcon } from "lucide-react"
import { ApiProvider, useApi } from "@/components/barberbook/api-context"
import { QueryState } from "@/components/barberbook/query-state"
import { ServerForm, ServerGate } from "@/components/barberbook/server-form"
import { SessionProvider, useSession } from "@/components/barberbook/session"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { readErrorMessage } from "@/lib/api/errors"
import {
  ROLE_LABEL,
  STATUS_LABEL,
  WEEKDAY_LABEL,
  formatMoney,
  formatUtc,
  personName,
} from "@/lib/api/labels"
import type { AppointmentStatus, UserRole } from "@/lib/api/types"

const STATUS_ITEMS: { label: string; value: AppointmentStatus | "ALL" }[] = [
  { label: "Все", value: "ALL" },
  { label: STATUS_LABEL.PENDING, value: "PENDING" },
  { label: STATUS_LABEL.CONFIRMED, value: "CONFIRMED" },
  { label: STATUS_LABEL.CANCELLED, value: "CANCELLED" },
  { label: STATUS_LABEL.COMPLETED, value: "COMPLETED" },
]

function nextStatuses(status: AppointmentStatus, role: UserRole) {
  if (status === "PENDING") {
    return role === "CLIENT"
      ? (["CANCELLED"] as const)
      : (["CONFIRMED", "CANCELLED"] as const)
  }
  if (status === "CONFIRMED") {
    return role === "CLIENT"
      ? (["CANCELLED"] as const)
      : (["COMPLETED", "CANCELLED"] as const)
  }
  return [] as const
}

export function BarberBookApp() {
  return (
    <SessionProvider>
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4">
        <ServerGate>
          <ApiProvider>
            <Workspace />
          </ApiProvider>
        </ServerGate>
      </main>
    </SessionProvider>
  )
}

function Workspace() {
  const { apiUrl, token, clearApiUrl, clearToken } = useSession()
  const { user, userPending } = useApi()
  const queryClient = useQueryClient()
  const [serverOpen, setServerOpen] = useState(false)

  function logout() {
    clearToken()
    queryClient.removeQueries({ queryKey: ["me"] })
    queryClient.removeQueries({ queryKey: ["appointments"] })
    toast.add({ title: "Вы вышли", type: "info" })
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold">BarberBook</h1>
            <p className="text-sm text-muted-foreground">Запись к мастерам</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{apiUrl}</Badge>
            <Dialog open={serverOpen} onOpenChange={setServerOpen}>
              <DialogTrigger render={<Button variant="outline" />}>
                Сменить адрес
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Адрес API</DialogTitle>
                  <DialogDescription>
                    Новый адрес заменит сохранённый. Токен входа сбросится.
                  </DialogDescription>
                </DialogHeader>
                <ServerForm
                  title="Проверка"
                  description="GET /v1/health должен вернуть status: ok."
                  submitLabel="Сохранить"
                  onConnected={() => setServerOpen(false)}
                />
              </DialogContent>
            </Dialog>
            <Button variant="ghost" onClick={clearApiUrl}>
              Сбросить
            </Button>
            {token ? (
              <Button variant="outline" onClick={logout}>
                <LogOutIcon data-icon="inline-start" />
                Выйти
              </Button>
            ) : null}
          </div>
        </div>
        {user ? (
          <p className="text-sm text-muted-foreground">
            {personName(user.firstName, user.lastName)} · {user.email} ·{" "}
            {ROLE_LABEL[user.role]}
          </p>
        ) : userPending ? (
          <Spinner />
        ) : null}
        <Separator />
      </header>

      <Tabs defaultValue="services">
        <TabsList>
          <TabsTrigger value="services">Услуги</TabsTrigger>
          <TabsTrigger value="barbers">Мастера</TabsTrigger>
          <TabsTrigger value="appointments">Записи</TabsTrigger>
          <TabsTrigger value="account">Аккаунт</TabsTrigger>
        </TabsList>
        <TabsContent value="services">
          <ServicesPanel />
        </TabsContent>
        <TabsContent value="barbers">
          <BarbersPanel />
        </TabsContent>
        <TabsContent value="appointments">
          <AppointmentsPanel />
        </TabsContent>
        <TabsContent value="account">
          <AccountPanel />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function ServicesPanel() {
  const { apiUrl, token } = useSession()
  const { client, user } = useApi()
  const queryClient = useQueryClient()
  const services = useQuery({
    queryKey: ["services", apiUrl, token],
    queryFn: () => client.listServices(),
  })
  const update = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      client.updateService(id, { isActive }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["services"] })
    },
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Услуги</CardTitle>
        <CardDescription>
          Без входа видны только активные. Администратор видит и скрытые.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {user?.role === "ADMIN" ? <CreateServiceForm /> : null}
        <QueryState
          pending={services.isPending}
          error={services.error}
          isEmpty={(services.data?.length ?? 0) === 0}
          empty={
            <Empty>
              <EmptyHeader>
                <EmptyTitle>Услуг нет</EmptyTitle>
                <EmptyDescription>
                  Когда администратор добавит услугу, она появится здесь.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          }
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Название</TableHead>
                <TableHead>Длительность</TableHead>
                <TableHead>Цена</TableHead>
                <TableHead>Статус</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.data?.map((service) => (
                <TableRow key={service.id}>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span>{service.name}</span>
                      {service.description ? (
                        <span className="text-muted-foreground">
                          {service.description}
                        </span>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell>{service.durationMinutes} мин</TableCell>
                  <TableCell>{formatMoney(service.price)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={service.isActive ? "secondary" : "outline"}
                      >
                        {service.isActive ? "Активна" : "Скрыта"}
                      </Badge>
                      {user?.role === "ADMIN" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={update.isPending}
                          onClick={() =>
                            update.mutate({
                              id: service.id,
                              isActive: !service.isActive,
                            })
                          }
                        >
                          {service.isActive ? "Скрыть" : "Показать"}
                        </Button>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </QueryState>
        {update.error ? (
          <Alert variant="destructive">
            <AlertTitle>Не удалось изменить услугу</AlertTitle>
            <AlertDescription>
              {readErrorMessage(update.error)}
            </AlertDescription>
          </Alert>
        ) : null}
      </CardContent>
    </Card>
  )
}

function CreateServiceForm() {
  const { client } = useApi()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const create = useMutation({
    mutationFn: client.createService,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["services"] })
      setOpen(false)
      toast.add({ title: "Услуга создана", type: "success" })
    },
    onError: (caught) => setError(readErrorMessage(caught)),
  })

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    const form = new FormData(event.currentTarget)
    const description = String(form.get("description") ?? "").trim()
    create.mutate({
      name: String(form.get("name") ?? "").trim(),
      description: description || undefined,
      durationMinutes: Number(form.get("durationMinutes")),
      price: Number(form.get("price")),
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <PlusIcon data-icon="inline-start" />
        Новая услуга
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Новая услуга</DialogTitle>
          <DialogDescription>Доступно только администратору.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="service-name">Название</FieldLabel>
              <Input id="service-name" name="name" required maxLength={120} />
            </Field>
            <Field>
              <FieldLabel htmlFor="service-description">Описание</FieldLabel>
              <Textarea id="service-description" name="description" />
            </Field>
            <Field>
              <FieldLabel htmlFor="service-duration">Минуты</FieldLabel>
              <Input
                id="service-duration"
                name="durationMinutes"
                type="number"
                min={5}
                max={480}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="service-price">Цена, ₽</FieldLabel>
              <Input
                id="service-price"
                name="price"
                type="number"
                min={0}
                step="0.01"
                required
              />
            </Field>
            {error ? <FieldError>{error}</FieldError> : null}
          </FieldGroup>
          <DialogFooter>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? <Spinner data-icon="inline-start" /> : null}
              Создать
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function BarbersPanel() {
  const { apiUrl, token } = useSession()
  const { client } = useApi()
  const services = useQuery({
    queryKey: ["services", apiUrl, token],
    queryFn: () => client.listServices(),
  })
  const barbers = useQuery({
    queryKey: ["barbers", apiUrl, token],
    queryFn: () => client.listBarbers(),
  })
  const names = new Map(
    services.data?.map((service) => [service.id, service.name])
  )

  return (
    <QueryState
      pending={barbers.isPending}
      error={barbers.error}
      isEmpty={(barbers.data?.length ?? 0) === 0}
      empty={
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Мастеров нет</EmptyTitle>
            <EmptyDescription>
              Профили мастеров создаёт администратор на сервере.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {barbers.data?.map((barber) => (
          <Card key={barber.id}>
            <CardHeader>
              <CardTitle>
                {personName(barber.firstName, barber.lastName)}
              </CardTitle>
              <CardDescription>{barber.bio || "Без описания"}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Badge variant={barber.isActive ? "secondary" : "outline"}>
                {barber.isActive ? "Принимает записи" : "Не принимает"}
              </Badge>
              <p className="text-sm text-muted-foreground">
                {barber.serviceIds.length
                  ? barber.serviceIds
                      .map((id) => names.get(id) ?? `#${id}`)
                      .join(", ")
                  : "Услуги не назначены"}
              </p>
              <ul className="flex flex-col gap-1 text-sm">
                {barber.workingHours.length ? (
                  barber.workingHours.map((hour) => (
                    <li key={hour.weekday}>
                      {WEEKDAY_LABEL[hour.weekday] ?? hour.weekday}:{" "}
                      {hour.startTime}–{hour.endTime} UTC
                    </li>
                  ))
                ) : (
                  <li className="text-muted-foreground">Смены не заданы</li>
                )}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </QueryState>
  )
}

function AppointmentsPanel() {
  const { apiUrl, token } = useSession()
  const { client, user } = useApi()
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<AppointmentStatus | "ALL">("ALL")
  const [error, setError] = useState<string | null>(null)

  const appointments = useQuery({
    queryKey: ["appointments", apiUrl, token, status],
    enabled: Boolean(token),
    queryFn: () => client.listAppointments(status === "ALL" ? {} : { status }),
  })
  const services = useQuery({
    queryKey: ["services", apiUrl, token],
    queryFn: () => client.listServices(),
  })
  const barbers = useQuery({
    queryKey: ["barbers", apiUrl, token],
    queryFn: () => client.listBarbers(),
  })

  const create = useMutation({
    mutationFn: client.createAppointment,
    onSuccess: async () => {
      setError(null)
      await queryClient.invalidateQueries({ queryKey: ["appointments"] })
      toast.add({ title: "Запись создана", type: "success" })
    },
    onError: (caught) => setError(readErrorMessage(caught)),
  })
  const changeStatus = useMutation({
    mutationFn: ({ id, next }: { id: number; next: AppointmentStatus }) =>
      client.updateAppointmentStatus(id, { status: next }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["appointments"] })
    },
    onError: (caught) => setError(readErrorMessage(caught)),
  })

  if (!token) {
    return (
      <Alert>
        <AlertTitle>Нужен вход</AlertTitle>
        <AlertDescription>
          Записи доступны после входа на вкладке «Аккаунт».
        </AlertDescription>
      </Alert>
    )
  }

  const barberItems = (barbers.data ?? [])
    .filter((barber) => barber.isActive)
    .map((barber) => ({
      label: personName(barber.firstName, barber.lastName),
      value: barber.id,
    }))

  return (
    <div className="flex flex-col gap-4">
      {user?.role === "CLIENT" ? (
        <Card>
          <CardHeader>
            <CardTitle>Новая запись</CardTitle>
            <CardDescription>
              Начало передаётся в UTC. Услуга должна быть у выбранного мастера,
              а время — внутри его смены.
            </CardDescription>
          </CardHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              setError(null)
              const form = new FormData(event.currentTarget)
              const barberId = Number(form.get("barberId"))
              const serviceId = Number(form.get("serviceId"))
              const startsAt = new Date(String(form.get("startsAt") ?? ""))
              const note = String(form.get("note") ?? "").trim()
              if (!barberId || !serviceId || Number.isNaN(startsAt.getTime())) {
                setError("Выберите мастера, услугу и время")
                return
              }
              create.mutate({
                barberId,
                serviceId,
                startsAt: startsAt.toISOString(),
                note: note || undefined,
              })
            }}
          >
            <CardContent>
              <BookingFields
                barberItems={barberItems}
                services={services.data ?? []}
                barbers={barbers.data ?? []}
                error={error}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={create.isPending}>
                {create.isPending ? <Spinner data-icon="inline-start" /> : null}
                Записаться
              </Button>
            </CardFooter>
          </form>
        </Card>
      ) : null}

      <div className="flex items-center gap-2">
        <Select
          items={STATUS_ITEMS}
          value={status}
          onValueChange={(value) => {
            if (value) {
              setStatus(value)
            }
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {STATUS_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {error && user?.role !== "CLIENT" ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <QueryState
        pending={appointments.isPending}
        error={appointments.error}
        isEmpty={(appointments.data?.length ?? 0) === 0}
        empty={
          <Empty>
            <EmptyHeader>
              <EmptyTitle>Записей нет</EmptyTitle>
              <EmptyDescription>
                Клиент видит свои, мастер — к себе, администратор — все.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Когда</TableHead>
              <TableHead>Кто</TableHead>
              <TableHead>Услуга</TableHead>
              <TableHead>Статус</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {appointments.data?.map((appointment) => (
              <TableRow key={appointment.id}>
                <TableCell>{formatUtc(appointment.startsAt)}</TableCell>
                <TableCell>
                  {appointment.clientName} → {appointment.barberName}
                </TableCell>
                <TableCell>
                  {appointment.serviceName}, {formatMoney(appointment.price)}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{STATUS_LABEL[appointment.status]}</Badge>
                    {user
                      ? nextStatuses(appointment.status, user.role).map(
                          (next) => (
                            <Button
                              key={next}
                              size="sm"
                              variant={
                                next === "CANCELLED" ? "destructive" : "outline"
                              }
                              disabled={changeStatus.isPending}
                              onClick={() =>
                                changeStatus.mutate({
                                  id: appointment.id,
                                  next,
                                })
                              }
                            >
                              {STATUS_LABEL[next]}
                            </Button>
                          )
                        )
                      : null}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </QueryState>
    </div>
  )
}

function BookingFields({
  barberItems,
  services,
  barbers,
  error,
}: {
  barberItems: { label: string; value: number }[]
  services: { id: number; name: string; isActive: boolean }[]
  barbers: { id: number; serviceIds: number[] }[]
  error: string | null
}) {
  const [barberId, setBarberId] = useState<number | null>(null)
  const [serviceId, setServiceId] = useState<number | null>(null)
  const barber = barbers.find((item) => item.id === barberId)
  const serviceItems = services
    .filter(
      (service) =>
        service.isActive && (barber?.serviceIds.includes(service.id) ?? false)
    )
    .map((service) => ({ label: service.name, value: service.id }))

  return (
    <FieldGroup>
      <Field>
        <FieldLabel>Мастер</FieldLabel>
        <Select
          items={barberItems}
          value={barberId}
          onValueChange={(value) => {
            setBarberId(value)
            setServiceId(null)
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Выберите мастера" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {barberItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <input type="hidden" name="barberId" value={barberId ?? ""} />
      </Field>
      <Field>
        <FieldLabel>Услуга</FieldLabel>
        <Select
          items={serviceItems}
          value={serviceId}
          onValueChange={setServiceId}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Выберите услугу" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {serviceItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <input type="hidden" name="serviceId" value={serviceId ?? ""} />
      </Field>
      <Field>
        <FieldLabel htmlFor="starts-at">Начало</FieldLabel>
        <Input id="starts-at" name="startsAt" type="datetime-local" required />
      </Field>
      <Field>
        <FieldLabel htmlFor="note">Комментарий</FieldLabel>
        <Textarea id="note" name="note" />
      </Field>
      {error ? <FieldError>{error}</FieldError> : null}
    </FieldGroup>
  )
}

function AccountPanel() {
  const { token, saveToken } = useSession()
  const { client, user } = useApi()
  const [error, setError] = useState<string | null>(null)
  const [mode, setMode] = useState<"login" | "register">("login")
  const queryClient = useQueryClient()

  const auth = useMutation({
    mutationFn: async (body: FormData) => {
      if (mode === "login") {
        return client.login({
          email: String(body.get("email") ?? ""),
          password: String(body.get("password") ?? ""),
        })
      }
      const phone = String(body.get("phone") ?? "").trim()
      return client.register({
        email: String(body.get("email") ?? ""),
        password: String(body.get("password") ?? ""),
        firstName: String(body.get("firstName") ?? "").trim(),
        lastName: String(body.get("lastName") ?? "").trim(),
        phone: phone || undefined,
      })
    },
    onSuccess: async (result) => {
      saveToken(result.accessToken)
      await queryClient.invalidateQueries()
      toast.add({
        title: mode === "login" ? "Вход выполнен" : "Аккаунт создан",
        type: "success",
      })
      setError(null)
    },
    onError: (caught) => setError(readErrorMessage(caught)),
  })

  if (token && user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{personName(user.firstName, user.lastName)}</CardTitle>
          <CardDescription>{user.email}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-sm">
          <Badge>{ROLE_LABEL[user.role]}</Badge>
          <p className="text-muted-foreground">
            Телефон: {user.phone || "не указан"}
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>{mode === "login" ? "Вход" : "Регистрация"}</CardTitle>
        <CardDescription>
          Токен из ответа сохраняется в браузере и уходит как Authorization:
          Bearer.
        </CardDescription>
      </CardHeader>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          auth.mutate(new FormData(event.currentTarget))
        }}
      >
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" name="email" type="email" required />
            </Field>
            <Field>
              <FieldLabel htmlFor="password">Пароль</FieldLabel>
              <Input
                id="password"
                name="password"
                type="password"
                minLength={8}
                maxLength={128}
                required
              />
            </Field>
            {mode === "register" ? (
              <>
                <Field>
                  <FieldLabel htmlFor="first-name">Имя</FieldLabel>
                  <Input
                    id="first-name"
                    name="firstName"
                    required
                    maxLength={100}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="last-name">Фамилия</FieldLabel>
                  <Input
                    id="last-name"
                    name="lastName"
                    required
                    maxLength={100}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="phone">Телефон</FieldLabel>
                  <Input id="phone" name="phone" />
                </Field>
              </>
            ) : null}
            {error ? <FieldError>{error}</FieldError> : null}
          </FieldGroup>
        </CardContent>
        <CardFooter className="flex-wrap gap-2">
          <Button type="submit" disabled={auth.isPending}>
            {auth.isPending ? <Spinner data-icon="inline-start" /> : null}
            {mode === "login" ? "Войти" : "Создать аккаунт"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login")
              setError(null)
            }}
          >
            {mode === "login" ? "Регистрация" : "У меня уже есть аккаунт"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
