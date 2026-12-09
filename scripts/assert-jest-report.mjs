#!/usr/bin/env node

import fs from 'node:fs';

const [reportPath] = process.argv.slice(2);

if (!reportPath) {
    console.error('Usage: assert-jest-report.mjs <json-report>');
    process.exit(2);
}

const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
const total = Number(report.numTotalTests || 0);
const passed = Number(report.numPassedTests || 0);
const failed = Number(report.numFailedTests || 0);
const pending = Number(report.numPendingTests || 0);
const todo = Number(report.numTodoTests || 0);

if (report.success !== true) {
    throw new Error('Jest reported an unsuccessful test run');
}
if (total < 1) {
    throw new Error('Jest executed zero tests');
}
if (failed > 0 || pending > 0 || todo > 0 || passed !== total) {
    throw new Error(
        `Jest contained unqualified tests: total=${total} passed=${passed} failed=${failed} pending=${pending} todo=${todo}`
    );
}

console.log(`jest_report=passed tests=${total}`);
