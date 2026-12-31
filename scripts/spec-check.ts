import fs from "node:fs";

export const SPEC_LANES = ["tiny", "bug", "standard", "governed"] as const;
export type SpecLane = (typeof SPEC_LANES)[number];

const SPEC_STATUSES = [
    "draft",
    "ready",
    "implementing",
    "verifying",
    "reviewable",
    "accepted",
    "released",
] as const;

export type SpecStatus = (typeof SPEC_STATUSES)[number];

export type SpecIssue = {
    code: string;
    message: string;
    requirementId?: string;
    section?: string;
};

export type SpecCheckResult = {
    ok: boolean;
    lane: SpecLane | null;
    issues: SpecIssue[];
};

type Frontmatter = Record<string, string>;

const REQUIRED_METADATA = ["title", "lane", "status", "owner"] as const;
const REQUIRED_SECTIONS = ["Intent", "Non-goals", "Requirements", "Validation", "State and ownership"];

function normalize(value: string): string {
    return value.trim().toLowerCase();
}

function parseFrontmatter(markdown: string): { metadata: Frontmatter; body: string; issues: SpecIssue[] } {
    const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);

    if (!match) {
        return {
            metadata: {},
            body: markdown,
            issues: [
                {
                    code: "FRONTMATTER_MISSING",
                    message: "A spec packet must begin with YAML-style frontmatter.",
                },
            ],
        };
    }

    const metadata: Frontmatter = {};
    const issues: SpecIssue[] = [];

    for (const line of match[1].split(/\r?\n/)) {
        if (!line.trim()) {
            continue;
        }

        const field = line.match(/^([A-Za-z][A-Za-z0-9_-]*):\s*(.*)$/);
        if (!field) {
            issues.push({
                code: "FRONTMATTER_INVALID",
                message: `Frontmatter line is not a simple key/value pair: ${line}`,
            });
            continue;
        }

        metadata[field[1]] = field[2].trim();
    }

    return { metadata, body: markdown.slice(match[0].length), issues };
}

