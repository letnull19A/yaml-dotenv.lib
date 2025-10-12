import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock('fs', () => ({
  readdirSync: vi.fn()
}));

import * as fs from "fs";
import { YamlSettingsFinder } from "../src/yaml";

/**
* application:
*   services:
*     frontend-clients
*       host: ${CLIENT_HOST}
*       port: ${CLIENT_PORT:-3000}
*     frontend-admin
*     frontend-moderator
*     backend-client
*     backend-admin
*     backend-moderator
*     postgres
*     redis
*     minio
*
* */

describe("YamlSettingsFinder", () => {
  beforeEach(() => {
    process.env.NODE_ENV = "development";
    vi.clearAllMocks();
  });

  it("APP_PORT is 3000", async () => {

    process.env.APP_PORT = 3000;

    (fs.readfileSync as string).mockReturnValue("
    application:
      services:
        backend:
          port: ${APP_PORT}
    ");
    
    expect(found).toContain("settings.yaml");
    expect(found).toContain("settings.local.yaml");
    expect(found).toContain("settings.development.yml");
    expect(found).not.toContain("other.txt");
    expect(found).not.toContain("subdir/settings.yaml");
  });

  it("не ищет файлы настроек в под директориях", () => {
    (fs.readdirSync as any).mockReturnValue([
        { name: "settings.yaml", isFile: () => true },
        { name: "configs/settings.local.yaml", isFile: () => false },
        { name: "configs/settings.development.yml", isFile: () => false },
      ]);
      
    const finder = new YamlSettingsFinder("/some/path", "settings");
    const found = finder.find();

    expect(found).toContain("settings.yaml");
    expect(found).not.toContain("settings.local.yaml");
    expect(found).not.toContain("settings.development.yml");

    vi.resetModules();
  });
});

