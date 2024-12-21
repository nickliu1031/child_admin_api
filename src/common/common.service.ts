import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
@Injectable()
export class CommonService {
  private readonly config: Record<string, any>;

  constructor() {
    const configPath = path.resolve(__dirname, '../../config.json');
    try {
      const fileContent = fs.readFileSync(configPath, 'utf8');
      this.config = JSON.parse(fileContent);
    } catch (error) {
      console.error(`config.json讀取錯誤: ${error.message}`);
      throw new Error('載入configuration錯誤');
    }
  }

  get(key: string): any {
    return this.config[key];
  }

  getDatabaseConfig(): any {
    return this.config?.database;
  }

  // 獲取次資料庫配置
  getOldDatabaseConfig() {
    const oldConfig = this.config.secondary;
    if (!oldConfig) {
      throw new Error('Old database configuration is missing in config.json');
    }
    return oldConfig;
  }

  getMailerConfig(): any {
    return this.config?.mailer;
  }

  getSmsConfig() {
    const smsConfig = this.config?.sms;
    return smsConfig;
  
  }

}
