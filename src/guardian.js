#!/usr/bin/env node
'use strict';

/**
 * env-guardian — guardian.js
 * Validates and audits .env files for missing variables and security issues.
 */

const fs = require('fs');
const path = require('path');

const INSECURE_PATTERNS = [
  /password\s*=\s*password/i,
  /secret\s*=\s*secret/i,
  /api_key\s*=\s*12345/i,
  /token\s*=\s*test/i,
  /key\s*=\s*changeme/i,
];

function parseEnv(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error(`\x1b[31mError:\x1b[0m File not found: ${filePath}`);
    process.exit(1);
  }
  const lines = fs.readFileSync(filePath, 'utf8').split('\n');
  const vars = {};
  const issues = [];
  const seen = new Set();

  lines.forEach((line, i) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;

    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) {
      issues.push({ line: i + 1, type: 'INVALID_FORMAT', message: `Line ${i + 1}: Not a valid KEY=VALUE pair: "${trimmed}"` });
      return;
    }

    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();

    if (seen.has(key)) {
      issues.push({ line: i + 1, type: 'DUPLICATE_KEY', message: `Line ${i + 1}: Duplicate key "${key}"` });
    }
    seen.add(key);

    if (!value || value === '""' || value === "''") {
      issues.push({ line: i + 1, type: 'EMPTY_VALUE', message: `Line ${i + 1}: Key "${key}" has no value` });
    }

    INSECURE_PATTERNS.forEach((pattern) => {
      if (pattern.test(trimmed)) {
        issues.push({ line: i + 1, type: 'INSECURE_VALUE', message: `Line ${i + 1}: Key "${key}" may have an insecure placeholder value` });
      }
    });

    vars[key] = value;
  });

  return { vars, issues };
}

function auditFile(filePath) {
  console.log(`\n🔒 Auditing: ${filePath}\n`);
  const { vars, issues } = parseEnv(filePath);

  const keys = Object.keys(vars);
  console.log(`  📋 Variables found: ${keys.length}`);
  keys.forEach((k) => {
    const val = vars[k];
    const display = val.length > 30 ? val.slice(0, 30) + '...' : val;
    console.log(`    \x1b[36m${k}\x1b[0m = ${display}`);
  });

  if (issues.length === 0) {
    console.log(`\n  \x1b[32m✅ No issues found.\x1b[0m\n`);
  } else {
    console.log(`\n  \x1b[31m⚠️  ${issues.length} issue(s) found:\x1b[0m`);
    issues.forEach((issue) => {
      const color = issue.type === 'INSECURE_VALUE' ? '\x1b[31m' : '\x1b[33m';
      console.log(`    ${color}[${issue.type}]\x1b[0m ${issue.message}`);
    });
    console.log();
  }
}

function checkFile(filePath, strict) {
  console.log(`\n🔍 Checking: ${filePath}${strict ? ' (strict mode)' : ''}\n`);
  const { issues } = parseEnv(filePath);

  if (issues.length === 0) {
    console.log(`  \x1b[32m✅ All checks passed.\x1b[0m\n`);
    process.exit(0);
  } else {
    issues.forEach((issue) => console.log(`  \x1b[31m[${issue.type}]\x1b[0m ${issue.message}`));
    console.log();
    if (strict) {
      console.log(`  \x1b[31m❌ Strict mode: failing due to ${issues.length} issue(s).\x1b[0m\n`);
      process.exit(1);
    }
  }
}

function diffFiles(file1, file2) {
  console.log(`\n🔄 Diffing: ${file1} vs ${file2}\n`);
  const { vars: vars1 } = parseEnv(file1);
  const { vars: vars2 } = parseEnv(file2);

  const keys1 = new Set(Object.keys(vars1));
  const keys2 = new Set(Object.keys(vars2));

  const onlyIn1 = [...keys1].filter((k) => !keys2.has(k));
  const onlyIn2 = [...keys2].filter((k) => !keys1.has(k));

  if (onlyIn1.length === 0 && onlyIn2.length === 0) {
    console.log(`  \x1b[32m✅ Files have identical keys.\x1b[0m\n`);
    return;
  }

  if (onlyIn1.length > 0) {
    console.log(`  \x1b[33mOnly in ${path.basename(file1)}:\x1b[0m`);
    onlyIn1.forEach((k) => console.log(`    - ${k}`));
  }
  if (onlyIn2.length > 0) {
    console.log(`  \x1b[36mOnly in ${path.basename(file2)}:\x1b[0m`);
    onlyIn2.forEach((k) => console.log(`    + ${k}`));
  }
  console.log();
}

function scanDir(dir) {
  console.log(`\n🔭 Scanning directory: ${dir}\n`);
  const found = [];

  function walk(d) {
    const items = fs.readdirSync(d, { withFileTypes: true });
    items.forEach((item) => {
      if (item.isDirectory() && item.name !== 'node_modules' && !item.name.startsWith('.')) {
        walk(path.join(d, item.name));
      } else if (item.isFile() && (item.name.startsWith('.env') || item.name.endsWith('.env'))) {
        found.push(path.join(d, item.name));
      }
    });
  }

  walk(dir);

  if (found.length === 0) {
    console.log('  No .env files found.\n');
    return;
  }

  console.log(`  Found ${found.length} .env file(s):\n`);
  found.forEach((f) => {
    console.log(`  📄 ${f}`);
    const { issues } = parseEnv(f);
    if (issues.length === 0) {
      console.log(`     \x1b[32m✅ No issues\x1b[0m`);
    } else {
      console.log(`     \x1b[31m⚠️  ${issues.length} issue(s)\x1b[0m`);
    }
  });
  console.log();
}

function showHelp() {
  console.log(`
env-guardian — .env File Auditor

USAGE:
  node guardian.js audit <file>
  node guardian.js check <file> [--strict]
  node guardian.js diff <file1> <file2>
  node guardian.js scan <directory>

EXAMPLES:
  node guardian.js audit .env.example
  node guardian.js check .env --strict
  node guardian.js diff .env .env.example
  node guardian.js scan .
`);
}

const args = process.argv.slice(2);
const cmd = args[0];

if (!cmd || cmd === '--help' || cmd === '-h') { showHelp(); process.exit(0); }
if (cmd === 'audit') { auditFile(args[1] || '.env'); }
else if (cmd === 'check') { checkFile(args[1] || '.env', args.includes('--strict')); }
else if (cmd === 'diff') { diffFiles(args[1], args[2]); }
else if (cmd === 'scan') { scanDir(args[1] || '.'); }
else { console.error(`Unknown command: ${cmd}`); showHelp(); process.exit(1); }
