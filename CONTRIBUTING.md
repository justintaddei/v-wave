# Contributing to material-ripple

Thank you for your interest contributing to material-ripple! As this project is maintained by just one person, your help is greatly appreciated.

## Table of contents

- [Contributing to material-ripple](#contributing-to-material-ripple)
  - [Table of contents](#table-of-contents)
  - [Prerequisites](#prerequisites)
  - [Setup](#setup)
  - [Development](#development)
    - [Testing](#testing)
    - [Linting and formatting](#linting-and-formatting)
    - [Building](#building)
  - [Raising a pull request](#raising-a-pull-request)
  - [Releasing](#releasing)

## Prerequisites

This project uses pnpm for package management. Installation instructions can be found [here](https://pnpm.io/installation).

## Setup

Run `pnpm install` to install dependencies and set up git commit hooks, then run `pnpm dev:prepare` to build `@material-ripple/core` and `@material-ripple/vue` and generate the types of the Nuxt module (linting and type checking need them). Run `pnpm dev:prepare` again after updating dependencies or changing the Nuxt module's options.

This repository is a pnpm workspace:

- [`packages/core`](packages/core): `@material-ripple/core`, the framework-agnostic core (the ripple animation, triggers, and attaching ripples to elements), which also works on its own in vanilla JavaScript. It must not import any framework, which linting enforces.
- [`packages/vue`](packages/vue): the `@material-ripple/vue` Vue plugin, a thin layer of directives over the core.
- [`packages/react`](packages/react): the `@material-ripple/react` hooks, a thin layer over the core.

  Both depend on `@material-ripple/core` and import it by name, never by relative path (linting enforces this, as it would bundle a copy of the core). Their tests and type checks read the core's source, through the `@material-ripple/source` export condition that `vitest.config.ts` and `tsconfig.json` enable, so changes to the core don't need a rebuild there.

- [`packages/nuxt`](packages/nuxt): the `@material-ripple/nuxt` Nuxt module, built with [`@nuxt/module-builder`](https://github.com/nuxt/module-builder). It runs on the built `@material-ripple/vue` and `@material-ripple/core`, so rebuild them (`pnpm dev:prepare`) after changing them.

The root `README.md` documents what all packages share (the options and triggers), and each package's `README.md` documents its own API. They are published with the package, along with the root `LICENSE`, which is copied when packing.

Dependency versions are kept in the named [catalogs](https://pnpm.io/catalogs) of `pnpm-workspace.yaml` (`dev`, `nuxt`, `react`, and `vue`), and each `package.json` refers to them, e.g. `"vitest": "catalog:dev"`. Add a dependency with `pnpm add -D <name> --filter <package> --save-catalog-name <catalog>`. Peer dependency ranges are the exception: they state which versions users may install, so they stay in each `package.json`.

**If you're using VSCode, I recommend installing the following extensions:**

- [oxc](https://marketplace.visualstudio.com/items?itemName=oxc.oxc-vscode) (for displaying linting/formatting errors from oxlint and oxfmt)
- [vitest](https://marketplace.visualstudio.com/items?itemName=vitest.explorer) (for displaying vitest test results in the editor)

## Development

### Testing

This project uses [vitest](https://vitest.dev) for testing.

> If you're familiar with Jest, you should be able to write most tests using your existing knowledge, substituting `jest.*` functions for `vi.*`.

Run `pnpm test` to run the test suite, or e.g. `pnpm --filter @material-ripple/react test:watch` to run a package's tests in watch mode.  
Run `pnpm test:coverage` to run the test suite and generate a coverage report.  
Run `pnpm test:types` to type check the Nuxt module.

When writing tests, place them in the package's `test` directory, mirroring the path of the file they are testing in `src`.  
Test files should follow this naming convention: `<name of source file>.test.ts` (`.test.tsx` for tests with JSX).

### Linting and formatting

Run `pnpm lint` to lint the project (including type checking), or `pnpm lint:fix` to also apply fixes.  
Run `pnpm fmt` to format the project, or `pnpm fmt:check` to check formatting without writing any changes.

### Building

Run `pnpm build` to build every package for production.  
Run e.g. `pnpm --filter @material-ripple/vue dev` to build a package and watch for changes.

## Raising a pull request

When you're ready to raise a pull request, please follow these steps:

1. Give the pull request a title that follows [Conventional Commits](https://www.conventionalcommits.org) and meaningfully describes your changes, e.g. `fix(react): keep the ripple when the options change`. Pull requests are squash merged, so the title becomes the commit message, which is used to bump the version and generate the changelog. The commits in the pull request can have any message.
   - The scope is optional, and can be `core`, `vue`, `nuxt`, `react`, or `deps`. For changes to CI or the docs, use the `ci` or `docs` type, e.g. `ci: update node version` or `docs(react): add a server rendering example`.
   - The subject must not start with an uppercase letter.

   A check validates the title, and runs again when you edit it.

2. When you commit your changes, a hook formats the staged files and lints them, applying fixes where it can. Please do not commit using `git commit --no-verify`. If you do, the CI will fail for the pull request, and you'll need to fix the errors before it can be merged. Tests run in the CI; run `pnpm test` locally before pushing.
3. Please try to provide as much context as possible in the PR description as it will help me to review your changes more quickly.

## Releasing

Releases are automated with [uppt](https://github.com/danielroe/uppt). The published packages (`@material-ripple/core`, `@material-ripple/vue`, `@material-ripple/nuxt`, and `@material-ripple/react`) are released together, with the same version and a single `vX.Y.Z` tag.

1. Every push to `master` opens or updates a draft release PR (`release/vX.Y.Z`). It bumps the version of every package from the conventional commits since the last tag, and its description holds the changelog. Notes added above `## 👉 Changelog` in the description are kept. To release another version, change `version` in the packages' `package.json` on the release branch.
2. Merging the release PR tags its commit, creates a GitHub release from the PR description, and starts the publish run.
3. The publish run packs every package (which builds them) and stages them on npm with trusted publishing. They go live once a maintainer approves them on npmjs.com.

To cut a prerelease, run the `release` workflow from `master` with the `prerelease` input set, e.g. `gh workflow run release.yml -f prerelease=beta`.
