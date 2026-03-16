# Photogen — передача команде

Сервис обработки фото клинеров CleanWhale: загрузка фото → единый стиль (синяя форма, белый фон, поза, кожа) через Google Gemini.

---

## Что сделать вам (владельцу репозитория)

1. Создайте пустой репозиторий на GitHub/GitLab/Bitbucket (без README, без .gitignore).
2. Выполните в папке `photogen`:
   ```bash
   git remote add origin <URL вашего репозитория>
   git push -u origin main
   ```
3. Дайте команде доступ к репозиторию (добавьте в коллабораторы / в проект).

---

## Что сделать команде (после clone)

```bash
git clone <URL репозитория>
cd photogen
npm install
cp .env.example .env
```

В файле `.env` указать:
- `GEMINI_API_KEY` — ключ из https://aistudio.google.com/apikey (взять у вас или создать свой).

Запуск:
```bash
npm run dev
```

Открыть в браузере: **http://localhost:3001**

---

## Для встройки в CRM

- **Endpoint:** `POST /api/process-photo`
- **Тело запроса:** `multipart/form-data`, поле **`photo`** — файл изображения (JPEG/PNG/WebP).
- **Ответ:** бинарное PNG (обработанное фото) или JSON `{ "error": "..." }` при ошибке.

Подробнее — в **README.md** (раздел «Встройка в CRM»).

---

## Контакты

При вопросах по продукту/логике — [ваши контакты].  
По ключу Gemini и доступу к репо — [кто выдаёт].
