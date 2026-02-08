import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import * as cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // Menghapus properti yang tidak ada di DTO
    forbidNonWhitelisted: true, // Melemparkan error jika ada properti yang tidak ada di DTO
    transform: true, // Otomatis mentransformasi payload ke instance DTO
  }));

  app.use(cookieParser());

  app.enableCors({
    origin: ['http://localhost:5173', 'http://localhost:3000'], // Sesuaikan dengan URL frontend Anda
    credentials: true, // Mengizinkan pengiriman cookie
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
