import { checkSpec } from "../../scripts/spec-check";

const validStandardSpec = `---
title: Example feature
lane: standard
status: ready
owner: Cloud City team
---

# Example feature

## Intent

Improve a user workflow.

## Non-goals

- No new external integration.

## Requirements

### REQ-001 — The workflow is discoverable

Acceptance: A contributor can find the workflow from the repository guide.

## Constraints and decisions

- Use existing repository tooling.

## Validation

- REQ-001: Run the documentation and checker tests.

## State and ownership

- Status: ready
- Owner: Cloud City team
- Next action: implement
`;

describe("checkSpec", () => {
    it("accepts a complete standard spec packet", () => {
        expect(checkSpec(validStandardSpec)).toEqual({
            ok: true,
            lane: "standard",
            issues: [],
        });
    });

    it("does not add ceremony for a tiny change", () => {
        expect(checkSpec("", "tiny")).toEqual({
            ok: true,
            lane: "tiny",
            issues: [],
        });
    });

    it("requires validation evidence for every requirement", () => {
        const result = checkSpec(validStandardSpec.replace("- REQ-001: Run", "- Run"));

        expect(result.ok).toBe(false);
        expect(result.issues).toContainEqual(
            expect.objectContaining({
                code: "REQ_UNVERIFIED",
                requirementId: "REQ-001",
            }),
        );
    });

    it("requires governed authority and evidence sections", () => {
        const governed = validStandardSpec.replace("lane: standard", "lane: governed");
        const result = checkSpec(governed);

        expect(result.ok).toBe(false);
        expect(result.issues).toEqual(
            expect.arrayContaining([
                expect.objectContaining({ code: "SECTION_MISSING", section: "Approval and authority" }),
                expect.objectContaining({ code: "SECTION_MISSING", section: "Evidence and boundaries" }),
            ]),
        );
    });

    it("rejects duplicate requirement identifiers", () => {
        const duplicate = validStandardSpec.replace(
            "## Constraints and decisions",
            "### REQ-001 — The workflow remains bounded\n\nAcceptance: The boundary is explicit.\n\n## Constraints and decisions",
        );
        const result = checkSpec(duplicate);

        expect(result.ok).toBe(false);
        expect(result.issues).toContainEqual(
            expect.objectContaining({
                code: "REQ_DUPLICATE",
                requirementId: "REQ-001",
            }),
        );
    });
});
