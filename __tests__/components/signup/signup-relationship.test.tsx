import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { SignupRelationship } from "@/components/signup/signup-relationship";

describe("SignupRelationship", () => {
    it("keeps the Partiful action primary and does not expose email content before disclosure", () => {
        render(
            <SignupRelationship>
                <div data-testid="email-content">Email form</div>
            </SignupRelationship>,
        );

        expect(screen.getByRole("link", { name: "Follow us on Partiful" })).toHaveAttribute(
            "href",
            "https://partiful.com/u/DP5LUHhnO6h071bspIY6",
        );
        expect(screen.getByText("Discover what's next.")).toBeInTheDocument();
        expect(screen.getByText("Prefer email updates?")).toBeInTheDocument();
        expect(screen.queryByTestId("email-content")).not.toBeInTheDocument();
    });

    it("extends the outer ornament lines around the preserved central peak", () => {
        render(
            <SignupRelationship>
                <div>Email form</div>
            </SignupRelationship>,
        );

        expect(document.querySelectorAll('svg[viewBox="0 0 100 42"]')).toHaveLength(2);
        expect(document.querySelector('svg[viewBox="112 0 76 42"]')).toBeInTheDocument();
    });

    it("preserves the mounted email content and entered values through close and reopen", async () => {
        const user = userEvent.setup();

        const PersistedInput = () => (
            <label>
                Email
                <input aria-label="Email" defaultValue="" />
            </label>
        );

        render(
            <SignupRelationship>
                <PersistedInput />
            </SignupRelationship>,
        );

        const summary = screen.getByText("Prefer email updates?");
        await user.click(summary);
        const input = screen.getByRole("textbox", { name: "Email" });
        await user.type(input, "ada@example.com");

        await user.click(summary);
        expect(screen.queryByRole("textbox", { name: "Email" })).not.toBeVisible();

        await user.click(summary);
        expect(screen.getByRole("textbox", { name: "Email" })).toHaveValue("ada@example.com");
    });
});
