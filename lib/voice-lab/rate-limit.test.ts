import { describe, expect, it } from 'vitest';
import { createRateLimiter, visitorKey } from './rate-limit';

describe('Voice Lab rate limit', () => {
    it('allows a burst, then refuses until tokens refill', () => {
        let time = 0;
        const limit = createRateLimiter({ capacity: 3, refillPerSecond: 2, maxVisitors: 10 }, () => time);
        expect([limit('a'), limit('a'), limit('a')].every((decision) => decision.allowed)).toBe(true);
        expect(limit('a')).toEqual({ allowed: false, retryAfterSeconds: 1 });
        time += 500;
        expect(limit('a').allowed).toBe(true);
        expect(limit('a').allowed).toBe(false);
    });

    it('keeps visitors separate', () => {
        const limit = createRateLimiter({ capacity: 1, refillPerSecond: 1, maxVisitors: 10 }, () => 0);
        expect(limit('a').allowed).toBe(true);
        expect(limit('a').allowed).toBe(false);
        expect(limit('b').allowed).toBe(true);
    });

    it('forgets the least recently seen visitor beyond the tracking limit', () => {
        const limit = createRateLimiter({ capacity: 1, refillPerSecond: 0.001, maxVisitors: 2 }, () => 0);
        limit('a');
        limit('b');
        limit('c');
        expect(limit('a').allowed).toBe(true);
        expect(limit('c').allowed).toBe(false);
    });

    it('identifies visitors by the Netlify client address, then the first forwarded address', () => {
        expect(visitorKey(new Headers({ 'x-nf-client-connection-ip': '203.0.113.5', 'x-forwarded-for': '198.51.100.1' }))).toBe('203.0.113.5');
        expect(visitorKey(new Headers({ 'x-forwarded-for': '198.51.100.1, 10.0.0.1' }))).toBe('198.51.100.1');
        expect(visitorKey(new Headers())).toBe('unknown');
    });
});
