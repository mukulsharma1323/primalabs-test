import { prisma } from '../prisma';
import { DeploymentStatus } from '../types/deployment';
import { estimateInputTokens, generateId, randomOutputTokens } from '../utils/token';
import { rateLimitService } from './rateLimit.service';

class CompletionsService {
  async createCompletion(deploymentId: string, apiKey: string, prompt: string) {
    const keyDeployment = await prisma.deployment.findUnique({
      where: { apiKey },
    });

    if (!keyDeployment) {
      return { error: 'Invalid API key.', statusCode: 401 as const };
    }

    const targetDeployment = await prisma.deployment.findUnique({
      where: { id: deploymentId },
    });

    if (!targetDeployment) {
      return { error: 'Deployment not found.', statusCode: 404 as const };
    }

    if (keyDeployment.id !== targetDeployment.id) {
      return {
        error: 'API key does not match the requested deployment.',
        statusCode: 403 as const,
      };
    }

    if (targetDeployment.status !== DeploymentStatus.Ready) {
      return {
        error: 'Deployment is not ready.',
        statusCode: 409 as const,
      };
    }

    if (!rateLimitService.isAllowed(apiKey)) {
      return {
        error: 'Rate limit exceeded.',
        statusCode: 429 as const,
      };
    }

    const inputTokens = estimateInputTokens(prompt);
    const outputTokens = randomOutputTokens();

    await prisma.usageEvent.create({
      data: {
        id: generateId(),
        apiKey,
        deploymentId: targetDeployment.id,
        model: targetDeployment.model,
        inputTokens,
        outputTokens,
      },
    });

    return {
      data: {
        output: 'mocked response',
        input_tokens: inputTokens,
        output_tokens: outputTokens,
      },
      statusCode: 200 as const,
    };
  }
}

export const completionsService = new CompletionsService();
