import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { StorageProvider } from './provider';
import { config } from '../../config';

export class LocalStorageProvider implements StorageProvider {
  readonly name = 'local';

  constructor() {
    if (!fs.existsSync(config.upload.dir)) {
      fs.mkdirSync(config.upload.dir, { recursive: true });
    }
  }

  async upload(file: Buffer, filename: string, _mimetype: string): Promise<string> {
    const ext = path.extname(filename);
    const newFilename = `${uuidv4()}${ext}`;
    const filepath = path.join(config.upload.dir, newFilename);

    await fs.promises.writeFile(filepath, file);

    return `/uploads/${newFilename}`;
  }

  async delete(url: string): Promise<void> {
    const filename = path.basename(url);
    const filepath = path.join(config.upload.dir, filename);

    if (fs.existsSync(filepath)) {
      await fs.promises.unlink(filepath);
    }
  }

  getUrl(filename: string): string {
    return `/uploads/${filename}`;
  }
}
