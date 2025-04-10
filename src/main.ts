import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as fs from 'fs/promises';
import { join } from 'path';
import * as express from 'express';
import { ExpressAdapter } from '@nestjs/platform-express';

async function bootstrap() {
  const server = express();

  const configPath = join(process.cwd(), 'config.json');
  const configData = await fs.readFile(configPath, 'utf8');
  const _config = JSON.parse(configData);

  console.log('config path: ' + configPath)

  // const app = await NestFactory.create(AppModule.forRoot(_config));
  const app = await NestFactory.create(AppModule.forRoot(_config), new ExpressAdapter(server));
  
  // 告訴 NestJS「我後面有代理伺服器（IIS）」
  app.getHttpAdapter().getInstance().set('trust proxy', true);

  // const app = await NestFactory.create(AppModule);

  // 啟用 CORS，允許所有來源
  // app.enableCors({
  //   origin: 'http://localhost:4200', // 允許來自此來源的請求
  //   methods: 'GET,HEAD,PUT,PATCH,POST,DELETE', // 允許的 HTTP 方法
  //   credentials: true, // 是否允許跨域傳送 Cookie 等憑證
  // });

  // CORS 設定
  app.enableCors({
    origin: true,
    credentials: true    // session 需要這個
  });

  await app.listen(3000);
}
bootstrap();
