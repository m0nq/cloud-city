import { defineConfig, devices } from '@playwright/test';

const publicBaseURL = process.env.CLO214_PUBLIC_BASE_URL || 'https://cloudcityfestival.com/';
const negativeBaseURL = process.env.CLO214_NEGATIVE_BASE_URL || 'https://cirquitree.com/';

export default defineConfig({
    testDir: './e2e',
    testMatch: 'clo-214-production-smoke.spec.ts',
    timeout: 30_000,
    expect: {
        timeout: 7_500
    },
    fullyParallel: false,
    workers: 1,
    forbidOnly: true,
    retries: 0,
    reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
    globalSetup: './scripts/clo-140-agents-setup.ts',
    globalTeardown: './scripts/clo-140-agents-teardown.ts',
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
