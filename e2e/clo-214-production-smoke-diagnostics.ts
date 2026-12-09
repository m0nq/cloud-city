export type RequestIdentity = {
    method: string;
    url: string;
};

export type RequestFailure = RequestIdentity & {
    errorText: string;
};

export type ConsoleError = {
    message: string;
    url: string;
};

const requestKey = ({ method, url }: RequestIdentity) => `${method} ${url}`;

export const consumeIntentionalAbort = (
    intentionalAborts: RequestIdentity[],
    failedRequest: RequestIdentity
): boolean => {
    const index = intentionalAborts.findIndex(candidate => requestKey(candidate) === requestKey(failedRequest));
    if (index === -1) {
        return false;
    }

    intentionalAborts.splice(index, 1);
    return true;
};

export const filterUnexpectedConsoleErrors = (
    consoleErrors: ConsoleError[],
    intentionalFailures: RequestFailure[]
): ConsoleError[] => {
    const allowedResourceErrors = new Map<string, number>();
    for (const failure of intentionalFailures) {
        if (failure.errorText === 'net::ERR_FAILED') {
            allowedResourceErrors.set(failure.url, (allowedResourceErrors.get(failure.url) || 0) + 1);
        }
    }

    return consoleErrors.filter(error => {
        if (error.message !== 'Failed to load resource: net::ERR_FAILED') {
            return true;
        }

        const remaining = allowedResourceErrors.get(error.url) || 0;
        if (remaining < 1) {
            return true;
        }

        if (remaining === 1) {
            allowedResourceErrors.delete(error.url);
        } else {
            allowedResourceErrors.set(error.url, remaining - 1);
        }
        return false;
    });
};
