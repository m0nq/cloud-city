import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.CLO140_BASE_URL || 'http://127.0.0.1:3417';
const fixtureURL = process.env.CLO140_FIXTURE_URL || 'http://127.0.0.1:4318';
const e2eMode = process.env.CLO140_E2E_MODE || 'production';
const useExistingBuild = process.env.CLO140_USE_EXISTING_BUILD === '1';
const corepackCommand = process.env.CLO140_COREPACK_COMMAND || 'corepack';

if (!['production', 'development'].includes(e2eMode)) {
    throw new Error(`Unsupported CLO140_E2E_MODE: ${e2eMode}`);
}

const appCommand =
    e2eMode === 'development'
        ? `${corepackCommand} pnpm dev -- --hostname 127.0.0.1 --port 3417`
        : `${useExistingBuild ? '' : `${corepackCommand} pnpm build && `}${corepackCommand} pnpm exec next start -H 127.0.0.1 -p 3417`;

const runtimeEnv = {
    PATH: process.env.PATH || '',
    HOME: process.env.HOME || '',
    TMPDIR: process.env.TMPDIR || '/tmp',
    NEXT_TELEMETRY_DISABLED: '1',
    ...(process.env.COREPACK_HOME ? { COREPACK_HOME: process.env.COREPACK_HOME } : {})
};

export default defineConfig({
    testDir: './e2e',
    testMatch: ['clo-171-relationship.spec.ts', 'published-articles.spec.ts'],
    testIgnore: 'clo-214-production-smoke.spec.ts',
    timeout: 30_000,
    expect: {
        timeout: 5_000
    },
    fullyParallel: false,
    workers: 1,
    forbidOnly: Boolean(process.env.CI),
    retries: process.env.CI ? 1 : 0,
    reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
    globalSetup: './scripts/clo-140-agents-setup.ts',
    globalTeardown: './scripts/clo-140-agents-teardown.ts',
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
            name: 'CLO-140 WordPress fixture',
            url: `${fixtureURL}/health`,
            timeout: 120_000,
            reuseExistingServer: false,
            gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 },
            stdout: 'pipe',
            stderr: 'pipe',
            env: {
                ...runtimeEnv,
                CLO140_FIXTURE_PORT: '4318'
            }
        },
        {
            command: appCommand,
            name: `CLO-140 ${e2eMode} preview`,
            url: baseURL,
            timeout: 120_000,
            reuseExistingServer: false,
            gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 },
            stdout: 'pipe',
            stderr: 'pipe',
            env: {
                ...runtimeEnv,
                NODE_ENV: e2eMode,
                WORDPRESS_API_URL: `${fixtureURL}/graphql`,
                CC_API_KEY: '',
                CC_SIGNUP_PROVIDER: 'mailerlite',
                CC_SYNTHETIC_MAILERLITE_BASE_PATH: fixtureURL,
                CC_SYNTHETIC_PROVIDER_MODE: '1',
                GA4_MEASUREMENT_ID: ''
            }
        }
    ]
});
