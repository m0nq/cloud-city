import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const relationshipCss = readFileSync(
    resolve(process.cwd(), "src/components/signup/sign-up.module.css"),
    "utf8",
);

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
        expect(cssRule(".relationship::before")).toContain("background: radial-gradient(");
        expect(relationshipCss).toContain(".relationship::before {\n    background: Canvas;");
        expect(relationshipCss).toContain("background: Canvas;");
        expect(relationshipCss).toContain("color: LinkText;");
        expect(relationshipCss).toContain("outline: 2px solid Highlight;");
    });

    it("keeps the ornament at least as wide as the primary action", () => {
        expect(cssRule(".geometry")).toContain("width: min(100%, 340px);");
        expect(cssRule(".actions")).toContain("width: min(100%, 340px);");
        expect(cssRule(".partiful")).toContain("width: 100%;");
    });

    it("keeps the desktop refinement scoped to the relationship section", () => {
        const desktopRefinement = relationshipCss.slice(relationshipCss.indexOf("@media (min-width: 768px)"));

        expect(desktopRefinement).toContain(".relationship {");
        expect(desktopRefinement).toContain("max-width: 1120px;");
        expect(desktopRefinement).toContain("width: min(100%, 560px);");
        expect(desktopRefinement).toContain(".email {");
        expect(desktopRefinement).toContain("width: min(100%, 560px);");
        expect(desktopRefinement).toContain(".formContainer {");
        expect(desktopRefinement).toContain("max-width: 32rem;");
    });
});
