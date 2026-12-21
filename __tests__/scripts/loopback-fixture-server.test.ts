/** @jest-environment node */

import { spawn, type ChildProcess } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';

const fixtureScript = path.resolve(process.cwd(), 'scripts/loopback-fixture-server.mjs');

const allocatePort = async () => {
    const server = http.createServer();
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();

    if (!address || typeof address === 'string') {
        throw new Error('Unable to allocate a loopback test port.');
    }

    const port = address.port;
    await new Promise<void>((resolve, reject) => server.close(error => (error ? reject(error) : resolve())));
    return port;
};

const startFixture = (environment: Record<string, string>) => {
    const child: ChildProcess = spawn(process.execPath, [fixtureScript], {
        cwd: process.cwd(),
        env: {
            PATH: process.env.PATH || '',
            HOME: process.env.HOME || '',
            TMPDIR: process.env.TMPDIR || '/tmp',
            NODE_ENV: 'test',
            ...environment
        },
        stdio: 'pipe'
    });
    if (!child.stdout || !child.stderr) {
        throw new Error('The fixture process did not expose piped output.');
    }
    let output = '';
    child.stdout.on('data', (chunk: Buffer) => {
        output += chunk.toString();
    });
    child.stderr.on('data', (chunk: Buffer) => {
        output += chunk.toString();
    });

    return { child, output: () => output };
};

const waitForChildClose = (child: ChildProcess, timeoutMs: number) =>
    new Promise<number | null | undefined>(resolve => {
        const timer = setTimeout(() => {
            child.removeListener('close', onClose);
            resolve(undefined);
        }, timeoutMs);

        const onClose = (code: number | null) => {
            clearTimeout(timer);
            resolve(code);
        };

        child.once('close', onClose);
    });

const stopFixture = async (child: ChildProcess) => {
    if (child.exitCode !== null) return;

    let closeCode = waitForChildClose(child, 1_000);
    child.kill('SIGTERM');
    let result = await closeCode;
    if (result !== undefined) return;

    closeCode = waitForChildClose(child, 1_000);
    child.kill('SIGKILL');
    result = await closeCode;
    if (result === undefined) {
        throw new Error('The fixture process did not stop after SIGKILL.');
    }
};

const waitForClose = async (child: ChildProcess, timeoutMs = 5_000) => {
    const exitCode = await waitForChildClose(child, timeoutMs);
    if (exitCode === undefined) {
        throw new Error('The conflicting fixture process did not exit; it may have bound a port.');
    }
    return exitCode;
};

const waitForHealth = async (port: number, child: ChildProcess) => {
    for (let attempt = 0; attempt < 20; attempt += 1) {
        try {
            const response = await fetch(`http://127.0.0.1:${port}/health`, {
                signal: AbortSignal.timeout(250)
            });
            if (response.ok) return;
        } catch {
            // The fixture may still be starting.
        }

        if (child.exitCode !== null) break;
        await new Promise(resolve => setTimeout(resolve, 100));
    }

    throw new Error('The loopback fixture did not become healthy.');
};

describe('loopback fixture port aliases', () => {
    it('starts with equivalent numeric representations before binding', async () => {
        const port = await allocatePort();
        const { child } = startFixture({
            CC_FIXTURE_PORT: `${port}.0`,
            CLO140_FIXTURE_PORT: `${port}`
        });

        try {
            await waitForHealth(port, child);
        } finally {
            await stopFixture(child);
        }
    });

    it('fails before binding when numeric aliases conflict', async () => {
        const port = await allocatePort();
        const { child, output } = startFixture({
            CC_FIXTURE_PORT: `${port}`,
            CLO140_FIXTURE_PORT: `${port + 1}`
        });

        try {
            const exitCode = await waitForClose(child);
            expect(exitCode).not.toBe(0);
            expect(output()).toContain('Conflicting environment variables: CC_FIXTURE_PORT and CLO140_FIXTURE_PORT');
        } finally {
            await stopFixture(child);
        }
    });
});
