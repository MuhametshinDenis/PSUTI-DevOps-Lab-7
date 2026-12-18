import axios, { AxiosError, type AxiosResponse } from "axios"
import { describe, expect, it } from "vitest"
import { readErrorMessage } from "@/lib/api/errors"

function responseError(status: number, data: unknown) {
  const error = new AxiosError("request failed")
  error.response = {
    status,
    data,
    statusText: "",
    headers: {},
    config: { headers: new axios.AxiosHeaders() },
  } as AxiosResponse
  return error
}

describe("readErrorMessage", () => {
  it("сообщает, что сервер не отвечает", () => {
    expect(readErrorMessage(new AxiosError("Network Error"))).toBe(
      "Сервер не отвечает. Проверьте адрес и что API запущен."
    )
  })

  it("склеивает массив сообщений API и берёт строку как есть", () => {
    expect(
      readErrorMessage(
        responseError(400, {
          statusCode: 400,
          message: ["email", "password"],
          error: "Bad Request",
        })
      )
    ).toBe("email. password")

    expect(
      readErrorMessage(
        responseError(404, {
          statusCode: 404,
          message: "Запись не найдена",
          error: "Not Found",
        })
      )
    ).toBe("Запись не найдена")
  })

  it("показывает код, если тело не похоже на ошибку API", () => {
    expect(readErrorMessage(responseError(502, "bad gateway"))).toBe(
      "Ошибка 502"
    )
  })

  it("берёт message у обычной ошибки и запасной текст иначе", () => {
    expect(readErrorMessage(new Error("Сервер ответил, но это не BarberBook API"))).toBe(
      "Сервер ответил, но это не BarberBook API"
    )
    expect(readErrorMessage("нет")).toBe("Неизвестная ошибка")
  })
})
