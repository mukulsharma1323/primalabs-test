import type { Request, Response } from 'express';
import { usageService } from '../services/usage.service';
import type { UsageGroupBy } from '../types/deployment';

export const getUsage = async (request: Request, response: Response) => {
  const apiKey = request.query.api_key;
  const from = request.query.from;
  const to = request.query.to;
  const groupBy = request.query.group_by;

  if (
    typeof apiKey !== 'string' ||
    typeof from !== 'string' ||
    typeof to !== 'string' ||
    typeof groupBy !== 'string'
  ) {
    response.status(400).json({
      error: 'Query params "api_key", "from", "to", and "group_by" are required.',
    });
    return;
  }

  if (groupBy !== 'day' && groupBy !== 'model') {
    response.status(400).json({ error: 'Query param "group_by" must be "day" or "model".' });
    return;
  }

  const fromDate = new Date(from);
  const toDate = new Date(to);

  if (Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime())) {
    response.status(400).json({ error: 'Query params "from" and "to" must be valid ISO dates.' });
    return;
  }

  if (fromDate > toDate) {
    response.status(400).json({ error: '"from" must be earlier than or equal to "to".' });
    return;
  }

  const usage = await usageService.getAggregatedUsage({
    apiKey,
    from: fromDate,
    to: toDate,
    groupBy: groupBy as UsageGroupBy,
  });

  response.json(usage);
};
