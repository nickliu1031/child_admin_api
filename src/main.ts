import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as fs from 'fs/promises';
import { join } from 'path';
import * as express from 'express';
import { ExpressAdapter } from '@nestjs/platform-express';
// import { AllExceptionsFilter } from './all-exception.filter';

async function bootstrap() {
  const server = express();
  server.disable('x-powered-by');

  // 🔒 再次保險：中介層強制移除
  server.use((req, res, next) => {
    res.removeHeader('x-powered-by');
    next();
  });

  const configPath = join(process.cwd(), './config.json');
  const configData = await fs.readFile(configPath, 'utf8');
  const _config = JSON.parse(configData);

  console.log('config path: ' + configPath)

  const app = await NestFactory.create(AppModule.forRoot(_config), new ExpressAdapter(server));

  // 告訴 NestJS：有反向代理（IIS）
  app.getHttpAdapter().getInstance().set('trust proxy', true);

  // 移除 X-Powered-By 標頭（安全強化）
  app.getHttpAdapter().getInstance().disable('x-powered-by');

  // 設定 CORS 白名單
  const whitelist = [
    'https://newdocforkids.mohw.gov.tw',  // ✅ 改成你實際前端網址
    'https://www.cowings.net',  
    'http://localhost:4200',              // admin本機測試可保留
    'http://localhost:4201'               // child本機測試可保留
  ];

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || whitelist.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('不被允許的來源'));
      }
    },
    credentials: true
  });

  // 使用全域錯誤攔截器
  //app.useGlobalFilters(new AllExceptionsFilter());

  await app.init();       // 初始化 Nest 應用（綁定路由、middleware 等）

  // 最終保險：強制移除 Express header
  server.use((req, res, next) => {
    res.removeHeader('x-powered-by');
    next();
  });

  server.listen(3000);    // 用你自己建的 express server 開始監聽
}
bootstrap();
