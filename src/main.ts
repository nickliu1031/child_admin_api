import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 啟用 CORS，允許所有來源
  // app.enableCors({
  //   origin: 'http://localhost:4200', // 允許來自此來源的請求
  //   methods: 'GET,HEAD,PUT,PATCH,POST,DELETE', // 允許的 HTTP 方法
  //   credentials: true, // 是否允許跨域傳送 Cookie 等憑證
  // });

  app.enableCors();

  await app.listen(3000);
}
bootstrap();
