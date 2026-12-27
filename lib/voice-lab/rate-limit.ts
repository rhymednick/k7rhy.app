// Per-visitor token bucket for the simulation API. Each server instance keeps its own
// buckets, so the limit applies per instance and resets when an instance restarts.
export type RateLimitOptions = { capacity: number; refillPerSecond: number; maxVisitors: number };
export type RateDecision = { allowed: true } | { allowed: false; retryAfterSeconds: number };

// A burst covers fast knob movement (the page waits 180 ms between requests);
// the refill rate sustains about two comparisons a second.
export const voiceLabRateLimit: RateLimitOptions = { capacity: 30, refillPerSecond: 2, maxVisitors: 10000 };

export function createRateLimiter({ capacity, refillPerSecond, maxVisitors }: RateLimitOptions, now: () => number = Date.now) {
    const buckets = new Map<string, { tokens: number; updated: number }>();

    return (visitor: string): RateDecision => {
        const time = now();
        const previous = buckets.get(visitor);
        const tokens = previous ? Math.min(capacity, previous.tokens + ((time - previous.updated) / 1000) * refillPerSecond) : capacity;
        // Reinsert so the least recently seen visitor is dropped first.
        buckets.delete(visitor);
        if (tokens < 1) {
            buckets.set(visitor, { tokens, updated: time });
            return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((1 - tokens) / refillPerSecond)) };
        }
        buckets.set(visitor, { tokens: tokens - 1, updated: time });
        if (buckets.size > maxVisitors) buckets.delete(buckets.keys().next().value!);
        return { allowed: true };
    };
}

// Netlify reports the connecting address in its own header. Other hosts usually set
// X-Forwarded-For, whose first entry is the client. Requests with neither share a bucket.
export function visitorKey(headers: Headers) {
    const direct = headers.get('x-nf-client-connection-ip')?.trim();
    const forwarded = headers.get('x-forwarded-for')?.split(',')[0].trim();
    return direct || forwarded || 'unknown';
}
