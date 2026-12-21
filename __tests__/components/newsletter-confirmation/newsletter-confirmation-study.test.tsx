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
        ['unknown', 'Check your inbox', "We can't verify your subscription status here. If you've already confirmed your subscription, you don't need to sign up again. Otherwise, check your inbox for a confirmation email.", 'Return to signup', '/#sign-up'],
        ['invalid', 'Invalid', 'This confirmation link is invalid or has expired. You can try signing up again.', 'Return to signup', '/#sign-up']
    ] as const)('renders the %s synthetic fixture without provider work', (fixture, heading, body, primaryAction, href) => {
        render(<NewsletterConfirmationStudy fixture={fixture} />);

        expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
        expect(screen.getByText(body, { exact: false })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: primaryAction })).toHaveAttribute('href', href);
        expect(screen.getAllByRole('link')).toHaveLength(1);
        expect(document.querySelector(`[data-fixture-state="${fixture}"]`)).toBeInTheDocument();
    });

    it.each([
        [{ state: 'confirmed' }, 'test', 'confirmed'],
        [{ state: 'unknown' }, 'development', 'unknown'],
        [{ state: 'invalid' }, 'test', 'invalid']
    ] as const)('accepts one recognized fixture state in an isolated non-production context', (params, runtimeEnvironment, fixture) => {
        expect(resolveConfirmationFixture(params, runtimeEnvironment)).toBe(fixture);
    });

    it.each([
        [{ state: 'confirmed' }, 'production'],
        [{ status: 'confirmed' }, 'test'],
        [{ outcome: 'invalid' }, 'test'],
        [{ state: 'unexpected' }, 'test'],
        [{}, 'test'],
        [{ state: ['confirmed', 'confirmed'] }, 'test'],
        [{ state: ['confirmed', 'invalid'] }, 'test'],
        [{ state: 'confirmed', outcome: 'invalid' }, 'test']
    ] as const)('defaults unsafe, absent, repeated, conflicting, or public fixture input to unverified: %o', (params, runtimeEnvironment) => {
        expect(resolveConfirmationFixture(params, runtimeEnvironment)).toBe('unknown');
    });
});
