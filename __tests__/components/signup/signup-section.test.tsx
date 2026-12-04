import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

jest.mock("next/dynamic", () => {
    const React = require("react");
    const preload = jest.fn().mockResolvedValue(undefined);

    const DynamicCallToActionForm = () => React.createElement("div", { "data-testid": "call-to-action-form" });
    DynamicCallToActionForm.preload = preload;

    const dynamic = () => DynamicCallToActionForm;
    dynamic.__dynamicForm = DynamicCallToActionForm;
    dynamic.__preload = preload;

    return {
        __esModule: true,
        default: dynamic,
    };
});

jest.mock("@/components/signup/content", () => ({
    Content: () => <div data-testid="signup-content">Content</div>,
}));

import SignupSection from "@/components/signup/signup-section";

class MockIntersectionObserver {
    static instances: MockIntersectionObserver[] = [];
    callback: IntersectionObserverCallback;
    root: Element | Document | null = null;
    rootMargin = "";
    thresholds: ReadonlyArray<number> = [];
    observe = jest.fn();
    disconnect = jest.fn();
    unobserve = jest.fn();
    takeRecords = jest.fn(() => []);

    constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        this.callback = callback;
        this.rootMargin = options?.rootMargin ?? "";
        MockIntersectionObserver.instances.push(this);
    }

    trigger(isIntersecting: boolean) {
        const entry = [{ isIntersecting } as IntersectionObserverEntry];
        this.callback(entry, this as unknown as IntersectionObserver);
    }
}

describe("SignupSection", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        MockIntersectionObserver.instances = [];
        (global as any).IntersectionObserver = MockIntersectionObserver;
    });

    it("renders the relationship surface and keeps email content hidden before disclosure activation", () => {
        render(<SignupSection />);

        expect(screen.getByRole("heading", { name: "Join Us!" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Follow us on Partiful" })).toHaveAttribute(
            "href",
            "https://partiful.com/u/DP5LUHhnO6h071bspIY6",
        );
        expect(screen.getByText("Prefer email updates?")).toBeInTheDocument();
        expect(screen.queryByTestId("signup-content")).not.toBeInTheDocument();
        expect(screen.queryByTestId("call-to-action-form")).not.toBeInTheDocument();
    });

    it("preloads without exposing the form, then renders it after disclosure activation", async () => {
        const user = userEvent.setup();
        render(<SignupSection />);
        const dynamicModule = jest.requireMock("next/dynamic");
        const dynamicPreload = dynamicModule.default.__preload as jest.Mock;

        const preloadObserver = MockIntersectionObserver.instances.find(
            observer => observer.rootMargin === "500px",
        );
        expect(preloadObserver).toBeDefined();

        act(() => {
            preloadObserver?.trigger(false);
        });
        expect(dynamicPreload).toHaveBeenCalledTimes(1);
        expect(preloadObserver?.disconnect).toHaveBeenCalledTimes(1);
        expect(screen.queryByTestId("call-to-action-form")).not.toBeInTheDocument();

        await user.click(screen.getByText("Prefer email updates?"));

        await waitFor(() => {
            expect(screen.getByTestId("call-to-action-form")).toBeInTheDocument();
        });
    });

    it("disconnects the preload observer on unmount", () => {
        const { unmount } = render(<SignupSection />);

        const preloadObserver = MockIntersectionObserver.instances.find(
            observer => observer.rootMargin === "500px",
        );

        unmount();

        expect(preloadObserver?.disconnect).toHaveBeenCalled();
    });
});
