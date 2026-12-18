import { randomUUID } from 'node:crypto';
import { confirmationOutcome, previewFingerprint } from '../domain/operations.mjs';
import { draftHandoff } from './model-adapter.mjs';

export function createAssistantService(log) {
    return {
        async draft({ message, queue }) {
            const data = draftHandoff(message, queue);
            const operationId = randomUUID();
            await log.append({ kind: 'preview', operationId, fingerprint: previewFingerprint(data), ...data });
            return { status: 201, operationId, state: 'awaiting_confirmation', ...data };
        },
        async confirm(input) {
            const events = await log.read();
            const preview = events.find(event => event.operationId === input.operationId && event.kind === 'preview');
            const previous = confirmationOutcome(events, preview, input);
            if (previous) return previous;
            const receipt = randomUUID();
            await log.append({ kind: 'handoff', operationId: input.operationId, receipt, queue: preview.queue, summary: preview.summary });
            return { status: 201, operationId: input.operationId, receipt, state: 'confirmed' };
        },
        async cancel(operationId) {
            const events = await log.read();
            if (!events.some(event => event.operationId === operationId && event.kind === 'preview')) {
                return { status: 404, message: 'Draft not found' };
            }
            if (events.some(event => event.operationId === operationId && event.kind === 'handoff')) {
                return { status: 409, message: 'Already confirmed' };
            }
            await log.append({ kind: 'cancelled', operationId });
            return { status: 200, operationId, state: 'cancelled' };
        },
        async status(operationId) {
            const events = (await log.read()).filter(event => event.operationId === operationId);
            if (!events.length) return { status: 404, message: 'Draft not found' };
            const last = events.at(-1);
            return { status: 200, operationId, receipt: last.receipt,
                state: last.kind === 'handoff' ? 'confirmed' : last.kind === 'cancelled' ? 'cancelled' : 'awaiting_confirmation' };
        },
    };
}
