import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middlewares/error.middleware.js';
import routes from './routes/index.js';

const app = express();

app.set('trust proxy', 2); // Vercel's /api proxy, then Render's: real client IPs for rate limits
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true, exposedHeaders: ['Content-Disposition'] })); // exports read the file name
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
if (env.NODE_ENV !== 'test') app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

export default app;
