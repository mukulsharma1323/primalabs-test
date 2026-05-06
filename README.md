# Usage-Based API Platform

## 1. Setup & run instructions

### Environment

Use the included `.env`:

```env
DATABASE_URL="file:./dev.db"
PORT=3000
PROVISIONING_DELAY_MS=10000
```

### Install and run

```bash
npm install
npx prisma migrate dev
npm run dev
```

### Run tests

```bash
npm test
```

Implemented tests:

- `tests/deployments.test.ts`: covers the deployment lifecycle from provisioning to ready to terminated.
- `tests/usage.test.ts`: covers a successful completion request and verifies that usage aggregation includes the metered tokens.

### Sample curl commands

Create a deployment:

```bash
curl -X POST http://localhost:3000/deployments \
  -H "Content-Type: application/json" \
  -d '{"model":"model-a"}'
```

Get deployment status:

```bash
curl http://localhost:3000/deployments/<deployment_id>
```

Call completions:

```bash
curl -X POST http://localhost:3000/v1/<deployment_id>/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <api_key>" \
  -d '{"prompt":"Write a short hello world response."}'
```

Fetch usage:

```bash
curl "http://localhost:3000/usage?api_key=<api_key>&from=2026-01-01T00:00:00.000Z&to=2026-12-31T23:59:59.999Z&group_by=model"
```

Terminate a deployment:

```bash
curl -X DELETE http://localhost:3000/deployments/<deployment_id>
```

## 2. Data model — schema and why this structure was chosen

### Schema

`Deployment`

- `id`: primary key for the deployment
- `model`: requested model name
- `status`: provisioning lifecycle state
- `apiKey`: generated when the deployment becomes ready
- `endpointUrl`: generated when the deployment becomes ready
- `createdAt`, `updatedAt`: operational timestamps
- `terminatedAt`: soft-delete style termination marker

`UsageEvent`

- `id`: primary key for the usage event
- `apiKey`: API key used for the request
- `deploymentId`: owning deployment
- `model`: copied from the deployment at write time
- `inputTokens`, `outputTokens`: metering payload
- `timestamp`: event creation time

### Why this structure

- `Deployment` models the lifecycle cleanly without hard deletes, which preserves billing history and operational state.
- `UsageEvent` is append-only and captures the fields needed for both billing and future analytics.
- Storing `model` directly on `UsageEvent` avoids an extra join for common aggregations and preserves historical correctness if deployment metadata changes later.
- Indexes on `(apiKey, timestamp)` and `(deploymentId, timestamp)` support the main lookup patterns for usage queries and operational inspection.

## 3. How I would scale the metering pipeline to 10,000 requests/second

- Run stateless API servers behind a load balancer so request handling scales horizontally.
- Replace the in-memory rate limiter with Redis for distributed rate limiting across instances.
- Move usage ingestion onto Kafka, SQS, or Pub/Sub so completion serving stays fast even under bursty traffic.
- Batch usage writes instead of writing each event synchronously to reduce database write amplification.
- Move analytics storage to Postgres with partitioning, or to ClickHouse or BigQuery for heavier reporting workloads.
- Build pre-aggregated hourly and daily usage tables for faster billing and dashboard queries.
- Add idempotency keys or request IDs so retries do not create duplicate billing events.
- Add monitoring, dead-letter queues, and replayable event logs so failed usage events can be recovered safely.

## 4. What I would do differently with more time

- Add more negative-path tests for invalid API keys, wrong deployment keys, provisioning conflicts, and rate limiting.
- Introduce stronger request validation with a schema library like Zod.
- Add structured logging and request correlation IDs.
- Split domain errors into explicit typed error classes instead of returning lightweight result objects from services.
- Add a couple more edge-case API tests around malformed requests.

## 5. Trade-offs I made and why

- SQLite was chosen for fast local setup and a low-friction reviewer experience.
- The in-memory rate limiter is intentionally simple, but it is not safe for multi-instance deployments.
- `setTimeout`-based provisioning is enough for simulation, but production systems would use background jobs or workers.
- Usage writes are synchronous in this assignment for correctness and simplicity, but at scale they would move to an async ingestion pipeline.
- Usage aggregation is done in application code because the expected dataset is small; a production system would shift more of this into purpose-built data stores or pre-aggregations.

## 6. AI assistance used

AI was used as an implementation assistant for scaffolding, development, iteration, and verification support. The final code, project structure, test coverage, and README content were reviewed and shaped to match the assignment requirements, with deliberate trade-offs kept visible in this document.
