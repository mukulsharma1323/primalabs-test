import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../types/auth';

export const requireBearerToken = (
  request: AuthenticatedRequest,
  response: Response,
  next: NextFunction,
): void => {
  const authorizationHeader = request.header('authorization');

  if (!authorizationHeader) {
    response.status(401).json({ error: 'Missing Authorization header.' });
    return;
  }

  const [scheme, token] = authorizationHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    response.status(401).json({ error: 'Malformed Authorization header.' });
    return;
  }

  request.authApiKey = token;
  next();
};
