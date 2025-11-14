import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { DataSource } from 'typeorm';
import { typeOrmConfig } from './config/typeorm.config';

async function runMigrations() {
  const dataSource = new DataSource(typeOrmConfig);
  try {
    await dataSource.initialize();
    console.log('Running migrations...');
    await dataSource.runMigrations();
    console.log('Migrations completed successfully');
    await dataSource.destroy();
  } catch (error) {
    console.error('Error running migrations:', error);
    await dataSource.destroy();
    throw error;
  }
}

async function bootstrap() {
  // Run migrations before starting the server
  await runMigrations();

  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
}
bootstrap();

