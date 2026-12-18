import { afterEach, describe, expect, it, vi } from "vitest"
import {
  API_URL_STORAGE_KEY,
  ACCESS_TOKEN_STORAGE_KEY,
  clearStoredAccessToken,
  clearStoredApiUrl,
  normalizeApiUrl,
  readStoredAccessToken,
  readStoredApiUrl,
  subscribeSettings,
  writeStoredAccessToken,
  writeStoredApiUrl,
} from "@/lib/api/settings"

afterEach(() => {
  localStorage.clear()
})

describe("normalizeApiUrl", () => {
  it("оставляет только origin", () => {
    expect(normalizeApiUrl("  http://localhost:8000/v1/health?x=1  ")).toBe(
      "http://localhost:8000"
    )
    expect(normalizeApiUrl("https://api.example.com/")).toBe(
      "https://api.example.com"
    )
  })

  it("отклоняет пустой адрес, не-URL, чужой протокол и логин с паролем", () => {
    expect(() => normalizeApiUrl("   ")).toThrow("Укажите адрес API")
    expect(() => normalizeApiUrl("не адрес")).toThrow(/полным URL/)
    expect(() => normalizeApiUrl("ftp://localhost:8000")).toThrow(/http/)
    expect(() => normalizeApiUrl("http://user:pass@localhost:8000")).toThrow(
      /логин и пароль/
    )
  })
})

describe("localStorage", () => {
  it("сохраняет адрес и токен и сообщает подписчикам", () => {
    const listener = vi.fn()
    const unsubscribe = subscribeSettings(listener)

    writeStoredApiUrl("http://localhost:8000")
    writeStoredAccessToken("token")

    expect(readStoredApiUrl()).toBe("http://localhost:8000")
    expect(readStoredAccessToken()).toBe("token")
    expect(localStorage.getItem(API_URL_STORAGE_KEY)).toBe(
      "http://localhost:8000"
    )
    expect(localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY)).toBe("token")
    expect(listener).toHaveBeenCalledTimes(2)

    clearStoredApiUrl()
    clearStoredAccessToken()
    expect(readStoredApiUrl()).toBeNull()
    expect(readStoredAccessToken()).toBeNull()

    unsubscribe()
    writeStoredApiUrl("http://127.0.0.1:8000")
    expect(listener).toHaveBeenCalledTimes(4)
  })
})
