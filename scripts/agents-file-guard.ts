import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export type AgentsSnapshot = {
    exists: boolean;
    size: number | null;
    sha256: string | null;
};

export const agentsFilePath = path.join(process.cwd(), 'AGENTS.md');
export const snapshotFilePath = path.join(process.cwd(), 'test-results', '.agents-file-snapshot.json');

export const snapshotForContent = (content: string | null): AgentsSnapshot => ({
    exists: content !== null,
    size: content === null ? null : Buffer.byteLength(content),
    sha256: content === null ? null : crypto.createHash('sha256').update(content).digest('hex')
});

export const readAgentsSnapshot = (): AgentsSnapshot =>
    snapshotForContent(fs.existsSync(agentsFilePath) ? fs.readFileSync(agentsFilePath, 'utf8') : null);

export const agentsSnapshotMatches = (snapshot: AgentsSnapshot, content: string | null) => {
    const current = snapshotForContent(content);
    return current.exists === snapshot.exists && current.size === snapshot.size && current.sha256 === snapshot.sha256;
};

export const writeAgentsSnapshot = () => {
    if (fs.existsSync(snapshotFilePath)) {
        throw new Error('Refusing to start the agents-file guard because a prior snapshot already exists.');
    }

    fs.mkdirSync(path.dirname(snapshotFilePath), { recursive: true });
    fs.writeFileSync(snapshotFilePath, JSON.stringify(readAgentsSnapshot(), null, 2), 'utf8');
};

export const verifyAgentsSnapshot = () => {
    if (!fs.existsSync(snapshotFilePath)) {
        throw new Error('The agents-file guard snapshot is missing; refusing to infer file ownership.');
    }

    const snapshot = JSON.parse(fs.readFileSync(snapshotFilePath, 'utf8')) as AgentsSnapshot;
    const currentContent = fs.existsSync(agentsFilePath) ? fs.readFileSync(agentsFilePath, 'utf8') : null;

    if (!agentsSnapshotMatches(snapshot, currentContent)) {
        throw new Error(
            'AGENTS.md changed during the agents-file guard run. No cleanup or reconstruction was attempted; preserve the file for human review.'
        );
    }

    fs.rmSync(snapshotFilePath);
};
