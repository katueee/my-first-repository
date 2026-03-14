/**
 * ストレージ Provider インターフェース
 */
export interface StorageProvider {
  readonly name: string;
  upload(file: Buffer, filename: string, mimetype: string): Promise<string>;
  delete(url: string): Promise<void>;
  getUrl(filename: string): string;
}

export function createStorageProvider(providerName: string): StorageProvider {
  switch (providerName) {
    case 'local':
    default: {
      const { LocalStorageProvider } = require('./local');
      return new LocalStorageProvider();
    }
  }
}
