import { filterUnexpectedConsoleErrors, isIntentionallyIntercepted } from './clo-214-production-smoke-diagnostics';

describe('CLO-214 production browser diagnostics', () => {
    test('classifies intercepted traffic without pending-abort bookkeeping', () => {
        expect(isIntentionallyIntercepted({ method: 'POST', url: 'https://www.cloudcityfestival.com/api/subscribe' })).toBe(
            true
        );
        expect(isIntentionallyIntercepted({ method: 'GET', url: 'https://www.cloudcityfestival.com/_next/static/app.js' })).toBe(
            false
        );
    });

    test('does not suppress an unrelated generic resource error', () => {
        const unexpected = filterUnexpectedConsoleErrors(
            [
                {
                    message: 'Failed to load resource: net::ERR_FAILED',
                    url: 'https://www.cloudcityfestival.com/api/subscribe'
                },
                {
                    message: 'Failed to load resource: net::ERR_FAILED',
                    url: 'https://cdn.example.test/unrelated.js'
                }
            ],
            [
                {
                    method: 'POST',
                    url: 'https://www.cloudcityfestival.com/api/subscribe',
                    errorText: 'net::ERR_FAILED'
                }
            ]
        );

        expect(unexpected).toEqual([
            {
                message: 'Failed to load resource: net::ERR_FAILED',
                url: 'https://cdn.example.test/unrelated.js'
            }
        ]);
    });
});
