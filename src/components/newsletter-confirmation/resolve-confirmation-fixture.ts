import type { ConfirmationFixtureKey } from './newsletter-confirmation-study';

export type ConfirmationSearchParams = Record<string, string | string[] | undefined>;

const isFixtureKey = (value: string | undefined): value is ConfirmationFixtureKey =>
    value === 'confirmed' || value === 'unknown' || value === 'invalid';

export const resolveConfirmationFixture = (params: ConfirmationSearchParams): ConfirmationFixtureKey => {
    const requestedState = Array.isArray(params.state) ? params.state[0] : params.state;

    return isFixtureKey(requestedState) ? requestedState : 'unknown';
};
