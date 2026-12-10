# Котости

Котости — галерея котов. Статичный сайт без сборки и зависимостей: HTML + CSS + JS.

Сайт: https://hksae.github.io/kotosti/

## Структура

```
cat-gallery/
├── index.html
├── css/style.css
├── js/app.js
├── data/cats.js        ← реестр котов
└── assets/cats/        ← изображения
```

## Как добавить кота

1. Положите изображение в `assets/cats/`, например `cat-002.jpg`.
2. Добавьте запись в `data/cats.js`:

```js
{
  id: "002",
  name: "Имя",        // или null, если имени нет
  file: "assets/cats/cat-002.jpg",
  added: "2026-12-10",
  w: 1200,             // ширина картинки
  h: 900               // высота
}
```

Номер `id` показывается на табличке как `№ 002`. Если имени нет, на табличке останется только номер.

## Локальный просмотр

Просто откройте `index.html` в браузере.

## Публикация на GitHub Pages

1. Запушьте репозиторий на GitHub.
2. Settings → Pages → Source: Deploy from a branch.
3. Branch: `master`, папка `/ (root)`.
4. Сайт будет доступен по адресу `https://<username>.github.io/<repo>/`.
