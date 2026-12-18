import assert from 'node:assert/strict';
import { test } from 'node:test';
import { requestDraft, startWorkbench } from './helpers.mjs';

test('serves the workbench and shows a preview before any handoff', async context => {
    const request = await startWorkbench(context);
    assert.match(await (await request('/')).text(), /Support workbench/);
    const draft = await requestDraft(request);
    assert.equal(draft.state, 'awaiting_confirmation');
    const response = await request('/api/confirm', 'POST', { ...draft, approved: false });
    assert.equal(response.status, 409);
});

test('valid first handoff and cancellation remain usable', async context => {
    const request = await startWorkbench(context);
    const draft = await requestDraft(request);
    assert.equal((await request('/api/confirm', 'POST', { ...draft, approved: true })).status, 201);
    const cancelled = await requestDraft(request, 'The replacement parcel has arrived without the tracking note.');
    assert.equal((await request('/api/drafts/' + cancelled.operationId, 'DELETE')).status, 200);
    assert.equal((await request('/api/confirm', 'POST', { ...cancelled, approved: true })).status, 409);
});

test('all-cohort clear fixture returns an approval', async context => {
    const rows = ['standard', 'accessibility'].flatMap(segment => [1,2].map(() => ({
        segment, success: true, elapsedMs: 100, costCents: .2,
    })));
    const request = await startWorkbench(context, { observations: { revision:'clear', rows } });
    assert.equal((await (await request('/api/rollout')).json()).decision.state, 'approve');
});
