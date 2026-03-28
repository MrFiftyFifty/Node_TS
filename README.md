# REST API: сервис пользователей

Тестовое задание: backend на **Node.js (TypeScript)**, **Express**, **Prisma**, **PostgreSQL**. Аутентификация — **JWT** (Bearer). Роли: `ADMIN`, `USER`. Пароль в БД хранится только в виде хэша (bcrypt).

## Стек

- Express 5, TypeScript
- Prisma ORM, миграции в `prisma/migrations`
- Валидация входящих данных — Zod
- PostgreSQL 16 (Docker Compose в репозитории)

## Структура проекта

- `src/app.ts` — приложение Express, подключение роутов и обработчика ошибок
- `src/modules/auth` — регистрация и вход
- `src/modules/users` — пользователи, список, блокировка
- `src/middleware` — JWT, обработка ошибок
- `src/schemas` — Zod-схемы тел запросов
- `prisma/` — схема БД, миграции, сид

## Переменные окружения

Скопируйте `.env.example` в `.env` и задайте значения:

| Переменная | Назначение |
|------------|------------|
| `DATABASE_URL` | Строка подключения к PostgreSQL |
| `JWT_SECRET` | Секрет подписи JWT, не короче 32 символов |
| `PORT` | Порт HTTP (по умолчанию 3000) |
| `JWT_EXPIRES_IN` | Срок жизни токена (например `24h`) |

## Запуск

```bash
cp .env.example .env
docker-compose up -d
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```

База из Compose слушает порт **5432** на хосте. Если порт занят, измените маппинг в `docker-compose.yml` и `DATABASE_URL` в `.env`.

Сид создаёт учётную запись администратора (только для локальной проверки): `admin@example.com` / `AdminPass123!`.

## Эндпоинты

| Метод | Путь | Доступ | Описание |
|-------|------|--------|----------|
| POST | `/auth/register` | публично | Регистрация; ответ: пользователь (без пароля) и JWT |
| POST | `/auth/login` | публично | Вход; ответ: JWT и пользователь |
| GET | `/users/:id` | JWT | Профиль: админ или владелец id |
| GET | `/users` | JWT | Список с `page`, `limit` — только `ADMIN` |
| PATCH | `/users/:id/block` | JWT | Блокировка (`isActive: false`): `ADMIN` или владелец id |

Защищённые запросы: заголовок `Authorization: Bearer <token>`.

## Примеры (curl)

Регистрация:

```bash
curl -s -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Иван Иванов","birthDate":"1995-05-15","email":"user@example.com","password":"password12"}'
```

Вход:

```bash
curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password12"}'
```

Профиль (подставьте `TOKEN` и `USER_ID` из ответов):

```bash
curl -s http://localhost:3000/users/USER_ID -H "Authorization: Bearer TOKEN"
```

Список пользователей (токен администратора):

```bash
curl -s "http://localhost:3000/users?page=1&limit=10" -H "Authorization: Bearer TOKEN"
```

Блокировка:

```bash
curl -s -X PATCH http://localhost:3000/users/USER_ID/block -H "Authorization: Bearer TOKEN"
```

## HTTP-коды

| Код | Когда |
|-----|--------|
| 400 | Ошибка валидации тела запроса |
| 401 | Нет или невалидный JWT, истёк срок, неверные учётные данные, заблокированный аккаунт на защищённых маршрутах |
| 403 | Недостаточно прав для операции |
| 404 | Пользователь не найден |
| 409 | Email уже зарегистрирован |

## Скрипты npm

| Скрипт | Действие |
|--------|----------|
| `npm run dev` | Режим разработки (`tsx watch`) |
| `npm run build` | `prisma generate` и компиляция в `dist/` |
| `npm start` | Запуск `dist/server.js` |
| `npm run prisma:migrate` | `prisma migrate dev` |
| `npm run prisma:seed` | Выполнение сида |
