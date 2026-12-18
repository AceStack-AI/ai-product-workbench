export function failingChecks(stats, policy) {
    const failures = [];
    if (stats.attempted < policy.minSamples) failures.push('insufficient_samples');
    if (stats.successRate === null || stats.successRate < policy.minSuccessRate) failures.push('quality');
    if (stats.p95Ms === null || stats.p95Ms > policy.maxP95Ms) failures.push('latency');
    if (stats.meanCostCents === null || stats.meanCostCents > policy.maxMeanCostCents) failures.push('cost');
    return failures;
}

export function decideRollout(aggregate, bySegment, policy) {
    const blockers = failingChecks(aggregate, policy).map(reason => ({ segment: 'all', reason }));
    return { state: blockers.length ? 'hold' : 'approve', blockers };
}
