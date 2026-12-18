export async function readJson(request) {
    let text = '';
    for await (const chunk of request) {
        text += chunk;
        if (Buffer.byteLength(text) > 8_192) throw new TypeError('Request is too large.');
    }
    try {
        return JSON.parse(text);
    } catch {
        throw new TypeError('Send a valid JSON request.');
    }
}

export function sendJson(response, result) {
    const { status = 200, ...body } = result;
    response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    response.end(JSON.stringify(body));
}
