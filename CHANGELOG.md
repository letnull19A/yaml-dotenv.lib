# Changelog

Все важные изменения в проекте будут документироваться в этом файле.

Формат основан на [Keep a Changelog](https://keepachangelog.com/ru/1.0.0/),
и этот проект придерживается [Semantic Versioning](https://semver.org/lang/ru/).

## [Unreleased]

### Added
- Автоматическое обновление зависимостей через Dependabot
- CI/CD pipeline с GitHub Actions
- Автоматическая публикация в NPM при создании Release
- Workflow для управления версиями
- Coverage отчеты с @vitest/coverage-v8
- Badges в README (npm version, downloads, CI status, license)
- Полная документация по публикации (.github/PUBLISHING.md)
- TypeScript декларации (.d.ts) и source maps
- .npmignore для контроля публикуемых файлов

### Changed
- Обновлен package.json с полными метаданными для NPM
- Обновлен tsconfig.json для генерации типов
- Обновлен .gitignore (добавлена папка coverage/)

## [1.0.0] - 2024-10-12

### Added
- Первый релиз библиотеки
- Базовая функциональность замены переменных окружения в YAML
- Поддержка значений по умолчанию `${VAR:-default}`
- 26 тестов с полным покрытием
- Документация и примеры использования

