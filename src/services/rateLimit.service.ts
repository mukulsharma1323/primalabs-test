type RateLimitEntry = {
  timestamps: number[];
};

class RateLimitService {
  private readonly requests = new Map<string, RateLimitEntry>();

  constructor(
    private readonly limit = 100,
    private readonly windowMs = 60_000,
  ) {}

  isAllowed(key: string): boolean {
    const now = Date.now();
    const entry = this.requests.get(key) ?? { timestamps: [] };
    // Drop anything outside the current window before we count this request.
    const recentTimestamps = entry.timestamps.filter(
      (timestamp) => now - timestamp < this.windowMs,
    );

    if (recentTimestamps.length >= this.limit) {
      this.requests.set(key, { timestamps: recentTimestamps });
      return false;
    }

    recentTimestamps.push(now);
    this.requests.set(key, { timestamps: recentTimestamps });
    return true;
  }

  reset(): void {
    this.requests.clear();
  }
}

export const rateLimitService = new RateLimitService();
