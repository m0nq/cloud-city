import { defineConfig, devices } from '@playwright/test';
import { resolveAliasedEnv } from './scripts/env-alias';

const publicBaseURL = resolveAliasedEnv(
    process.env,
    'CC_PUBLIC_SMOKE_BASE_URL',
    'CLO214_PUBLIC_BASE_URL',
    'https://cloudcityfestival.com/'
);
const negativeBaseURL = resolveAliasedEnv(
    process.env,
    'CC_PUBLIC_SMOKE_NEGATIVE_BASE_URL',
    'CLO214_NEGATIVE_BASE_URL',
    'https://cirquitree.com/'
);

export default defineConfig({
    testDir: './e2e',
    testMatch: 'public-presentation-smoke.spec.ts',
    timeout: 30_000,
    expect: {
        timeout: 7_500
    },
    fullyParallel: false,
    workers: 1,
    forbidOnly: true,
    retries: 0,
    reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
    globalSetup: './scripts/agents-file-setup.ts',
    globalTeardown: './scripts/agents-file-teardown.ts',
    use: {
        baseURL: publicBaseURL,
        colorScheme: 'dark',
        serviceWorkers: 'block',
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
        extraHTTPHeaders: {
            'x-clo214-smoke': 'public-health-check'
        }
    },
    metadata: {
        publicBaseURL,
        negativeBaseURL
    },
    projects: [
        {
            name: 'chromium',
            use: {
                ...devices['Desktop Chrome']
            }
        }
    ]
});
