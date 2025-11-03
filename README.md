# AutoRia Clone — Backend (Node.js + Express + MongoDB)

## Опис
Бекенд-проєкт для магазину автомобілів (AutoRia clone). Підтримує ролі, типи акаунтів (basic/premium), створення оголошень, перевірку лексики і конвертацію валют за курсом ПриватБанку.

## Файли
- `src/` — основний код
- `Dockerfile`, `docker-compose.yml` — для контейнеризації
- `postman_collection.json` — Postman колекція з прикладами запитів
- `.env.example` —  змінні оточення


## API (коротко)
`POST /api/auth/register` — реєстрація (role: seller/buyer)
`POST /api/auth/login` — логін, повертає JWT
`POST /api/ads` — створити оголошення (seller)
`GET /api/ads` — список оголошень
 `GET /api/ads/:id` — отримати оголошення
 `PATCH /api/ads/:id` — редагувати оголошення (owner or manager/admin)
`GET /api/ads/:id/stats` — статистика (premium only, mocked)




