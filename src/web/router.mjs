import { readFile } from 'node:fs/promises';
import { readJson, sendJson } from './http.mjs';

const asset = {
    '/': ['index.html','text/html; charset=utf-8'],
    '/client.mjs': ['client.mjs','text/javascript; charset=utf-8'],
    '/rollout.mjs': ['rollout-view.mjs','text/javascript; charset=utf-8'],
};

export function router(assistant, rollout) {
    return async (request, response) => {
        const url = new URL(request.url, 'http://127.0.0.1');
        const page = asset[url.pathname];
        try {
            if (request.method === 'GET' && page) {
                const contents = await readFile(new URL(page[0], import.meta.url));
                response.writeHead(200, { 'Content-Type': page[1], 'Content-Security-Policy': "default-src 'self'" });
                return response.end(contents);
            }
            const match = /^\/api\/drafts\/([a-f0-9-]{36})$/.exec(url.pathname);
            if (request.method === 'POST' && url.pathname === '/api/drafts') {
                return sendJson(response, await assistant.draft(await readJson(request)));
            }
            if (request.method === 'POST' && url.pathname === '/api/confirm') {
                return sendJson(response, await assistant.confirm(await readJson(request)));
            }
            if (request.method === 'GET' && match) return sendJson(response, await assistant.status(match[1]));
            if (request.method === 'DELETE' && match) return sendJson(response, await assistant.cancel(match[1]));
            if (request.method === 'GET' && url.pathname === '/api/rollout') return sendJson(response, rollout.report());
            return sendJson(response, { status: 404, message: 'Unknown route' });
        } catch (error) {
            const invalid = error instanceof TypeError;
            return sendJson(response, { status: invalid ? 400 : 500, message: invalid ? error.message : 'Request could not be saved' });
        }
    };
}
