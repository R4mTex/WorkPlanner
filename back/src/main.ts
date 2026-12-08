import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ensureJwtSecretExists } from './auth/tools/generate-secret';
import { AllExceptionsFilter } from './exception/all-exceptions.filter';
import { PrismaClientExceptionFilter } from './exception/PrismaClient.exception.filter';
import * as cookieParser from 'cookie-parser';
import * as session from 'express-session';
import { join } from 'path';
import * as express from 'express';

ensureJwtSecretExists();

async function bootstrap() {
    try {
        console.log('[BOOT] Début de bootstrap');

        console.log('[BOOT] Création de NestJS...');
        const app = await NestFactory.create(AppModule);
        console.log('[BOOT] NestJS créé');

        const { httpAdapter } = app.get(HttpAdapterHost);

        app.use(cookieParser());

        app.useGlobalFilters(
            new AllExceptionsFilter(),
            new PrismaClientExceptionFilter(httpAdapter),
        );

        app.enableCors({
            origin: 'http://localhost:5173',
            credentials: true,
        });

        app.useGlobalPipes(
            new ValidationPipe({
                transform: true,
                whitelist: true,
                forbidNonWhitelisted: false,
            }),
        );

        app.use('/uploads', express.static(join(__dirname, '..', 'uploads')));

        const port = process.env.PORT ?? 3000;

        console.log(`[BOOT] Démarrage du serveur sur le port ${port}...`);
        await app.listen(port);

        console.log(`[BOOT] Serveur démarré sur le port ${port}`);
    } catch (error) {
        console.error('[BOOT] Échec du démarrage :', error);
        process.exit(1);
    }
}

void bootstrap();
