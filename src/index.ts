import * as fs from "fs";
import * as path from "path";

/**
 * Базовый класс для поиска файлов конфигурации.
 */
export abstract class BaseSettingsFinder {
  protected directory: string;
  protected extensions: string[];
  protected baseName: string;

  constructor(
    directory: string,
    extensions: string[],
    baseName: string
  ) {
    this.directory = directory;
    this.extensions = extensions;
    this.baseName = baseName;
  }

  /**
   * Генерирует список регулярных выражений для поиска файлов.
   */
  protected buildPatterns(): RegExp[] { 
    const nodeEnv = process.env.NODE_ENV || "development";
    const patterns: RegExp[] = [];

    for (const ext of this.extensions) {
      patterns.push(new RegExp(`^${this.baseName}\\.${ext}$`, "i"));

      patterns.push(
        new RegExp(`^${this.baseName}\\.${nodeEnv}\\.${ext}$`, "i")
      );

      patterns.push(new RegExp(`^${this.baseName}\\.local\\.${ext}$`, "i"));
    }

    return patterns;
  }

  /**
   * Проверяет, удовлетворяет ли файл шаблону.
   */
  protected isMatch(filename: string): boolean {
    return this.buildPatterns().some((regex) => regex.test(filename));
  }

  /**
   * Производит поиск файлов только в указанной директории.
   */
  public find(): string[] {
    const files = fs.readdirSync(this.directory, { withFileTypes: true });
    return files
      .filter((f) => f.isFile() && this.isMatch(f.name))
      .map((f) => f.name);
  }
}
