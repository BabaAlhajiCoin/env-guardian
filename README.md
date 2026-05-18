# 🔒 env-guardian

[![CI](https://github.com/YOUR_USERNAME/env-guardian/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR_USERNAME/env-guardian/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![GitHub release](https://img.shields.io/github/v/release/YOUR_USERNAME/env-guardian)](https://github.com/YOUR_USERNAME/env-guardian/releases)

> A tool that validates and audits `.env` files for missing variables, duplicates, and security issues.

## ✨ Features

- Audit `.env` files for missing or empty required variables
- Detect duplicate keys and insecure values (e.g. hardcoded passwords)
- Diff two `.env` files to find missing keys
- Scan entire project directory for any `.env` files
- Strict mode for CI pipeline enforcement

## 🚀 Quick Start

```bash
git clone https://github.com/YOUR_USERNAME/env-guardian.git
cd env-guardian

node src/guardian.js audit .env.example
node src/guardian.js check .env --strict
node src/guardian.js diff .env .env.example
node src/guardian.js scan .
```

## 📋 Commands

| Command | Description |
|---------|-------------|
| `audit <file>` | Audit a single `.env` file |
| `check <file> [--strict]` | Validate variables; fail on any issue |
| `diff <file1> <file2>` | Show keys missing between two env files |
| `scan <dir>` | Scan directory for all `.env` files |

## 🏆 GitHub Achievement Scripts

```bash
bash scripts/setup.sh
bash scripts/unlock-all.sh
bash scripts/quickdraw.sh
bash scripts/yolo.sh
bash scripts/publicist.sh
bash scripts/pull-shark.sh 2
bash scripts/pair-extraordinaire.sh "Name" "email@example.com"
```

## 📄 License

MIT © YOUR_USERNAME
