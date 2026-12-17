import type { ConfirmationFixtureKey } from './newsletter-confirmation-study';

export type ConfirmationSearchParams = Record<string, string | readonly string[] | undefined>;

const isFixtureKey = (value: string | undefined): value is ConfirmationFixtureKey =>
    value === 'confirmed' || value === 'unknown' || value === 'invalid';

export const resolveConfirmationFixture = (
    params: ConfirmationSearchParams,
    runtimeEnvironment = process.env.NODE_ENV
): ConfirmationFixtureKey => {
    if (runtimeEnvironment === 'production') {
        return 'unknown';
    }

    const parameterKeys = Object.keys(params);
    if (parameterKeys.length !== 1 || parameterKeys[0] !== 'state') {
        return 'unknown';
    }

    const requestedState = params.state;
    if (typeof requestedState !== 'string') {
        if (!requestedState) {
            return 'unknown';
        }

        if (requestedState.length !== 1) {
            return 'unknown';
        }

        return isFixtureKey(requestedState[0]) ? requestedState[0] : 'unknown';
    }

    return isFixtureKey(requestedState) ? requestedState : 'unknown';
};
