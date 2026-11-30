import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { ProductEntity } from './infrastructure/database/entities/product.entity';
import { seedProducts } from './infrastructure/database/seed';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Cabeceras de seguridad y CORS solo para el frontend configurado.
  app.use(helmet());
  app.enableCors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:5173' });

  // Valida los datos de entrada y descarta campos que no estén en los DTO.
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );

  // Carga los productos de prueba si la base está vacía.
  await seedProducts(app.get(getRepositoryToken(ProductEntity)));

  await app.listen(Number(process.env.PORT ?? 3000));
}

bootstrap();
