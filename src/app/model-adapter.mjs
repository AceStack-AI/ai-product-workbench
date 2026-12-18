const queueNames = Object.freeze({
    delivery: 'Delivery operations',
    accounts: 'Account support',
    general: 'Support triage',
});

export function draftHandoff(message, queue) {
    if (typeof message !== 'string' || message.trim().length < 12) {
        throw new TypeError('Enter a description of at least 12 characters.');
    }
    if (!Object.hasOwn(queueNames, queue)) throw new TypeError('Choose a supported support queue.');
    const cleaned = message.trim().replace(/\s+/g, ' ').slice(0, 240);
    return {
        summary: `Customer follow-up: ${cleaned}`,
        queue,
        queueLabel: queueNames[queue],
        model: 'offline-support-draft-v1',
    };
}
