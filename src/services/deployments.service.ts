import { prisma } from '../prisma';
import { DeploymentStatus, SUPPORTED_MODELS, type SupportedModel } from '../types/deployment';
import { generateApiKey, generateId } from '../utils/token';

const DEFAULT_DELAY_MS = 10_000;

const getProvisioningDelayMs = (): number => {
  const value = Number(process.env.PROVISIONING_DELAY_MS ?? DEFAULT_DELAY_MS);
  return Number.isFinite(value) && value >= 0 ? value : DEFAULT_DELAY_MS;
};

class DeploymentsService {
  async createDeployment(model: string) {
    if (!SUPPORTED_MODELS.includes(model as SupportedModel)) {
      throw new Error('Invalid model. Supported models are "model-a" and "model-b".');
    }

    const deployment = await prisma.deployment.create({
      data: {
        id: generateId(),
        model,
        status: DeploymentStatus.Provisioning,
      },
    });

    this.scheduleProvisioning(deployment.id);

    return deployment;
  }

  async getDeploymentById(id: string) {
    return prisma.deployment.findUnique({ where: { id } });
  }

  async terminateDeployment(id: string) {
    const existingDeployment = await prisma.deployment.findUnique({ where: { id } });

    if (!existingDeployment) {
      return null;
    }

    return prisma.deployment.update({
      where: { id },
      data: {
        status: DeploymentStatus.Terminated,
        terminatedAt: new Date(),
      },
    });
  }

  private scheduleProvisioning(deploymentId: string): void {
    const timeout = setTimeout(async () => {
      const deployment = await prisma.deployment.findUnique({ where: { id: deploymentId } });

      // If someone deleted or terminated it before the timer fired, leave it alone.
      if (!deployment || deployment.status !== DeploymentStatus.Provisioning) {
        return;
      }

      await prisma.deployment.update({
        where: { id: deploymentId },
        data: {
          status: DeploymentStatus.Ready,
          apiKey: generateApiKey(),
          endpointUrl: this.buildEndpointUrl(deploymentId),
        },
      });
    }, getProvisioningDelayMs());

    // Keeps tests and short-lived scripts from hanging just because of this timer.
    timeout.unref();
  }

  private buildEndpointUrl(deploymentId: string): string {
    const port = process.env.PORT ?? '3000';
    return `http://localhost:${port}/v1/${deploymentId}/completions`;
  }
}

export const deploymentsService = new DeploymentsService();