function getSections(markdown: string): Map<string, string> {
    const headings = [...markdown.matchAll(/^##\s+(.+?)\s*$/gm)];
    const sections = new Map<string, string>();

    headings.forEach((heading, index) => {
        const start = (heading.index ?? 0) + heading[0].length;
        const end = headings[index + 1]?.index ?? markdown.length;
        sections.set(heading[1].trim(), markdown.slice(start, end).trim());
    });

    return sections;
}

function sectionBody(sections: Map<string, string>, expected: string): string | undefined {
    const target = normalize(expected);
    for (const [name, body] of sections) {
        if (normalize(name) === target) {
            return body;
        }
    }
    return undefined;
}

function issue(code: string, message: string, extra: Partial<SpecIssue> = {}): SpecIssue {
    return { code, message, ...extra };
}

export function checkSpec(markdown: string, expectedLane?: SpecLane): SpecCheckResult {
    if (expectedLane === "tiny" && markdown.trim() === "") {
        return { ok: true, lane: "tiny", issues: [] };
    }

    const { metadata, body, issues } = parseFrontmatter(markdown);
    const laneValue = metadata.lane as SpecLane | undefined;
    const lane: SpecLane | null = SPEC_LANES.includes(laneValue as SpecLane) ? laneValue ?? null : null;

    for (const field of REQUIRED_METADATA) {
        if (!metadata[field]) {
            issues.push(issue("METADATA_MISSING", `Required metadata field is missing: ${field}`));
        }
    }

    if (metadata.lane && !lane) {
        issues.push(issue("LANE_INVALID", `lane must be one of: ${SPEC_LANES.join(", ")}.`));
    }

    if (expectedLane && metadata.lane && metadata.lane !== expectedLane) {
        issues.push(issue("LANE_MISMATCH", `Expected lane ${expectedLane}, found ${metadata.lane}.`));
    }

    if (metadata.status && !SPEC_STATUSES.includes(metadata.status as SpecStatus)) {
        issues.push(issue("STATUS_INVALID", `status must be one of: ${SPEC_STATUSES.join(", ")}.`));
    }

    if (lane === "tiny") {
        return { ok: issues.length === 0, lane, issues };
    }

    const sections = getSections(body);
    const requiredSections = [...REQUIRED_SECTIONS];
    if (lane === "standard" || lane === "governed") {
        requiredSections.push("Constraints and decisions");
    }
    if (lane === "governed") {
        requiredSections.push("Approval and authority", "Evidence and boundaries");
    }

    for (const requiredSection of requiredSections) {
        if (sectionBody(sections, requiredSection) === undefined) {
            issues.push(issue("SECTION_MISSING", `Required section is missing: ${requiredSection}`, { section: requiredSection }));
        }
    }

    const requirements = sectionBody(sections, "Requirements");
    const validation = sectionBody(sections, "Validation");
    if (requirements !== undefined) {
        const matches = [...requirements.matchAll(/^###\s+(REQ-[A-Z0-9]+(?:-[A-Z0-9]+)*)\s+[—-]\s+.+$/gm)];
        const ids = matches.map((match) => match[1]);

        if (ids.length === 0) {
            issues.push(issue("REQ_MISSING", "Requirements must contain at least one `### REQ-... — ...` heading."));
        }

        const seen = new Set<string>();
        ids.forEach((id, index) => {
            if (seen.has(id)) {
                issues.push(issue("REQ_DUPLICATE", `Requirement identifier is duplicated: ${id}`, { requirementId: id }));
            }
            seen.add(id);

            const start = matches[index].index ?? 0;
            const end = matches[index + 1]?.index ?? requirements.length;
            const block = requirements.slice(start, end);
            if (!/^Acceptance:\s*.+$/m.test(block)) {
                issues.push(issue("ACCEPTANCE_MISSING", `Requirement ${id} must define an Acceptance line.`, { requirementId: id }));
            }

            if (validation !== undefined && !new RegExp(`\\b${id}\\b`).test(validation)) {
                issues.push(issue("REQ_UNVERIFIED", `Validation must identify evidence for ${id}.`, { requirementId: id }));
            }
        });
    }

    return { ok: issues.length === 0, lane, issues };
}

function printResult(path: string, result: SpecCheckResult): void {
    const label = result.ok ? "PASS" : "FAIL";
    console.log(`[spec:check] ${label} ${path} (lane=${result.lane ?? "unknown"})`);
    for (const currentIssue of result.issues) {
        const location = currentIssue.requirementId
            ? ` [${currentIssue.requirementId}]`
            : currentIssue.section
              ? ` [${currentIssue.section}]`
              : "";
        console.log(`- ${currentIssue.code}${location}: ${currentIssue.message}`);
    }
}

function discoverSpecPaths(): string[] {
    const specDirectory = "docs/specs";
    if (!fs.existsSync(specDirectory)) {
        return [];
    }

    return fs
        .readdirSync(specDirectory, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith(".md") && entry.name !== "README.md")
        .map((entry) => `${specDirectory}/${entry.name}`)
        .sort();
}

export function runSpecCheck(args: string[]): number {
    let expectedLane: SpecLane | undefined;
    const paths: string[] = [];

    for (let index = 0; index < args.length; index += 1) {
        const argument = args[index];
        if (argument === "--") {
            continue;
        }
        if (argument === "--lane") {
            const next = args[index + 1];
            if (!next || !SPEC_LANES.includes(next as SpecLane)) {
                console.error(`spec:check: --lane must be one of: ${SPEC_LANES.join(", ")}`);
                return 2;
            }
            expectedLane = next as SpecLane;
            index += 1;
        } else if (argument === "--help" || argument === "-h") {
            console.log("Usage: corepack pnpm spec:check -- [--lane tiny|bug|standard|governed] <spec-path>");
            return 0;
        } else {
            paths.push(argument);
        }
    }

    if (expectedLane === "tiny" && paths.length === 0) {
        printResult("(no packet required)", { ok: true, lane: "tiny", issues: [] });
        return 0;
    }

    if (paths.length === 0) {
        paths.push(...discoverSpecPaths());
        if (paths.length === 0) {
            printResult("(no active packets)", { ok: true, lane: null, issues: [] });
            return 0;
        }
    }

    let exitCode = 0;
    for (const specPath of paths) {
        try {
            const result = checkSpec(fs.readFileSync(specPath, "utf8"), expectedLane);
            printResult(specPath, result);
            if (!result.ok) {
                exitCode = 1;
            }
        } catch (error) {
            console.error(`spec:check: unable to read ${specPath}: ${(error as Error).message}`);
            exitCode = 1;
        }
    }

    return exitCode;
}

if (process.argv[1]?.endsWith("/spec-check.ts") || process.argv[1]?.endsWith("/spec-check.js")) {
    process.exitCode = runSpecCheck(process.argv.slice(2));
}
