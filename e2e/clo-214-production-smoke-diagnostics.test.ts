import { consumeIntentionalAbort, filterUnexpectedConsoleErrors } from './clo-214-production-smoke-diagnostics';

describe('CLO-214 production browser diagnostics', () => {
    test('matches an aborted request by method and URL', () => {
        const intentionalAborts = [{ method: 'POST', url: 'https://www.cloudcityfestival.com/api/subscribe' }];

        expect(consumeIntentionalAbort(intentionalAborts, {
            method: 'GET',
            url: 'https://www.cloudcityfestival.com/api/subscribe'
        })).toBe(false);
        expect(consumeIntentionalAbort(intentionalAborts, {
            method: 'POST',
            url: 'https://www.cloudcityfestival.com/api/subscribe'
        })).toBe(true);
        expect(intentionalAborts).toEqual([]);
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
