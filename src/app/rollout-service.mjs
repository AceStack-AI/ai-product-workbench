import { summarize, summarizeCohorts } from '../domain/cohorts.mjs';
import { decideRollout } from '../domain/rollout.mjs';

export function createRolloutService(policy, fixture) {
    return {
        report() {
            const aggregate = summarize(fixture.rows);
            const segments = summarizeCohorts(fixture.rows, policy.requiredSegments);
            return { revision: fixture.revision, aggregate, segments, decision: decideRollout(aggregate, segments, policy) };
        },
    };
}
