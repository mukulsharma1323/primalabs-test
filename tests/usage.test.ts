import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/prisma';
import { rateLimitService } from '../src/services/rateLimit.service';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('metering and usage', () => {
  beforeEach(async () => {
    rateLimitService.reset();
    await prisma.usageEvent.deleteMany();
    await prisma.deployment.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('records usage from a successful completion and returns aggregated totals', async () => {
    const deploymentResponse = await request(app)
      .post('/deployments')
      .send({ model: 'model-b' });

    await wait(80);

    const readyResponse = await request(app).get(
      `/deployments/${deploymentResponse.body.deployment_id}`,
    );

    const completionResponse = await request(app)
      .post(`/v1/${deploymentResponse.body.deployment_id}/completions`)
      .set('Authorization', `Bearer ${readyResponse.body.api_key}`)
      .send({ prompt: 'Hello from the assignment test suite.' });

    expect(completionResponse.status).toBe(200);
    expect(completionResponse.body.output).toBe('mocked response');
    expect(completionResponse.body.input_tokens).toBeGreaterThan(0);
    expect(completionResponse.body.output_tokens).toBeGreaterThanOrEqual(50);
    expect(completionResponse.body.output_tokens).toBeLessThanOrEqual(200);

    const from = new Date(Date.now() - 60_000).toISOString();
    const to = new Date(Date.now() + 60_000).toISOString();

    const usageResponse = await request(app).get('/usage').query({
      api_key: readyResponse.body.api_key,
      from,
      to,
      group_by: 'model',
    });

    expect(usageResponse.status).toBe(200);
    expect(usageResponse.body.api_key).toBe(readyResponse.body.api_key);
    expect(usageResponse.body.totals.input_tokens).toBe(
      completionResponse.body.input_tokens,
    );
    expect(usageResponse.body.totals.output_tokens).toBe(
      completionResponse.body.output_tokens,
    );
    expect(usageResponse.body.totals.total_tokens).toBe(
      completionResponse.body.input_tokens + completionResponse.body.output_tokens,
    );
    expect(usageResponse.body.breakdown).toHaveLength(1);
    expect(usageResponse.body.breakdown[0].model).toBe('model-b');
  });
});
