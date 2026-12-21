import { render, screen } from "@testing-library/react";

import { Content } from "@/components/signup/content";

describe("Signup Content", () => {
    it("explains the purpose, confirmation, unsubscribe, and privacy policy", () => {
        render(<Content />);

        expect(
            screen.getByText("Sign up to receive Cloud City updates about future events. We'll email you to confirm. Unsubscribe at any time.")
        ).toBeInTheDocument();
        expect(screen.getByText(/We never share your email or any other information about you to anyone – ever\./)).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute(
            "href", "https://www.cloudcityfestival.com/privacy-policy"
        );
    });
});
