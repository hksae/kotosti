# Котости

Котости — галерея котов.

Сайт: https://hksae.github.io/kotosti/

## Как добавить кота

1. Положите фото в `assets/cats/`, например `cat-007.jpg`.
2. Добавьте запись в `data/cats.js`:

```js
{
  id: "007",
  name: "Имя",        // или null, если имени нет
  file: "assets/cats/cat-007.jpg",
  added: "2026-12-10",
  w: 1080,            // ширина картинки
  h: 1080             // высота
}
```

3. Закоммитьте и запушьте в `master`:

```
git add -A
git commit -m "новый кот"
git push
```

GitHub Pages обновит сайт автоматически.
