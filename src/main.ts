import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';

let cachedApp: any;

async function createApp() {
  if (!cachedApp) {
    const app = await NestFactory.create(AppModule);

    app.enableCors({
      origin: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      credentials: true,
    });

    const config = new DocumentBuilder()
      .setTitle('API Adoção de Animais')
      .setDescription('Backend do projeto de adoção')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('docs', app, document);

    await app.init();
    cachedApp = app.getHttpAdapter().getInstance();
  }
  return cachedApp;
}

// Handler para a Vercel (Serverless)
export default async function handler(req: any, res: any) {
  const app = await createApp();
  return app(req, res);
}

// Execução local (npm run start:dev)
if (!process.env.VERCEL) {
  createApp().then((app) => {
    const port = process.env.PORT ?? 5000;
    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  });
}
