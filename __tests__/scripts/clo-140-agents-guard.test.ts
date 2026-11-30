import { agentsSnapshotMatches, snapshotForContent } from '../../scripts/clo-140-agents-guard';

describe('CLO-140 AGENTS.md ownership guard', () => {
    it('accepts unchanged pre-existing content, including recognized framework blocks', () => {
        const content = '# Founder guidance\n\n<!-- BEGIN:nextjs-agent-rules -->\npre-existing\n';
        const snapshot = snapshotForContent(content);

        expect(agentsSnapshotMatches(snapshot, content)).toBe(true);
    });

    it('rejects generated, concurrent, created, or removed content', () => {
        const snapshot = snapshotForContent('# Founder guidance\n');

        expect(agentsSnapshotMatches(snapshot, '# Founder guidance\n\nGenerated content\n')).toBe(false);
        expect(agentsSnapshotMatches(snapshot, null)).toBe(false);
        expect(agentsSnapshotMatches(snapshotForContent(null), '# New file\n')).toBe(false);
    });
});
