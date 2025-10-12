import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { YamlDotEnv } from "../src/index";

describe("YamlDotEnv", () => {
  // Сохраняем оригинальные значения переменных окружения
  const originalEnv = { ...process.env };

  beforeEach(() => {
    // Очищаем переменные окружения перед каждым тестом
    Object.keys(process.env).forEach(key => {
      if (!originalEnv.hasOwnProperty(key)) {
        delete process.env[key];
      }
    });
  });

  afterEach(() => {
    // Восстанавливаем оригинальные переменные окружения
    process.env = { ...originalEnv };
  });

  describe("Базовая замена переменных", () => {
    it("должен заменять простую переменную окружения", () => {
      process.env.APP_PORT = "3000";

      const input = "port: ${APP_PORT}";
      const result = YamlDotEnv.convertTo(input);

      expect(result).toBe("port: 3000");
    });

    it("должен заменять несколько переменных в одной строке", () => {
      process.env.HOST = "localhost";
      process.env.PORT = "8080";

      const input = "url: ${HOST}:${PORT}";
      const result = YamlDotEnv.convertTo(input);

      expect(result).toBe("url: localhost:8080");
    });

    it("должен заменять переменные в многострочном YAML", () => {
      process.env.DB_HOST = "localhost";
      process.env.DB_PORT = "5432";
      process.env.DB_NAME = "myapp";

      const input = `database:
  host: \${DB_HOST}
  port: \${DB_PORT}
  name: \${DB_NAME}`;

      const expected = `database:
  host: localhost
  port: 5432
  name: myapp`;

      const result = YamlDotEnv.convertTo(input);
      expect(result).toBe(expected);
    });

    it("должен корректно работать со строковыми числами", () => {
      process.env.TIMEOUT = "5000";
      process.env.MAX_RETRIES = "3";

      const input = `settings:
  timeout: \${TIMEOUT}
  retries: \${MAX_RETRIES}`;

      const expected = `settings:
  timeout: 5000
  retries: 3`;

      const result = YamlDotEnv.convertTo(input);
      expect(result).toBe(expected);
    });
  });

  describe("Значения по умолчанию", () => {
    it("должен использовать значение по умолчанию если переменная не определена", () => {
      delete process.env.CLIENT_PORT;

      const input = "port: ${CLIENT_PORT:-3000}";
      const result = YamlDotEnv.convertTo(input);

      expect(result).toBe("port: 3000");
    });

    it("должен использовать значение переменной если она определена, игнорируя значение по умолчанию", () => {
      process.env.CLIENT_PORT = "8080";

      const input = "port: ${CLIENT_PORT:-3000}";
      const result = YamlDotEnv.convertTo(input);

      expect(result).toBe("port: 8080");
    });

    it("должен поддерживать значения по умолчанию со специальными символами", () => {
      delete process.env.DATABASE_URL;

      const input = "url: ${DATABASE_URL:-postgres://localhost:5432/db}";
      const result = YamlDotEnv.convertTo(input);

      expect(result).toBe("url: postgres://localhost:5432/db");
    });

    it("должен поддерживать пустые значения по умолчанию", () => {
      delete process.env.OPTIONAL_VALUE;

      const input = "value: ${OPTIONAL_VALUE:-}";
      const result = YamlDotEnv.convertTo(input);

      expect(result).toBe("value: ");
    });

    it("должен работать с несколькими переменными со значениями по умолчанию", () => {
      process.env.HOST = "localhost";
      delete process.env.PORT;

      const input = "url: ${HOST}:${PORT:-8080}";
      const result = YamlDotEnv.convertTo(input);

      expect(result).toBe("url: localhost:8080");
    });
  });

  describe("Отсутствующие переменные", () => {
    it("должен возвращать пустую строку для неопределённой переменной без значения по умолчанию", () => {
      delete process.env.UNDEFINED_VAR;

      const input = "value: ${UNDEFINED_VAR}";
      const result = YamlDotEnv.convertTo(input);

      expect(result).toBe("value: ");
    });

    it("должен корректно обрабатывать несколько неопределённых переменных", () => {
      delete process.env.VAR1;
      delete process.env.VAR2;

      const input = "value: ${VAR1}-${VAR2}";
      const result = YamlDotEnv.convertTo(input);

      expect(result).toBe("value: -");
    });
  });

  describe("Пустые переменные окружения", () => {
    it("должен использовать пустое значение если переменная определена как пустая строка", () => {
      process.env.EMPTY_VAR = "";

      const input = "value: ${EMPTY_VAR}";
      const result = YamlDotEnv.convertTo(input);

      expect(result).toBe("value: ");
    });

    it("не должен использовать значение по умолчанию если переменная определена как пустая строка", () => {
      process.env.EMPTY_VAR = "";

      const input = "value: ${EMPTY_VAR:-default}";
      const result = YamlDotEnv.convertTo(input);

      expect(result).toBe("value: ");
    });
  });

  describe("Сложные YAML структуры", () => {
    it("должен обрабатывать вложенные структуры", () => {
      process.env.CLIENT_HOST = "localhost";
      process.env.CLIENT_PORT = "3000";
      process.env.ADMIN_HOST = "admin.local";
      
      delete process.env.ADMIN_PORT;

      const input = `application:
  services:
    frontend-clients:
      host: \${CLIENT_HOST}
      port: \${CLIENT_PORT}
    frontend-admin:
      host: \${ADMIN_HOST}
      port: \${ADMIN_PORT:-4000}`;

      const expected = `application:
  services:
    frontend-clients:
      host: localhost
      port: 3000
    frontend-admin:
      host: admin.local
      port: 4000`;

      const result = YamlDotEnv.convertTo(input);
      expect(result).toBe(expected);
    });

    it("должен работать со списками", () => {
      process.env.SERVER1 = "server1.com";
      process.env.SERVER2 = "server2.com";

      const input = `servers:
  - \${SERVER1}
  - \${SERVER2}`;

      const expected = `servers:
  - server1.com
  - server2.com`;

      const result = YamlDotEnv.convertTo(input);
      expect(result).toBe(expected);
    });

    it("должен работать с комментариями", () => {
      process.env.PORT = "8080";

      const input = `# Configuration
port: \${PORT}  # Application port`;

      const expected = `# Configuration
port: 8080  # Application port`;

      const result = YamlDotEnv.convertTo(input);
      expect(result).toBe(expected);
    });
  });

  describe("Граничные случаи", () => {
    it("должен возвращать пустую строку для пустого ввода", () => {
      const input = "";
      const result = YamlDotEnv.convertTo(input);

      expect(result).toBe("");
    });

    it("должен возвращать неизменённую строку если нет переменных", () => {
      const input = `application:
  name: MyApp
  version: 1.0.0`;

      const result = YamlDotEnv.convertTo(input);
      expect(result).toBe(input);
    });

    it("должен игнорировать некорректные синтаксисы переменных", () => {
      const input = "value: $VAR {VAR} $(VAR)";
      const result = YamlDotEnv.convertTo(input);

      expect(result).toBe("value: $VAR {VAR} $(VAR)");
    });

    it("должен корректно обрабатывать переменные с подчёркиваниями", () => {
      process.env.MY_SUPER_VAR = "value";

      const input = "key: ${MY_SUPER_VAR}";
      const result = YamlDotEnv.convertTo(input);

      expect(result).toBe("key: value");
    });

    it("должен корректно обрабатывать переменные с цифрами", () => {
      process.env.VAR123 = "value123";

      const input = "key: ${VAR123}";
      const result = YamlDotEnv.convertTo(input);

      expect(result).toBe("key: value123");
    });

    it("должен обрабатывать значения по умолчанию с двоеточиями", () => {
      delete process.env.URL;

      const input = "url: ${URL:-http://localhost:8080}";
      const result = YamlDotEnv.convertTo(input);

      expect(result).toBe("url: http://localhost:8080");
    });

    it("должен обрабатывать значения по умолчанию с пробелами", () => {
      delete process.env.MESSAGE;

      const input = "message: ${MESSAGE:-Hello World}";
      const result = YamlDotEnv.convertTo(input);

      expect(result).toBe("message: Hello World");
    });
  });

  describe("Реальные примеры использования", () => {
    it("должен обрабатывать конфигурацию базы данных", () => {
      process.env.DB_HOST = "db.example.com";
      process.env.DB_PORT = "5432";
      process.env.DB_USER = "admin";
      process.env.DB_PASSWORD = "secret123";
      delete process.env.DB_POOL_SIZE;

      const input = `database:
  host: \${DB_HOST}
  port: \${DB_PORT}
  user: \${DB_USER}
  password: \${DB_PASSWORD}
  pool_size: \${DB_POOL_SIZE:-10}`;

      const expected = `database:
  host: db.example.com
  port: 5432
  user: admin
  password: secret123
  pool_size: 10`;

      const result = YamlDotEnv.convertTo(input);
      expect(result).toBe(expected);
    });

    it("должен обрабатывать конфигурацию микросервисов", () => {
      process.env.API_URL = "https://api.example.com";
      process.env.AUTH_SERVICE = "https://auth.example.com";
      delete process.env.TIMEOUT;
      delete process.env.RETRIES;

      const input = `services:
  api:
    url: \${API_URL}
    timeout: \${TIMEOUT:-30000}
  auth:
    url: \${AUTH_SERVICE}
    retries: \${RETRIES:-3}`;

      const expected = `services:
  api:
    url: https://api.example.com
    timeout: 30000
  auth:
    url: https://auth.example.com
    retries: 3`;

      const result = YamlDotEnv.convertTo(input);
      expect(result).toBe(expected);
    });

    it("должен обрабатывать булевы значения как строки", () => {
      process.env.DEBUG = "true";
      process.env.VERBOSE = "false";

      const input = `logging:
  debug: \${DEBUG}
  verbose: \${VERBOSE}`;

      const expected = `logging:
  debug: true
  verbose: false`;

      const result = YamlDotEnv.convertTo(input);
      expect(result).toBe(expected);
    });
  });
});
