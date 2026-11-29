import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.CLO140_BASE_URL || 'http://127.0.0.1:3417';
const fixtureURL = process.env.CLO140_FIXTURE_URL || 'http://127.0.0.1:4318';

const runtimeEnv = {
    PATH: process.env.PATH || '',
    HOME: process.env.HOME || '',
    TMPDIR: process.env.TMPDIR || '/tmp',
    NEXT_TELEMETRY_DISABLED: '1'
};

export default defineConfig({
    testDir: './e2e',
    timeout: 30_000,
    expect: {
        timeout: 5_000
    },
    fullyParallel: false,
    workers: 1,
    forbidOnly: Boolean(process.env.CI),
    retries: process.env.CI ? 1 : 0,
    reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
    use: {
        baseURL,
        colorScheme: 'dark',
        serviceWorkers: 'block',
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure'
    },
    projects: [
        {
            name: 'chromium',
            use: {
                ...devices['Desktop Chrome']
            }
        }
    ],
    webServer: [
        {
            command: 'node scripts/clo-140-wordpress-fixture.mjs',
            url: `${fixtureURL}/health`,
            timeout: 120_000,
            reuseExistingServer: false,
            env: {
                ...runtimeEnv,
                CLO140_FIXTURE_PORT: '4318'
            }
        },
        {
            command: 'next dev --hostname 127.0.0.1 --port 3417',
            url: baseURL,
            timeout: 120_000,
            reuseExistingServer: false,
            env: {
                ...runtimeEnv,
                NODE_ENV: 'development',
                WORDPRESS_API_URL: `${fixtureURL}/graphql`,
                CC_API_KEY: '',
                GA4_MEASUREMENT_ID: ''
            }
        }
    ]
});
