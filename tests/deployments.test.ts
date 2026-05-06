import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/prisma';
import { rateLimitService } from '../src/services/rateLimit.service';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('deployment lifecycle', () => {
  beforeEach(async () => {
    rateLimitService.reset();
    await prisma.usageEvent.deleteMany();
    await prisma.deployment.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('creates, provisions, and terminates a deployment', async () => {
    const createResponse = await request(app)
      .post('/deployments')
      .send({ model: 'model-a' });

    expect(createResponse.status).toBe(201);
    expect(createResponse.body.status).toBe('provisioning');
    expect(createResponse.body.deployment_id).toBeTruthy();

    await wait(80);

    const getResponse = await request(app).get(
      `/deployments/${createResponse.body.deployment_id}`,
    );

    expect(getResponse.status).toBe(200);
    expect(getResponse.body.status).toBe('ready');
    expect(getResponse.body.endpoint_url).toContain(
      `/v1/${createResponse.body.deployment_id}/completions`,
    );
    expect(getResponse.body.api_key).toBeTruthy();

    const deleteResponse = await request(app).delete(
      `/deployments/${createResponse.body.deployment_id}`,
    );

    expect(deleteResponse.status).toBe(200);
    expect(deleteResponse.body.status).toBe('terminated');
  });
});
