#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const [outputRoot, expectedRuntime, releaseSha, evidencePath] = process.argv.slice(2);

function fail(message) {
    console.error(`Vercel runtime manifest assertion failed: ${message}`);
    process.exit(1);
}

if (!outputRoot || !expectedRuntime || !releaseSha || !evidencePath) {
    fail('usage: assert-vercel-function-runtimes.mjs OUTPUT_ROOT EXPECTED_RUNTIME RELEASE_SHA EVIDENCE_PATH');
}

if (!/^nodejs\d+\.x$/.test(expectedRuntime)) {
    fail(`expected runtime is not a supported Node runtime: ${expectedRuntime}`);
}

if (!/^[0-9a-f]{40}$/.test(releaseSha)) {
    fail('release SHA must be a 40-character lowercase hexadecimal value');
}

const functionsRoot = path.join(outputRoot, 'functions');
if (!fs.existsSync(functionsRoot) || !fs.statSync(functionsRoot).isDirectory()) {
    fail(`missing prebuilt Functions directory: ${functionsRoot}`);
}

function collectConfigFiles(directory) {
    const files = [];
    for (const entry of fs.readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
        const entryPath = path.join(directory, entry.name);
        if (entry.isDirectory()) {
            files.push(...collectConfigFiles(entryPath));
        } else if (entry.isFile() && entry.name === '.vc-config.json') {
            files.push(entryPath);
        }
    }
    return files;
}

const configFiles = collectConfigFiles(functionsRoot);
if (configFiles.length === 0) {
    fail('no .vc-config.json Function manifests were found');
}

const nodeFunctions = [];
const edgeFunctions = [];

for (const configFile of configFiles) {
    if (!path.basename(path.dirname(configFile)).endsWith('.func')) {
        fail(`Function manifest is not inside a .func directory: ${path.relative(functionsRoot, configFile)}`);
    }

    let config;
    try {
        config = JSON.parse(fs.readFileSync(configFile, 'utf8'));
    } catch (error) {
        fail(`invalid JSON in ${path.relative(functionsRoot, configFile)}: ${error.message}`);
    }

    const relativePath = path.relative(functionsRoot, configFile);
    if (config.runtime === 'edge') {
        edgeFunctions.push({ path: relativePath, runtime: config.runtime });
        continue;
    }

    if (typeof config.runtime !== 'string' || !/^nodejs\d+\.x$/.test(config.runtime)) {
        fail(`unexpected runtime in ${relativePath}: ${String(config.runtime)}`);
    }

    if (config.launcherType !== undefined && config.launcherType !== 'Nodejs') {
        fail(`Node Function has unexpected launcherType in ${relativePath}: ${String(config.launcherType)}`);
    }

    nodeFunctions.push({
        path: relativePath,
        runtime: config.runtime,
        ...(config.launcherType ? { launcherType: config.launcherType } : {})
    });
}

if (nodeFunctions.length === 0) {
    fail('no Node Functions were found; static and Edge output is not sufficient for this release');
}

const nodeRuntimes = [...new Set(nodeFunctions.map(({ runtime }) => runtime))].sort();
if (nodeRuntimes.length !== 1 || nodeRuntimes[0] !== expectedRuntime) {
    fail(`expected every Node Function to use ${expectedRuntime}; found ${nodeRuntimes.join(', ') || 'none'}`);
}

const evidence = {
    release_sha: releaseSha,
    expected_node_runtime: expectedRuntime,
    node_function_count: nodeFunctions.length,
    edge_function_count: edgeFunctions.length,
    node_runtimes: nodeRuntimes,
    node_functions: nodeFunctions,
    edge_functions: edgeFunctions
};

fs.writeFileSync(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`, { mode: 0o600 });
console.log(JSON.stringify({
    release_sha: releaseSha,
    expected_node_runtime: expectedRuntime,
    node_function_count: nodeFunctions.length,
    edge_function_count: edgeFunctions.length
}));
