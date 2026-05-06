import express from 'express';
import deploymentsRoutes from './routes/deployments.routes';
import completionsRoutes from './routes/completions.routes';
import usageRoutes from './routes/usage.routes';

export const app = express();

app.use(express.json());

app.use('/deployments', deploymentsRoutes);
app.use('/v1', completionsRoutes);
app.use('/usage', usageRoutes);

app.use((_request, response) => {
  response.status(404).json({ error: 'Not found.' });
});

app.use(
  (
    error: Error,
    _request: express.Request,
    response: express.Response,
    _next: express.NextFunction,
  ) => {
    response.status(500).json({ error: error.message || 'Internal server error.' });
  },
);
