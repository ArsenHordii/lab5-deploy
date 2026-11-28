# Study Tracker — хмарний деплой і моніторинг (ЛР №5)

Лабораторна робота №5 з дисципліни «Web-базовані інтелектуальні додатки та сервіси».
Застосунок із ЛР №4 (React + Express + MongoDB, сесії, валідація, захист даних), підготовлений до роботи в хмарі:
**Render** (вебсервіс) + **MongoDB Atlas** (база даних), конфігурація через змінні середовища, моніторинг продуктивності.

**Продакшн:** https://study-tracker-lab5.onrender.com · моніторинг: https://study-tracker-lab5.onrender.com/status

> Безкоштовний екземпляр Render «засинає» після 15 хв без запитів — перше звернення після паузи може тривати до хвилини.

## Архітектура

```
Браузер ──HTTPS──▶ Render (Node.js, Express: API + статичний React-клієнт) ──TLS──▶ MongoDB Atlas (M0)
                        ▲
GitHub (push) ──▶ GitHub Actions CI (збірка, тести Newman) ──checks pass──▶ автодеплой Render
```

## Змінні середовища

| Змінна | Призначення | Локально | Render |
|---|---|---|---|
| `NODE_ENV` | режим роботи | development | production |
| `PORT` | порт HTTP-сервера | 3005 | задає Render |
| `MONGO_URL` | рядок підключення MongoDB | локальна MongoDB | MongoDB Atlas (секрет, вводиться в панелі) |
| `SESSION_SECRET` | ключ підпису cookie сесії | `.env` | генерує Render |
| `SESSION_TTL_HOURS` | тривалість сесії | 2 | 2 |
| `BCRYPT_ROUNDS` | вартість хешування паролів | 12 | 12 |
| `SLOW_REQUEST_MS` | поріг «повільного» запиту в журналі | 800 | 800 |
| `LOG_FORMAT` | `pretty` або `json` | pretty | json |

Змінні перевіряються схемою під час старту (`server/config.js`); у production без `MONGO_URL` і `SESSION_SECRET`
сервер не запуститься. Опис сервісу для Render — у `render.yaml` (Blueprint).

## Моніторинг

- `GET /api/health` — стан сервісу й час відповіді MongoDB (health check для Render, код 503 при проблемах з БД);
- `GET /api/metrics` — кількість запитів, коди відповідей, p50/p95/p99 часу відповіді, статистика маршрутів,
  памʼять, CPU, затримка event loop, навантаження по хвилинах;
- `/status` — сторінка моніторингу з автооновленням;
- заголовок `Server-Timing` у кожній відповіді, структуровані JSON-журнали з позначкою повільних запитів;
- вбудовані метрики Render (CPU, памʼять, HTTP) і MongoDB Atlas;
- GitHub Actions: CI з тестами на кожен push, перевірка доступності продакшну кожні 6 годин;
- `npm run load -- <url>` — навантажувальний тест (autocannon).

## Локальний запуск

```bash
npm install
cp .env.example .env     # задайте SESSION_SECRET
npm run seed             # демо-акаунт demo@example.com / Demo12345 (лише локально)
npm run build && npm start   # http://localhost:3005, моніторинг — /status
npm run test:api         # тести Newman
npm run load             # навантажувальний тест
```
