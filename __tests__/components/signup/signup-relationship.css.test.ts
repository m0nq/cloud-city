import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const normalizeCssContractSyntax = (css: string) => css
    .replace(/#[0-9a-f]{6}/gi, color => color.toUpperCase())
    .replace(/\[role=['"]alert['"]\]/g, '[role="alert"]');

const relationshipCss = normalizeCssContractSyntax(readFileSync(
    resolve(process.cwd(), "src/components/signup/sign-up.module.css"),
    "utf8",
));

const cssRule = (selector: string) => {
    const start = relationshipCss.indexOf(`${selector} {`);
    expect(start).toBeGreaterThanOrEqual(0);

    const end = relationshipCss.indexOf("\n}", start);
    expect(end).toBeGreaterThan(start);

    return relationshipCss.slice(start, end);
};

describe("Original 01 relationship CSS contract", () => {
    it("preserves the accepted resting surface and optical motion values", () => {
        expect(cssRule(".partiful")).toContain("background: #8888DD;");
        expect(cssRule(".partiful")).toContain("border: 1px solid #8888DD;");
        expect(relationshipCss).toContain("112deg");
        expect(relationshipCss).toContain("25% { opacity: .57; }");
        expect(relationshipCss).toContain("65% { opacity: .57; }");
        expect(relationshipCss).toContain("--sweep-time: 520ms;");
        expect(cssRule(".arrow")).toContain("transition: transform 260ms cubic-bezier(.2, .75, .25, 1);");
        expect(relationshipCss).toContain("transform: translate(3px, -3px);");
        expect(cssRule(".glint")).toContain("width: 8px;");
        expect(cssRule(".glint")).toContain("height: 8px;");
        expect(cssRule(".glint")).toContain("color: #FFFFFF;");
        expect(relationshipCss).toContain("animation: glint .19s .37s ease-out both;");
    });

    it("keeps the optical layers owned by the primary Partiful action", () => {
        expect(cssRule(".partiful::before")).toContain("transform: translateX(-110%);");
        expect(cssRule(".partiful:hover::before")).toContain("animation: glass 520ms ease-out both;");
        expect(cssRule(".partiful:hover .arrow")).toContain("transform: translate(3px, -3px);");
        expect(cssRule(".partiful:hover .glint")).toContain("animation: glint .19s .37s ease-out both;");
    });

    it("retains reduced-motion and forced-colors safeguards", () => {
        expect(relationshipCss).toContain("@media (prefers-reduced-motion: reduce)");
        expect(relationshipCss).toContain("@media (forced-colors: active)");
        expect(relationshipCss).toContain("color: LinkText;");
        expect(relationshipCss).toContain("outline: 2px solid Highlight;");
    });

    it("keeps outer linework flexible while preserving the central geometry", () => {
        expect(cssRule(".geometry")).toContain("display: flex;");
        expect(cssRule(".geometry")).toContain("width: min(100%, 21.25rem);");
        expect(cssRule(".geometryLine")).toContain("flex: 1 1 0;");
        expect(cssRule(".geometryPeak")).toContain("width: 4.75rem;");
        expect(cssRule(".geometryPeak")).toContain("height: 2.625rem;");
        expect(cssRule(".actions")).toContain("width: min(100%, 21.25rem);");
        expect(cssRule(".partiful")).toContain("width: 100%;");
    });

    it("keeps the desktop refinement scoped to the relationship section", () => {
        const desktopRefinement = relationshipCss.slice(relationshipCss.indexOf("@media (min-width: 768px)"));

        expect(desktopRefinement).toContain(".relationship {");
        expect(desktopRefinement).toContain("max-width: 70rem;");
        expect(desktopRefinement).toContain("width: min(35rem, 86%);");
        expect(desktopRefinement).toContain("height: 4.9rem;");
        expect(desktopRefinement).toContain("width: 8.875rem;");
        expect(desktopRefinement).toContain("width: min(100%, 47.5rem);");
        expect(desktopRefinement).toContain("width: min(100%, 27.5rem);");
        expect(desktopRefinement).toContain(".email {");
        expect(desktopRefinement).toContain("width: min(100%, 35rem);");
        expect(desktopRefinement).toContain(".formContainer {");
        expect(desktopRefinement).toContain("max-width: 32rem;");
    });

    it("scopes the v0.5 foreground protection to affected relationship text", () => {
        expect(relationshipCss).toContain(
            ".relationship .h2,\n.relationship .intro,\n.relationship .emailSummary,\n.relationship .contentContainer .paragraph,\n.relationship .formContainer .label,\n.relationship .message,\n.relationship [role=\"alert\"]",
        );
        expect(relationshipCss).toContain("text-shadow: 0 0 .375rem rgb(24 24 32 / .88);");
        expect(relationshipCss).toContain("text-shadow: none !important;");
        expect(relationshipCss).not.toContain(".relationship .partiful");
    });
});
