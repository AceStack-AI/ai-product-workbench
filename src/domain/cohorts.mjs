export function summarize(items) {
    const attempted = items.length;
    const accepted = items.filter(item => item.success === true && item.fallback !== 'failed').length;
    const elapsed = items.map(item => item.elapsedMs).filter(Number.isFinite).sort((a, b) => a - b);
    const charged = items.map(item => item.costCents).filter(Number.isFinite);
    return {
        attempted, accepted, successRate: attempted ? accepted / attempted : null,
        p95Ms: elapsed.length ? elapsed[Math.ceil(.95 * elapsed.length) - 1] : null,
        meanCostCents: charged.length ? charged.reduce((sum, value) => sum + value, 0) / charged.length : null,
    };
}

export function summarizeCohorts(items, requiredSegments) {
    return Object.fromEntries(requiredSegments.map(segment => [
        segment, summarize(items.filter(item => item.segment === segment)),
    ]));
}
