import express from 'express';
import bodyParser from 'body-parser';
import routes from './routes';
import { simulateJwt } from './middleware/simulateJwt';
import pino from 'pino';
import pinoHttp from 'pino-http';

const logger = pino({ level: process.env.NODE_ENV === 'production' ? 'info' : 'debug' });

export const createApp = () => {
  const app = express();
  app.use(bodyParser.json());
  app.use(pinoHttp());

  app.use(simulateJwt);

  app.get('/health', (_req, res) => res.json({ ok: true }));
  app.use('/api', routes);

  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    logger.error(err);
    res.status(500).json({ message: 'Internal error' });
  });

  return app;
};
