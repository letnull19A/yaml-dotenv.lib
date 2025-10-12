# 📦 Инструкция по публикации библиотеки в NPM

## 🚀 Первоначальная настройка

### 1. Получение NPM токена

1. Зайдите на [npmjs.com](https://www.npmjs.com/) и войдите в свой аккаунт
2. Перейдите в **Account Settings → Access Tokens**
3. Нажмите **Generate New Token → Classic Token**
4. Выберите тип **Automation**
5. Скопируйте созданный токен

### 2. Добавление токена в GitHub

1. Откройте ваш репозиторий на GitHub
2. Перейдите в **Settings → Secrets and variables → Actions**
3. Нажмите **New repository secret**
4. Имя: `NPM_TOKEN`
5. Значение: вставьте скопированный NPM токен
6. Нажмите **Add secret**

## 📝 Первая публикация (вручную)

Для первой публикации рекомендуется сделать это вручную:

```bash
# 1. Убедитесь, что вы залогинены в npm
npm login

# 2. Проверьте, что все тесты проходят
pnpm test

# 3. Соберите проект
pnpm build

# 4. Проверьте, что будет опубликовано
npm pack --dry-run

# 5. Опубликуйте библиотеку
pnpm publish --access public

# 6. Проверьте на npmjs.com
```

## 🔄 Последующие публикации (автоматические)

После первой публикации, все последующие версии можно публиковать автоматически через GitHub Actions.

### Метод 1: Через Web Interface (рекомендуется)

1. Откройте ваш репозиторий на GitHub
2. Перейдите в **Actions**
3. Выберите workflow **Version Bump**
4. Нажмите **Run workflow**
5. Выберите тип версии:
   - **patch** - для багфиксов (1.0.0 → 1.0.1)
   - **minor** - для новых функций (1.0.0 → 1.1.0)
   - **major** - для breaking changes (1.0.0 → 2.0.0)
6. Нажмите **Run workflow**

Это автоматически:
- Обновит версию в `package.json`
- Создаст git tag
- Запушит изменения

### Метод 2: Через командную строку

```bash
# Patch версия (1.0.0 → 1.0.1)
pnpm version patch
git push --follow-tags

# Minor версия (1.0.0 → 1.1.0)
pnpm version minor
git push --follow-tags

# Major версия (1.0.0 → 2.0.0)
pnpm version major
git push --follow-tags
```

### Создание Release для автоматической публикации

После обновления версии:

1. Перейдите на страницу **Releases** в GitHub
2. Нажмите **Draft a new release**
3. Выберите созданный tag (например, `v1.0.1`)
4. Заполните название и описание релиза
5. Нажмите **Publish release**

GitHub Actions автоматически:
- Запустит тесты
- Соберет проект
- Опубликует новую версию на NPM

## 🔍 Проверка публикации

После публикации проверьте:

1. **На npmjs.com:**
   ```
   https://www.npmjs.com/package/yaml-dotenv
   ```

2. **Установка пакета:**
   ```bash
   npm install yaml-dotenv
   ```

3. **Проверка версии:**
   ```bash
   npm view yaml-dotenv version
   ```

## 📊 Мониторинг

### GitHub Actions

Следите за выполнением workflows:
- **CI** - запускается при каждом push/PR
- **Publish to NPM** - запускается при создании release

### NPM статистика

Проверяйте статистику скачиваний:
```
https://www.npmjs.com/package/yaml-dotenv
```

## ⚠️ Важные замечания

1. **Версионирование:** следуйте [Semantic Versioning](https://semver.org/)
   - MAJOR: breaking changes
   - MINOR: новая функциональность (обратно совместимая)
   - PATCH: багфиксы

2. **Тестирование:** всегда убедитесь, что все тесты проходят перед публикацией

3. **Changelog:** рекомендуется вести CHANGELOG.md для отслеживания изменений

4. **Breaking changes:** предупреждайте пользователей о breaking changes в описании релиза

## 🛠️ Rollback

Если нужно откатить версию:

```bash
# Отменить последнюю версию на NPM (в течение 72 часов)
npm unpublish yaml-dotenv@версия

# Опубликовать исправленную версию
pnpm version patch
pnpm publish --access public
```

**Важно:** `unpublish` работает только для версий младше 72 часов. После этого лучше опубликовать новую patch-версию с исправлениями.

## 📚 Дополнительные ресурсы

- [NPM Documentation](https://docs.npmjs.com/)
- [Semantic Versioning](https://semver.org/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Creating a JavaScript action](https://docs.github.com/en/actions/creating-actions/creating-a-javascript-action)

