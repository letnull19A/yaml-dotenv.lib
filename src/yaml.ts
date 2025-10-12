import { BaseSettingsFinder } from "."

export class YamlSettingsFinder extends BaseSettingsFinder {
  private nodeEnv: string;

  constructor(directory: string, baseName: string) {
    super(directory, ['yaml', 'yml'], baseName);
    this.nodeEnv = process.env.NODE_ENV || "development";
  }

  protected isMatch(fileName: string): boolean {
    const basePattern = this.baseName;

    if (fileName === `${basePattern}.yaml` || fileName === `${basePattern}.yml`) {
      return true;
    }
    if (fileName === `${basePattern}.local.yaml` || fileName === `${basePattern}.local.yml`) {
      return true;
    }
    if (
      fileName === `${basePattern}.${this.nodeEnv}.yaml` ||
      fileName === `${basePattern}.${this.nodeEnv}.yml`
    ) {
      return true;
    }
    return false;
  }
}
