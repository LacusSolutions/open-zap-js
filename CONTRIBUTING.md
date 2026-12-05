# Contributing to `open-zap`

Thank you for your interest in improving this project! This document explains how to set up the project, the conventions we follow, and how to get your changes merged.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Available Scripts](#available-scripts)
- [Pre-commit Hooks](#pre-commit-hooks)
- [Project Structure](#project-structure)
- [Contributing Guidelines](#contributing-guidelines)
- [Development Workflow](#development-workflow)
- [Testing](#testing)
- [Code Style](#code-style)
- [Commits and Releases](#commits-and-releases)
- [Pull Request Process](#pull-request-process)
- [Issue Reporting](#issue-reporting)
- [Feature Requests](#feature-requests)
- [License](#license)

## Code of Conduct

This project expects all contributors to be respectful, inclusive, and constructive in every interaction — in issues, pull requests, and reviews.

## Getting Started

Before contributing, please:

1. **Fork the repository** on GitHub.
2. **Clone your fork** locally.
3. **Set up the development environment** (see [Development Setup](#development-setup)).
4. **Create a branch** for your changes.
5. **Make and test your changes** following this guide.
6. **Submit a pull request**.

## Development Setup

### Prerequisites

- **Bun** (v1.2 or higher) — package management, tests, and builds.
- **Node.js** (v26.13 or higher) — only needed to run `semantic-release` locally; CI uses Node 26.
- **Git** — version control.

The project is managed by **Bun**. Use `bun install`, `bun run <script>`, and `bun test`; do not introduce `npm`, `pnpm`, or `yarn` lockfiles or scripts.

### Installation

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/open-zap-js.git
cd open-zap-js

# Install dependencies
bun install

# Verify setup (mirrors CI)
bun run build && bun run type-check && bun run lint && bun run test:ci
```

## Available Scripts

```bash
bun run build        # Bundle CJS, ESM, UMD and type declarations into dist/
bun run type-check   # Run TypeScript without emitting files
bun run lint         # Run ESLint (add --fix via `bun run lint:fix`)
bun run lint:fix     # Run ESLint with auto-fix
bun run test         # Run tests with LCOV coverage in tests/__coverage__/
bun run test:ci      # Run tests without coverage
bun run commit       # Interactive conventional-commit prompt
```

Two scripts are reserved for maintainers and CI:

```bash
bun run prepack      # Rebuilds dist/ before publishing
bun run release      # Runs semantic-release (Node 26.13+)
```

## Pre-commit Hooks

Husky runs two Git hooks after `bun install`:

- **pre-commit** — `lint-staged` runs `eslint --fix` on staged `*.{js,cjs,mjs,ts,mts}` files.
- **commit-msg** — `commitlint` validates the message against the conventional commits spec.

A **pre-push** hook runs `bun run type-check` and `bun run test`. If a push is rejected, fix the reported problem instead of bypassing the hook with `--no-verify`.

## Project Structure

```text
open-zap/
├── .github/workflows/     # CI and release workflows
├── .husky/                # Git hooks (pre-commit, commit-msg, pre-push)
├── src/
│   ├── index.ts           # Public barrel (named exports only)
│   ├── phone.ts           # normalizePhone and isValidPhone
│   ├── query.ts           # Text/UTM normalization and query encoding
│   ├── types.ts           # Public option and input types
│   └── urls.ts            # textMessage, tracked, call, share, deepLink, web
├── tests/                 # Bun tests, mirrored per module
├── rollup.config.mjs      # Single-file Rollup configuration
├── .releaserc             # semantic-release configuration
├── package.json
└── README.md
```

Guidelines:

- Source lives under `src/`; built artifacts go to `dist/` and are never committed.
- Tests live under `tests/` with the `.test.ts` extension (never under `src/`).
- Do not add package-level ESLint or Prettier configs; use the root `eslint.config.mjs`.

## Contributing Guidelines

### What we are looking for

- **Bug fixes** in URL construction, phone normalization, or text encoding.
- **New URL builders** offered by WhatsApp (with documentation and tests).
- **Documentation** improvements in README examples and JSDoc.
- **Tests** for edge cases, encoding behavior, and error paths.
- **Tooling** improvements to the build, lint, or CI setup.

### What we are not looking for

- Breaking changes to the public API without prior discussion in an issue.
- Runtime dependencies. The package is and must remain zero-dependency.
- OOP wrappers or classes around the functional API.
- Tests that only assert URL fragments — assert the complete URL.
- Changes that lower test coverage or bypass a failing lint/test.

## Development Workflow

### 1. Create a branch

```bash
git checkout -b feat/your-feature-name
# or
git checkout -b fix/issue-description
```

Branch from an up-to-date `main`.

### 2. Make your changes

- Follow the existing functional style: one exported function per URL kind, receiving an options object.
- Keep the bundle ES5-safe — no `Number.isFinite`, `Array.prototype.includes`, `URL`, `URLSearchParams`, `Object.entries`, or other ES2015+ built-ins.
- Add or update JSDoc on every touched public symbol (`@param`, `@returns`, `@throws`, `@example`).
- Update the README when behavior, options, or examples change.
- Export new runtime symbols from `src/index.ts` and add matching types in `src/types.ts`.

### 3. Test your changes

```bash
# CI-equivalent validation (recommended before opening a PR)
bun run build && bun run type-check && bun run lint && bun run test:ci

# Coverage report
bun run test
```

### 4. Commit your changes

```bash
bun run commit
```

or manually:

```bash
git commit -m "feat: add telegram link builder"
git commit -m "fix: strip trailing dot from phone numbers"
```

### 5. Push and open a pull request

```bash
git push origin feat/your-feature-name
```

## Testing

Tests use **Bun's built-in runner** (`bun:test`) — do not add Jest, Vitest, or other frameworks.

### Organization

Tests follow the **Better Specs** pattern: nested `describe` blocks whose titles start with `when ...`, and `it` blocks that describe the observable result.

```typescript
import { describe, expect, it } from 'bun:test';

import { textMessage } from '../src';

describe('textMessage', () => {
  describe('when a message is provided', () => {
    it('encodes the text parameter', () => {
      expect(textMessage({ phone: '+55 (11) 99999-9999', text: 'Hello world' })).toBe(
        'https://wa.me/5511999999999?text=Hello%20world',
      );
    });
  });
});
```

### Requirements

- One test file per module: `phone.test.ts`, `text-message.test.ts`, `tracked.test.ts`, etc.
- Assert the **exact full URL**, not just a substring; use `not.toContain` only for absence checks.
- Cover the happy path, optional-parameter combinations, encoding edge cases, and every thrown error type.
- Keep coverage high — run `bun run test` locally and review `tests/__coverage__/`.
- When the export surface changes, update `tests/exports.test.ts`.

## Code Style

### TypeScript

- Strict mode is enabled; avoid `any` and prefer `unknown` for untrusted input.
- Use `interface` for object shapes and `type` for unions.
- Use explicit return types on exported functions.
- Prefer `type` imports for type-only imports.
- Use semicolons, single quotes, and 2-space indentation — ESLint and Prettier enforce formatting.

### API design

- Functions are pure: the same options always produce the same URL.
- Accept a single options object; keep required fields required and optional fields optional.
- Validate input and throw `TypeError` (wrong type) or `RangeError` (invalid value), with messages prefixed by `open-zap:`.
- Keep query parameters in a deterministic order so snapshots and cached links stay stable.
- Export named symbols only; there is intentionally no default export.

### Naming

- **Functions**: camelCase (`textMessage`, `normalizePhone`)
- **Types/interfaces**: PascalCase (`TextMessageOptions`, `PhoneInput`)
- **Constants**: UPPER_SNAKE_CASE (`WA_ME_BASE`)
- **Files**: kebab-case (`text-message.test.ts`)

## Commits and Releases

Releases are automated with **semantic-release** on every push to `main`. Your commit message determines the next version:

| Commit type                                    | Release |
| ---------------------------------------------- | ------- |
| `feat`                                         | minor   |
| `fix`, `perf`, `refactor`, `docs`, `test`, ... | patch   |
| `BREAKING CHANGE:` footer                      | major   |

Rules:

- Use conventional commit messages (`type(scope): subject`). The scope is optional.
- Do **not** edit the `version` field in `package.json` or create release commits manually.
- Do **not** edit generated release notes or tags; semantic-release owns them.
- Breaking changes must be described in the PR before implementation, so maintainers can plan the major release.

## Pull Request Process

### Before submitting

- `bun run build` succeeds.
- `bun run type-check` passes.
- `bun run lint` passes without warnings.
- `bun run test:ci` passes.
- JSDoc is updated on changed public symbols.
- README is updated when behavior or usage changes.
- `tests/exports.test.ts` is updated if the export surface changed.
- Commits follow the conventional format.
- No runtime dependencies were added.

### PR description template

```markdown
## Description

Brief description of the change and the motivation behind it.

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update
- [ ] Tooling / CI

## Testing

- [ ] `bun run build && bun run type-check && bun run lint && bun run test:ci` passes
- [ ] New tests added
- [ ] Coverage maintained

## Checklist

- [ ] Code follows the style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] Breaking changes documented (if any)
```

### Review process

1. CI runs type-check, lint, build, tests, and a publishing dry-run on every push.
2. A maintainer reviews the change.
3. Address the requested changes and keep the branch up to date with `main`.
4. Once approved and green, the PR is merged; pushing to `main` triggers the release pipeline.

## Issue Reporting

### Bug reports

Please include:

- **Description** — what is wrong and where.
- **Reproduction** — a minimal code snippet calling the affected builder.
- **Expected behavior** and **actual behavior**, including the generated URL.
- **Environment** — `open-zap` version, Bun/Node version, OS, and (for call links) WhatsApp client.
- **Additional context** — screenshots, link to a failing CI run, etc.

### Bug report template

````markdown
**Describe the bug**

A clear description of the problem.

**To reproduce**

```typescript
import { textMessage } from 'open-zap';

const result = textMessage({ phone: '...', text: '...' });

console.log(result); // actual vs expected
```

**Expected behavior**

What you expected to happen, including the exact URL.

**Environment**

- `open-zap` version:
- Bun/Node version:
- OS:
- WhatsApp client (app, Web, Desktop):
````

## Feature Requests

When suggesting a feature, include:

- **Use case** — the problem it solves and who it affects.
- **Proposed API** — builder name, options, and the expected URL format.
- **Official reference** — a link to WhatsApp documentation for the URL scheme, when available.
- **Alternatives** — other approaches you considered.

Feature requests that propose unsupported or undocumented WhatsApp URL formats may be declined to keep the package reliable.

## License

By contributing to `open-zap`, you agree that your contributions will be licensed under the [MIT License](LICENSE).

---

Thank you for contributing to `open-zap`!
