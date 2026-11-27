import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const relationshipCss = readFileSync(
    resolve(process.cwd(), "src/components/signup/sign-up.module.css"),
    "utf8",
);

describe("Original 01 relationship CSS contract", () => {
    it("preserves the accepted resting surface and optical motion values", () => {
        expect(relationshipCss).toContain("background: #8888DD;");
        expect(relationshipCss).toContain("border: 1px solid #8888DD;");
        expect(relationshipCss).toContain("112deg");
        expect(relationshipCss).toContain("25% { opacity: .57; }");
        expect(relationshipCss).toContain("65% { opacity: .57; }");
        expect(relationshipCss).toContain("--sweep-time: 520ms;");
        expect(relationshipCss).toContain("transition: transform 260ms cubic-bezier(.2, .75, .25, 1);");
        expect(relationshipCss).toContain("transform: translate(3px, -3px);");
        expect(relationshipCss).toContain("width: 8px;");
        expect(relationshipCss).toContain("height: 8px;");
        expect(relationshipCss).toContain("color: #FFFFFF;");
        expect(relationshipCss).toContain("animation: glint .19s .37s ease-out both;");
    });

    it("retains reduced-motion and forced-colors safeguards", () => {
        expect(relationshipCss).toContain("@media (prefers-reduced-motion: reduce)");
        expect(relationshipCss).toContain("@media (forced-colors: active)");
        expect(relationshipCss).toContain("background: Canvas;");
        expect(relationshipCss).toContain("color: LinkText;");
        expect(relationshipCss).toContain("outline: 2px solid Highlight;");
    });
});
