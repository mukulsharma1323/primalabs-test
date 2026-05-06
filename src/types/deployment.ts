export const SUPPORTED_MODELS = ['model-a', 'model-b'] as const;

export type SupportedModel = (typeof SUPPORTED_MODELS)[number];

export enum DeploymentStatus {
  Provisioning = 'provisioning',
  Ready = 'ready',
  Terminated = 'terminated',
}

export type UsageGroupBy = 'day' | 'model';
