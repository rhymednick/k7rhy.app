import { afterEach, describe, expect, it, vi } from 'vitest';
import { voiceLabRateLimit } from '@/lib/voice-lab/rate-limit';
import { POST } from './route';

const request = (address: string) => new Request('http://localhost/api/voice-lab', { method: 'POST', headers: { 'content-type': 'text/plain', 'x-nf-client-connection-ip': address }, body: 'x' });

afterEach(() => vi.unstubAllEnvs());

describe('Voice Lab API rate limit', () => {
    it('refuses a visitor after the burst allowance and leaves others alone', async () => {
        vi.stubEnv('VOICE_LAB_PREVIEW', '1');
        for (let index = 0; index < voiceLabRateLimit.capacity; index += 1) {
            expect((await POST(request('203.0.113.7'))).status).toBe(415);
        }
        const refused = await POST(request('203.0.113.7'));
        expect(refused.status).toBe(429);
        expect(Number(refused.headers.get('retry-after'))).toBeGreaterThanOrEqual(1);
        expect((await POST(request('203.0.113.8'))).status).toBe(415);
    });

    it('stays hidden when the preview is off', async () => {
        vi.stubEnv('NODE_ENV', 'production');
        vi.stubEnv('VOICE_LAB_PREVIEW', '');
        expect((await POST(request('203.0.113.9'))).status).toBe(404);
    });
});
