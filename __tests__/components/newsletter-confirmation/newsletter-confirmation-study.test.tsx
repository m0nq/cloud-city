import { render, screen } from '@testing-library/react';

jest.mock('next/dynamic', () => ({
    __esModule: true,
    default: () => () => null
}));

import NewsletterConfirmationStudy from '@components/newsletter-confirmation/newsletter-confirmation-study';

describe('NewsletterConfirmationStudy', () => {
    it.each([
        ['confirmed', 'Confirmed', "You'll receive emails about future Cloud City events.", 'Return home'],
        ['unknown', 'Email confirmation', "We can't verify your subscription status from this page.", 'Return to signup'],
        ['invalid', 'Confirmation link unavailable', 'This link is invalid or has expired.', 'Return to signup']
    ] as const)('renders the %s synthetic fixture without provider work', (fixture, heading, body, primaryAction) => {
        render(<NewsletterConfirmationStudy fixture={fixture} />);

        expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
        expect(screen.getByText(body, { exact: false })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: primaryAction })).toHaveAttribute(
            'href',
            fixture === 'confirmed' ? '/' : '/#sign-up'
        );
        expect(document.querySelector(`[data-fixture-state="${fixture}"]`)).toBeInTheDocument();
    });

    it('renders the confirmed state with the approved short heading', () => {
        render(<NewsletterConfirmationStudy fixture="confirmed" />);

        expect(screen.getByRole('heading', { name: 'Confirmed' })).toBeInTheDocument();
    });

    it('keeps unknown and invalid fixtures pointed at the existing signup entry', () => {
        const { rerender } = render(<NewsletterConfirmationStudy fixture="unknown" />);

        expect(screen.getByRole('link', { name: 'Return to signup' })).toHaveAttribute('href', '/#sign-up');
        expect(screen.getByRole('link', { name: 'Return home' })).toHaveAttribute('href', '/');

        rerender(<NewsletterConfirmationStudy fixture="invalid" />);
        expect(screen.getByRole('link', { name: 'Return to signup' })).toHaveAttribute('href', '/#sign-up');
    });
});
