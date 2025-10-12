export class YamlDotEnv {
  static convertTo(content: string): string {
    return content.replace(/\$\{([^}:]+)(:-[^}]*)?\}/g, (_, varName, defaultValue) => {
      const envValue = process.env[varName];

      if (envValue !== undefined) {
        return envValue;
      }

      if (defaultValue && defaultValue.startsWith(':-')) {
        return defaultValue.substring(2);
      }

      return '';
    });
  }
}
