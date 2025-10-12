import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock('fs', () => ({
  readdirSync: vi.fn()
}));

import * as fs from "fs";
import { YamlSettingsFinder } from "../src/yaml";

describe("YamlSettingsFinder", () => {
  beforeEach(() => {
    process.env.NODE_ENV = "development";
    vi.clearAllMocks();
  });

  it("находит только yaml файлы с базовыми шаблонами", async () => {
    (fs.readdirSync as any).mockReturnValue([
        { name: "settings.yaml", isFile: () => true },
        { name: "settings.local.yaml", isFile: () => true },
        { name: "settings.development.yml", isFile: () => true },
        { name: "other.txt", isFile: () => true },
        { name: "subdir/settings.yaml", isFile: () => false },
      ]);
      
    const finder = new YamlSettingsFinder("/some/path", "settings");
    const found = finder.find();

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

