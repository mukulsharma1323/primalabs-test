import type { Request, Response } from 'express';
import { deploymentsService } from '../services/deployments.service';
import { DeploymentStatus } from '../types/deployment';

export const createDeployment = async (request: Request, response: Response) => {
  const { model } = request.body ?? {};

  if (typeof model !== 'string') {
    response.status(400).json({ error: 'Field "model" is required.' });
    return;
  }

  try {
    const deployment = await deploymentsService.createDeployment(model);
    response.status(201).json({
      deployment_id: deployment.id,
      status: deployment.status,
    });
  } catch (error) {
    response.status(400).json({
      error: error instanceof Error ? error.message : 'Unable to create deployment.',
    });
  }
};

export const getDeployment = async (request: Request, response: Response) => {
  const deploymentId = request.params.id;

  if (typeof deploymentId !== 'string') {
    response.status(400).json({ error: 'Deployment id is required.' });
    return;
  }

  const deployment = await deploymentsService.getDeploymentById(deploymentId);

  if (!deployment) {
    response.status(404).json({ error: 'Deployment not found.' });
    return;
  }

  response.json({
    deployment_id: deployment.id,
    status: deployment.status,
    ...(deployment.status === DeploymentStatus.Ready
      ? {
          endpoint_url: deployment.endpointUrl,
          api_key: deployment.apiKey,
        }
      : {}),
  });
};

export const deleteDeployment = async (request: Request, response: Response) => {
  const deploymentId = request.params.id;

  if (typeof deploymentId !== 'string') {
    response.status(400).json({ error: 'Deployment id is required.' });
    return;
  }

  const deployment = await deploymentsService.terminateDeployment(deploymentId);

  if (!deployment) {
    response.status(404).json({ error: 'Deployment not found.' });
    return;
  }

  response.json({
    deployment_id: deployment.id,
    status: deployment.status,
  });
};
