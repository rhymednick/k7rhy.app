import { cachedSimulation } from '@/lib/voice-lab/cache';
import { requestSchema } from '@/lib/voice-lab/model';
import { SolverError } from '@/lib/voice-lab/ngspice';
import { voiceLabEnabled } from '@/lib/voice-lab/preview';
import { createRateLimiter, visitorKey, voiceLabRateLimit } from '@/lib/voice-lab/rate-limit';

export const runtime = 'nodejs';

const bodyLimit = 4096;
const rateLimit = createRateLimiter(voiceLabRateLimit);

function errorResponse(error: string, status: number) {
    return Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } });
}

async function readBody(request: Request) {
    const reader = request.body?.getReader();
    if (!reader) return undefined;
    const decoder = new TextDecoder('utf-8', { fatal: true });
    let size = 0;
    let text = '';
    try {
        for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            size += value.byteLength;
            if (size > bodyLimit) {
                await reader.cancel();
                throw new SolverError('Configuration is too large.', 413);
            }
            text += decoder.decode(value, { stream: true });
        }
        return JSON.parse(text + decoder.decode()) as unknown;
    } finally {
        reader.releaseLock();
    }
}

export async function POST(request: Request) {
    if (!voiceLabEnabled()) return errorResponse('Voice Lab preview is disabled.', 404);
    const decision = rateLimit(visitorKey(request.headers));
    if (!decision.allowed) {
        return Response.json({ error: 'Too many simulations. Try again in a moment.' }, { status: 429, headers: { 'Cache-Control': 'no-store', 'Retry-After': String(decision.retryAfterSeconds) } });
    }
    if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
        return errorResponse('Send a JSON configuration.', 415);
    }
    if (Number(request.headers.get('content-length')) > bodyLimit) return errorResponse('Configuration is too large.', 413);

    let body: unknown;
    try {
        body = await readBody(request);
    } catch (error) {
        if (error instanceof SolverError) return errorResponse(error.message, error.status);
        return errorResponse('Send a valid JSON configuration.', 400);
    }
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
        const first = parsed.error.issues[0];
        return errorResponse(`Configuration rejected${first.path.length ? ` at ${first.path.join('.')}` : ''}. ${first.message}`, 400);
    }
    try {
        const { result, status } = await cachedSimulation(parsed.data);
        return Response.json(result, { headers: { 'Cache-Control': 'no-store', 'X-Voice-Lab-Cache': status } });
    } catch (error) {
        return error instanceof SolverError ? errorResponse(error.message, error.status) : errorResponse('The simulator is unavailable.', 503);
    }
}
