import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

jest.mock("@/utils/api/mailer-actions", () => ({
    subscribeMember: jest.fn(),
}));

jest.mock("@/utils/analytics-config", () => ({
    isProduction: false,
    isOptionalAnalyticsSuspended: true,
}));

import CallToActionForm from "@/components/signup/call-to-action-form";
import { subscribeMember } from "@/utils/api/mailer-actions";

const mockSubscribeMember = subscribeMember as jest.Mock;

const inclusiveNameCases = [
    ["precomposed accents", "Élodie", "O’Connor"],
    ["straight apostrophes", "D'Angelo", "O'Connor"],
    ["curly apostrophes", "D’Angelo", "O’Connor"],
    ["decomposed combining marks", "Jose\u0301", "A\u0301lvarez"],
] as const;

describe("CallToActionForm", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        (window as any).gtag = jest.fn();
    });

    afterEach(() => {
        delete (window as any).gtag;
        jest.restoreAllMocks();
    });

    it("shows an email validation error and blocks submit when the required field is missing", async () => {
        const user = userEvent.setup();
        render(<CallToActionForm />);

        await user.click(screen.getByRole("button", { name: "Subscribe" }));

        expect(await screen.findByText("We'll need a valid email")).toBeInTheDocument();
        expect(mockSubscribeMember).not.toHaveBeenCalled();
    });

    it("forwards native required, invalid and error-description semantics", async () => {
        const user = userEvent.setup();
        render(<CallToActionForm />);

        const firstName = screen.getByLabelText("First Name (Optional)");
        const email = screen.getByLabelText("Email");

        expect(firstName).not.toBeRequired();
        expect(firstName).not.toHaveAttribute("aria-required");
        expect(email).toBeRequired();
        expect(email).toHaveAttribute("aria-required", "true");

        await user.click(screen.getByRole("button", { name: "Subscribe" }));

        expect(firstName).toHaveAttribute("aria-invalid", "false");
        expect(email).toHaveAttribute("aria-invalid", "true");
        expect(email).toHaveAttribute("aria-describedby", "email-error");
        expect(document.getElementById("email-error")).toHaveTextContent("We'll need a valid email");
    });

    it("shows a validation error for an invalid first name", async () => {
        const user = userEvent.setup();
        render(<CallToActionForm />);

        await user.type(screen.getByLabelText("First Name (Optional)"), "Ada1");
        await user.type(screen.getByLabelText("Email"), "ada@example.com");
        await user.click(screen.getByRole("button", { name: "Subscribe" }));

        expect(await screen.findByText("Only letters, spaces, apostrophes, or hyphens please")).toBeInTheDocument();
        expect(mockSubscribeMember).not.toHaveBeenCalled();
    });

    it.each(inclusiveNameCases)("accepts %s without client-side rejection", async (_label, firstName) => {
        const user = userEvent.setup();
        mockSubscribeMember.mockResolvedValueOnce({ ok: true });
        render(<CallToActionForm />);

        await user.type(screen.getByLabelText("First Name (Optional)"), firstName);
        await user.type(screen.getByLabelText("Email"), "jose@example.com");
        await user.click(screen.getByRole("button", { name: "Subscribe" }));

        if (firstName === "Jose\u0301") {
            expect([...firstName].map(character => character.codePointAt(0))).toEqual([
                0x4a,
                0x6f,
                0x73,
                0x65,
                0x301,
            ]);
            expect(firstName).not.toBe(firstName.normalize("NFC"));
        }

        expect(mockSubscribeMember).toHaveBeenCalledWith({
            firstName,
            email: "jose@example.com",
            other: "",
        });
        expect(await screen.findByRole("status")).toBeInTheDocument();
    });

    it("submits with only email when first name is blank", async () => {
        const user = userEvent.setup();
        mockSubscribeMember.mockResolvedValueOnce({ ok: true });
        render(<CallToActionForm />);

        await user.type(screen.getByLabelText("Email"), "ada@example.com");
        await user.click(screen.getByRole("button", { name: "Subscribe" }));

        expect(mockSubscribeMember).toHaveBeenCalledWith({
            firstName: "",
            email: "ada@example.com",
            other: "",
        });
        expect(await screen.findByRole("status")).toBeInTheDocument();
    });

    it("blocks submit when honeypot field is filled", async () => {
        const user = userEvent.setup();
        render(<CallToActionForm />);

        await user.type(screen.getByLabelText("First Name (Optional)"), "Test");
        await user.type(screen.getByLabelText("Email"), "test@example.com");
        await user.type(screen.getByPlaceholderText("Other"), "bot-input");
        await user.click(screen.getByRole("button", { name: "Subscribe" }));

        await waitFor(() => {
            expect(mockSubscribeMember).not.toHaveBeenCalled();
        });
    });

    it("shows success confirmation after successful submit", async () => {
        const user = userEvent.setup();
        const fetchSpy = jest.spyOn(global, "fetch");
        mockSubscribeMember.mockResolvedValueOnce({ ok: true });

        render(<CallToActionForm />);

        await user.type(screen.getByLabelText("First Name (Optional)"), "Ada");
        await user.type(screen.getByLabelText("Email"), "ada@example.com");
        await user.click(screen.getByRole("button", { name: "Subscribe" }));

        expect(mockSubscribeMember).toHaveBeenCalledWith({
            firstName: "Ada",
            email: "ada@example.com",
            other: "",
        });
        expect(await screen.findByText(/Check your email to confirm your subscription/i)).toBeInTheDocument();
        expect(screen.getByRole("status")).toHaveTextContent(/Check your email to confirm your subscription/i);
        expect(fetchSpy).not.toHaveBeenCalled();
        expect((window as any).gtag).not.toHaveBeenCalled();
    });

    it("shows inline error message when submit fails", async () => {
        const user = userEvent.setup();
        mockSubscribeMember.mockResolvedValueOnce({ ok: false });

        render(<CallToActionForm />);

        await user.type(screen.getByLabelText("First Name (Optional)"), "Ada");
        await user.type(screen.getByLabelText("Email"), "ada@example.com");
        await user.click(screen.getByRole("button", { name: "Subscribe" }));

        expect(await screen.findAllByText("That didn't work for some reason. Try again.")).toHaveLength(1);
        expect(screen.getByRole("alert")).toHaveAttribute("id", "signup-form-error");
        expect(document.querySelector("form")).toHaveAttribute("aria-describedby", "signup-form-error");
        expect((window as any).gtag).not.toHaveBeenCalled();
    });

    it("does not encourage an immediate retry after an ambiguous submission outcome", async () => {
        const user = userEvent.setup();
        mockSubscribeMember.mockResolvedValueOnce({ ok: false, outcome: "unknown" });

        render(<CallToActionForm />);

        await user.type(screen.getByLabelText("First Name (Optional)"), "Ada");
        await user.type(screen.getByLabelText("Email"), "ada@example.com");
        await user.click(screen.getByRole("button", { name: "Subscribe" }));

        expect(await screen.findByText("We couldn't confirm whether your request was received. Please wait before trying again.")).toBeInTheDocument();
        expect(screen.getByRole("alert")).toHaveAttribute("id", "signup-form-error");
    });

    it("prevents concurrent duplicate calls and exposes pending feedback", async () => {
        const user = userEvent.setup();
        let resolveSubmission: (value: { ok: boolean }) => void = () => undefined;
        mockSubscribeMember.mockImplementationOnce(
            () => new Promise(resolve => {
                resolveSubmission = resolve;
            }),
        );

        render(<CallToActionForm />);

        await user.type(screen.getByLabelText("First Name (Optional)"), "Ada");
        await user.type(screen.getByLabelText("Email"), "ada@example.com");
        const form = screen.getByRole("button", { name: "Subscribe" }).closest("form");
        const submit = screen.getByRole("button", { name: "Subscribe" });

        await user.click(submit);
        expect(submit).toBeDisabled();
        expect(submit).toHaveAttribute("aria-busy", "true");
        expect(submit).toHaveTextContent("Submitting");

        fireEvent.submit(form as HTMLFormElement);
        await waitFor(() => {
            expect(mockSubscribeMember).toHaveBeenCalledTimes(1);
        });

        resolveSubmission({ ok: true });
        expect(await screen.findByText(/Check your email to confirm your subscription/i)).toBeInTheDocument();
    });
});
