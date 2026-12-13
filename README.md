# bank-offers-system

Система анализа эффективности персональных предложений банковских продуктов. Проект — монорепозиторий на TypeScript: GraphQL API, внутренние gRPC-сервисы, PostgreSQL, Redis и Kafka.

## Состав проекта

- `packages/graphql-api` — GraphQL API, авторизация, кэширование и клиенты сервисов.
- `packages/auth-service` — регистрация, вход, хеширование паролей и выдача JWT.
- `packages/user-service` — пользователи и роли.
- `packages/client-service` — клиенты и сегменты.
- `packages/product-service` — банковские продукты и категории.
- `packages/campaign-service` — маркетинговые кампании.
- `packages/offer-service` — персональные предложения.
- `packages/response-service` — отклики на предложения.
- `packages/analytics-service` — агрегированная аналитика и Kafka consumer.
- `packages/notification-service` — уведомления.
- `packages/shared` — общие типы, DTO и ошибки.
- `proto` — контракты gRPC.

## Запуск через Docker Compose

Требуются Docker и Docker Compose.

1. Создай `.env` из шаблона:

   **PowerShell:**
   ```powershell
   Copy-Item .env.example .env
   ```

   **Linux/macOS:**
   ```bash
   cp .env.example .env
   ```

2. Измени `JWT_SECRET` и пароли seed-пользователей в `.env`. Не используй демонстрационные пароли в реальной среде.
3. Запусти инфраструктуру:
   ```bash
   docker compose up -d
   ```
4. Собери и запусти приложения, сервисы и Kafka consumer:
   ```bash
   docker compose --profile apps up -d --build
   ```
   При первом запуске контейнер `seed` создаст схемы и тестовые данные.
5. Открой GraphQL API: `http://localhost:4000/graphql`.
6. Для просмотра логов:
   ```bash
   docker compose --profile apps logs -f graphql-api
   ```
7. Останови стек:
   ```bash
   docker compose --profile apps down
   ```

## Запуск приложений на хосте

Если приложения запускаются не через Compose, сначала подними инфраструктуру командой `docker compose up -d`, затем выполни:

```bash
npm ci
npm run typecheck
npm run build
npm run seed:all
npm run start:stack
```

Не запускай host-based приложения и профиль Compose `apps` одновременно: они используют одни и те же порты.

## Проверки

```bash
npm run typecheck
npm run build
```

`typecheck` проверяет все workspace-пакеты TypeScript. `build` компилирует пакеты в `dist`.

## Режимы GraphQL-клиентов

- `GRAPHQL_API_CLIENTS_MODE=grpc` — взаимодействие с внутренними gRPC-сервисами; используется в Compose.
- `GRAPHQL_API_CLIENTS_MODE=mock` — демонстрационный режим с in-memory mock-клиентами.

## Демо-пользователи

Seed создаёт `admin@bank.by`, `marketing@bank.by` и `analyst@bank.by`. Пароли задаются через `ADMIN_PASSWORD`, `MARKETING_PASSWORD` и `ANALYST_PASSWORD` в `.env`. Публичная регистрация всегда назначает роль `client`; роль нельзя выбрать в запросе регистрации.

`.env` намеренно не включён в архив. Используй `.env.example` как шаблон и задай собственные секреты.
