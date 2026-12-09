#!/usr/bin/env node

import fs from 'node:fs';

const [reportPath, minimumTests = '1', ...requiredTitleSubstrings] = process.argv.slice(2);

if (!reportPath) {
    console.error('Usage: assert-playwright-report.mjs <json-report> <minimum-tests> [required-title-substring...]');
    process.exit(2);
}

const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
const tests = [];

const visit = suite => {
    for (const spec of suite.specs || []) {
        for (const test of spec.tests || []) {
            tests.push({ title: `${spec.title}: ${test.projectName || 'unknown project'}`, ...test });
        }
    }

    for (const child of suite.suites || []) {
        visit(child);
    }
};

for (const suite of report.suites || []) {
    visit(suite);
}

const minimum = Number.parseInt(minimumTests, 10);
const notExecuted = tests.filter(test => {
    const results = test.results || [];
    return results.length === 0 || results.every(result => result.status === 'skipped');
});
const failed = tests.filter(test => {
    const results = test.results || [];
    return test.ok === false || results.some(result => ['failed', 'timedOut', 'unexpected'].includes(result.status));
});

if (!Number.isInteger(minimum) || minimum < 1) {
    throw new Error(`Invalid minimum test count: ${minimumTests}`);
}

if (tests.length < minimum) {
    throw new Error(`Expected at least ${minimum} executed Playwright tests; discovered ${tests.length}`);
}

if (notExecuted.length > 0) {
    throw new Error(
        `Playwright contained skipped or unexecuted tests: ${notExecuted.map(test => test.title).join(', ')}`
    );
}

if (failed.length > 0) {
    throw new Error(`Playwright contained failed tests: ${failed.map(test => test.title).join(', ')}`);
}

const missingRequiredTitles = requiredTitleSubstrings.filter(
    substring => !tests.some(test => test.title.includes(substring))
);
if (missingRequiredTitles.length > 0) {
    throw new Error(`Playwright missing required coverage: ${missingRequiredTitles.join(', ')}`);
}

console.log(`playwright_report=passed tests=${tests.length}`);
