import axios from "axios"
import type { ApiErrorDto } from "@/lib/api/types"

function isApiError(value: unknown): value is ApiErrorDto {
  if (!value || typeof value !== "object") {
    return false
  }
  const record = value as Record<string, unknown>
  return (
    typeof record.statusCode === "number" &&
    (typeof record.message === "string" || Array.isArray(record.message))
  )
}

export function readErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "Сервер не отвечает. Проверьте адрес и что API запущен."
    }
    if (isApiError(error.response.data)) {
      const { message } = error.response.data
      return Array.isArray(message) ? message.join(". ") : message
    }
    return `Ошибка ${error.response.status}`
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return "Неизвестная ошибка"
}
