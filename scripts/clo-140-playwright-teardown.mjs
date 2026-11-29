import fs from 'node:fs';
import path from 'node:path';

const AGENTS_FILE = path.join(process.cwd(), 'AGENTS.md');
const START_MARKER = '<!-- BEGIN:nextjs-agent-rules -->';
const END_MARKER = '<!-- END:nextjs-agent-rules -->';

const removeNextManagedBlock = () => {
    if (!fs.existsSync(AGENTS_FILE)) {
        return;
    }

    const content = fs.readFileSync(AGENTS_FILE, 'utf8');
    const start = content.indexOf(START_MARKER);
    const end = content.indexOf(END_MARKER, start);

    if (start === -1 && end === -1) {
        return;
    }

    if (start === -1 || end === -1 || end < start) {
        throw new Error('Refusing to modify AGENTS.md because the Next.js managed block is malformed.');
    }

    const block = content.slice(start, end + END_MARKER.length);
    if (
        !block.includes('# This is NOT the Next.js you know') ||
        !block.includes('This block is written and re-added by `next dev`')
    ) {
        throw new Error(
            'Refusing to modify AGENTS.md because the marked block is not the recognized Next.js generated content.'
        );
    }

    const before = content.slice(0, start).replace(/\n+$/, '');
    const after = content.slice(end + END_MARKER.length).replace(/^\n+/, '');
    const cleaned = after ? `${before}\n\n${after}` : `${before}\n`;

    if (cleaned !== content) {
        fs.writeFileSync(AGENTS_FILE, cleaned, 'utf8');
        console.log('Removed the recognized transient Next.js AGENTS.md block.');
    }
};

export default async function globalTeardown() {
    removeNextManagedBlock();
}
