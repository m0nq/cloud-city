import { render, screen } from "@testing-library/react";

import { Content } from "@/components/signup/content";

describe("Signup Content", () => {
    it("preserves the purpose and explains confirmation, unsubscribe, and privacy policy", () => {
        render(<Content />);

        expect(screen.getByText("Sign up to receive Cloud City updates about future events.")).toBeInTheDocument();
        const privacyLink = screen.getByRole("link", { name: "Privacy Policy" });
        expect(privacyLink).toHaveAttribute(
            "href", "https://www.cloudcityfestival.com/privacy-policy"
        );
        expect(privacyLink.closest("p")).toHaveTextContent(
            "Look out for an email to confirm your subscription. Unsubscribe at any time. Privacy Policy"
        );
        expect(screen.queryByText(/We never share your email or any other information about you to anyone – ever\./)).not.toBeInTheDocument();
    });
});
