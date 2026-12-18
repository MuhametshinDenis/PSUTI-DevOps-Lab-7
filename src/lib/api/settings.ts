export const API_URL_STORAGE_KEY = "barberbook.apiUrl"
export const ACCESS_TOKEN_STORAGE_KEY = "barberbook.accessToken"

const listeners = new Set<() => void>()

export function subscribeSettings(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function emitSettings() {
  for (const listener of listeners) {
    listener()
  }
}

export function normalizeApiUrl(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) {
    throw new Error("Укажите адрес API")
  }

  let url: URL
  try {
    url = new URL(trimmed)
  } catch {
    throw new Error(
      "Адрес должен быть полным URL, например http://localhost:8000"
    )
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Адрес должен начинаться с http:// или https://")
  }

  if (url.username || url.password) {
    throw new Error("Адрес не должен содержать логин и пароль")
  }

  if (!url.host) {
    throw new Error("В адресе не хватает хоста")
  }

  return url.origin
}

export function readStoredApiUrl(): string | null {
  if (typeof window === "undefined") {
    return null
  }
  return window.localStorage.getItem(API_URL_STORAGE_KEY)
}

export function readStoredAccessToken(): string | null {
  if (typeof window === "undefined") {
    return null
  }
  return window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY)
}

export function writeStoredApiUrl(origin: string) {
  window.localStorage.setItem(API_URL_STORAGE_KEY, origin)
  emitSettings()
}

export function writeStoredAccessToken(token: string) {
  window.localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token)
  emitSettings()
}

export function clearStoredApiUrl() {
  window.localStorage.removeItem(API_URL_STORAGE_KEY)
  emitSettings()
}

export function clearStoredAccessToken() {
  window.localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY)
  emitSettings()
}
