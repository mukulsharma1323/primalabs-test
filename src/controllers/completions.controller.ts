import type { Response } from 'express';
import { completionsService } from '../services/completions.service';
import type { AuthenticatedRequest } from '../types/auth';

export const createCompletion = async (
  request: AuthenticatedRequest,
  response: Response,
) => {
  const { prompt } = request.body ?? {};
  const deploymentId = request.params.deployment_id;

  if (typeof prompt !== 'string' || prompt.trim().length === 0) {
    response.status(400).json({ error: 'Field "prompt" is required.' });
    return;
  }

  if (typeof deploymentId !== 'string') {
    response.status(400).json({ error: 'Deployment id is required.' });
    return;
  }

  const result = await completionsService.createCompletion(
    deploymentId,
    request.authApiKey as string,
    prompt,
  );

  if ('error' in result) {
    response.status(result.statusCode).json({ error: result.error });
    return;
  }

  response.status(result.statusCode).json(result.data);
};
