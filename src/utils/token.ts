import crypto from 'crypto';

export const generateId = (): string => crypto.randomUUID();

export const generateApiKey = (): string => crypto.randomBytes(24).toString('hex');

export const estimateInputTokens = (prompt: string): number =>
  Math.max(1, Math.round(prompt.length / 4));

export const randomOutputTokens = (): number =>
  crypto.randomInt(50, 201);
