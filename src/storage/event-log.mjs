import { appendFile, mkdir, readFile } from 'node:fs/promises';
import { dirname } from 'node:path';

export function createEventLog(filename) {
    let tail = Promise.resolve();
    return {
        async append(event) {
            const write = tail.then(async () => {
                await mkdir(dirname(filename), { recursive: true });
                await appendFile(filename, JSON.stringify(event) + '\n', { mode: 0o600 });
            });
            tail = write.catch(() => {});
            return write;
        },
        async read() {
            await tail;
            try {
                const text = await readFile(filename, 'utf8');
                return text.split('\n').filter(Boolean).map(line => JSON.parse(line));
            } catch (error) {
                if (error.code === 'ENOENT') return [];
                throw error;
            }
        },
    };
}
