Онлайн чат.

Для старта необходимо:

1) Прописать константы в frontend/js/config.js
2) СОздать .env файл c переменными
PGUSER=
PGPASSWORD=
PGHOST=
PGPORT=
PGDATABASE=
И прописать в них данные для ДБ в postgres.
3) Запустить сервер с postgres
4) Вызвать миграцию БД "nmp run migrate:up" (см. backend/packege.json)
5) Далее запустить backend
6) Запустить frontend

(Аналог для шагов 3, 5 и 6 - запуск docker compose (ввести соответсвующие коснтанты в шаги 1 и 2))