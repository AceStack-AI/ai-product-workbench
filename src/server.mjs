import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createEventLog } from './storage/event-log.mjs';
import { createAssistantService } from './app/assistant-service.mjs';
import { createRolloutService } from './app/rollout-service.mjs';
import { router } from './web/router.mjs';
import policy from '../fixtures/release-policy.json' with { type: 'json' };
import fixture from '../fixtures/release-observations.json' with { type: 'json' };

export function createApp({ logPath, observations = fixture, thresholds = policy }) {
    const assistant = createAssistantService(createEventLog(logPath));
    const rollout = createRolloutService(thresholds, observations);
    return createServer(router(assistant, rollout));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    const port = Number(process.env.WORKBENCH_PORT || 4193);
    const logPath = resolve('.workbench/events.jsonl');
    createApp({ logPath }).listen(port, '127.0.0.1', () => {
        console.log(`Support workbench: http://127.0.0.1:${port}`);
    });
}
