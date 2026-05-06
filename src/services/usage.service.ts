import { prisma } from '../prisma';
import { type UsageGroupBy } from '../types/deployment';
import { calculateEstimatedCost } from '../utils/cost';

type UsageQuery = {
  apiKey: string;
  from: Date;
  to: Date;
  groupBy: UsageGroupBy;
};

type UsageBucket = {
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  day?: string;
  model?: string;
};

type UsageBreakdownItem = UsageBucket & {
  estimated_cost: number;
};

class UsageService {
  async getAggregatedUsage({ apiKey, from, to, groupBy }: UsageQuery) {
    const usageEvents = await prisma.usageEvent.findMany({
      where: {
        apiKey,
        timestamp: {
          gte: from,
          lte: to,
        },
      },
      orderBy: {
        timestamp: 'asc',
      },
    });

    const totals = usageEvents.reduce(
      (accumulator, event) => {
        accumulator.input_tokens += event.inputTokens;
        accumulator.output_tokens += event.outputTokens;
        accumulator.total_tokens += event.inputTokens + event.outputTokens;
        return accumulator;
      },
      {
        input_tokens: 0,
        output_tokens: 0,
        total_tokens: 0,
      },
    );

    const buckets = new Map<string, UsageBucket>();

    for (const event of usageEvents) {
      // Use a plain YYYY-MM-DD key for daily rollups so the response stays predictable.
      const key =
        groupBy === 'day'
          ? event.timestamp.toISOString().slice(0, 10)
          : event.model;
      const bucket = buckets.get(key) ?? {
        input_tokens: 0,
        output_tokens: 0,
        total_tokens: 0,
        ...(groupBy === 'day' ? { day: key } : { model: key }),
      };

      bucket.input_tokens += event.inputTokens;
      bucket.output_tokens += event.outputTokens;
      bucket.total_tokens += event.inputTokens + event.outputTokens;
      buckets.set(key, bucket);
    }

    const breakdown = Array.from(buckets.values()).map((bucket) => ({
      ...bucket,
      estimated_cost: calculateEstimatedCost(
        bucket.input_tokens,
        bucket.output_tokens,
      ),
    }));

    return {
      api_key: apiKey,
      from: from.toISOString(),
      to: to.toISOString(),
      group_by: groupBy,
      totals: {
        ...totals,
        estimated_cost: calculateEstimatedCost(
          totals.input_tokens,
          totals.output_tokens,
        ),
      },
      breakdown,
    };
  }
}

export const usageService = new UsageService();
