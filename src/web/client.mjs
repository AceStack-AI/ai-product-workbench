import { showRollout } from './rollout.mjs';

const form = document.querySelector('#draft-form');
const panel = document.querySelector('#preview');
const status = document.querySelector('#status');
const confirm = document.querySelector('#confirm');
const cancel = document.querySelector('#cancel');
let draft = null;

async function request(path, init) {
    const response = await fetch(path, { ...init, headers: { 'Content-Type': 'application/json' } });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message);
    return result;
}

form.addEventListener('submit', async event => {
    event.preventDefault();
    status.textContent = '';
    try {
        draft = await request('/api/drafts', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(form))) });
        panel.hidden = false;
        document.querySelector('#draft-summary').textContent = draft.summary;
        confirm.disabled = false;
    } catch (error) { status.textContent = error.message; }
});

confirm.addEventListener('click', async () => {
    if (!draft) return;
    confirm.disabled = true;
    try {
        const receipt = await request('/api/confirm', { method: 'POST', body: JSON.stringify({ ...draft, approved: true }) });
        status.textContent = 'Handoff sent. Receipt ' + receipt.receipt;
        panel.hidden = true;
    } catch (error) {
        status.textContent = error.message;
        confirm.disabled = false;
    }
});

cancel.addEventListener('click', async () => {
    if (!draft) return;
    try {
        await request('/api/drafts/' + draft.operationId, { method: 'DELETE' });
        panel.hidden = true;
        draft = null;
        status.textContent = 'Draft cancelled.';
    } catch (error) { status.textContent = error.message; }
});

document.querySelector('#evaluate').addEventListener('click', () => {
    void showRollout(request, document.querySelector('#rollout'));
});
