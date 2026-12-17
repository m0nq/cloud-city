import { render, screen } from '@testing-library/react';

jest.mock('next/dynamic', () => ({
    __esModule: true,
    default: () => () => null
}));

import NewsletterConfirmationStudy from '@components/newsletter-confirmation/newsletter-confirmation-study';
import { resolveConfirmationFixture } from '@components/newsletter-confirmation/resolve-confirmation-fixture';

describe('NewsletterConfirmationStudy', () => {
    it.each([
        ['confirmed', 'Confirmed', "You're on the list! You'll receive emails about future Cloud City events.", 'Return home', '/'],
        ['unknown', 'Unverified', "We can't verify your subscription status from this page. Check your inbox for a confirmation email. If you haven't received one, you can try signing up again.", 'Return to signup', '/#sign-up'],
        ['invalid', 'Invalid', 'This confirmation link is invalid or has expired. You can try signing up again.', 'Return to signup', '/#sign-up']
    ] as const)('renders the %s synthetic fixture without provider work', (fixture, heading, body, primaryAction, href) => {
        render(<NewsletterConfirmationStudy fixture={fixture} />);

        expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
        expect(screen.getByText(body, { exact: false })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: primaryAction })).toHaveAttribute('href', href);
        expect(screen.getAllByRole('link')).toHaveLength(1);
        expect(document.querySelector(`[data-fixture-state="${fixture}"]`)).toBeInTheDocument();
    });

    it('defaults arbitrary query parameters to the safe unverified fixture', () => {
        expect(resolveConfirmationFixture({ status: 'confirmed' })).toBe('unknown');
        expect(resolveConfirmationFixture({ outcome: 'invalid' })).toBe('unknown');
        expect(resolveConfirmationFixture({ state: 'unexpected' })).toBe('unknown');
    });
});
