# BarberBook

Клиент к серверу записи из [ЛР №6](https://github.com/MuhametshinDenis/PSUTI-DevOps-Lab-6). Адрес API вводится на сайте и хранится в `localStorage`.

Собранное приложение: https://muhametshindenis.github.io/PSUTI-DevOps-Lab-7/

## Сервер

Образ: `ghcr.io/muhametshindenis/psuti-devops-lab-6:latest`

```bash
docker pull ghcr.io/muhametshindenis/psuti-devops-lab-6:latest
docker run --rm -p 3000:3000 ghcr.io/muhametshindenis/psuti-devops-lab-6:latest
```

Сервер слушает порт `3000`. На сайте укажите `http://localhost:3000`. Проверка: `curl http://localhost:3000/v1/health`.

| Email | Пароль | Роль |
| --- | --- | --- |
| admin@example.com | admin12345 | ADMIN |
| client@example.com | client12345 | CLIENT |
| barber@example.com | barber12345 | BARBER |

## Клиент

```bash
pnpm install
pnpm dev
```

Сайт разработки: http://localhost:3000 — для него поднимите API на другом порту, например `docker run --rm -p 8000:3000 ghcr.io/muhametshindenis/psuti-devops-lab-6:latest`, и укажите `http://localhost:8000`.

```bash
pnpm test
pnpm lint
pnpm build
```

## GitHub Actions

- `.github/workflows/ci.yml` — на pull request и при пуше в `main`: оформление кода, тесты и сборка.
- `.github/workflows/deploy.yml` — при пуше в `main` публикует статическую сборку в GitHub Pages.

В Settings → Pages источник должен быть **GitHub Actions**. В блоке About на главной репозитория сайт проекта — адрес Pages.
