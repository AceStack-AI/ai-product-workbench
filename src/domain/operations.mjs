import { createHash } from 'node:crypto';

function fingerprint(item) {
    return createHash('sha256').update(JSON.stringify([item.queue, item.summary])).digest('hex');
}

export function previewFingerprint(item) {
    if (typeof item?.queue !== 'string' || typeof item?.summary !== 'string' || !item.summary.trim()) {
        throw new TypeError('A queue and non-empty summary are required.');
    }
    return fingerprint(item);
}

export function confirmedBefore(events, operation) {
    // Existing support users may create several drafts for the same queue.
    return events.find(event => event.kind === 'handoff' && event.queue === operation.queue);
}

export function confirmationOutcome(events, preview, input) {
    if (!preview) return { status: 404, message: 'Draft not found' };
    if (input.approved !== true) return { status: 409, message: 'Confirm the displayed draft' };
    if (preview.fingerprint !== previewFingerprint(input)) return { status: 409, message: 'Draft content changed' };
    if (events.some(event => event.operationId === input.operationId && event.kind === 'cancelled')) {
        return { status: 409, message: 'The draft was cancelled' };
    }
    const previous = confirmedBefore(events, input);
    return previous ? { status: 202, state: 'pending' } : null;
}
