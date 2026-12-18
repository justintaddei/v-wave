# Material Ripple for Nuxt

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![License][license-src]][license-href]
[![Nuxt][nuxt-src]][nuxt-href]

Nuxt module for the material ripple directive that actually works.

- [🏀 &nbsp;Live demo](https://justintaddei.github.io/material-ripple)
- [📖 &nbsp;Options and triggers](https://github.com/justintaddei/material-ripple#options)
- [✨ &nbsp;Release notes](https://github.com/justintaddei/material-ripple/releases)

## Features

- 🌊 &nbsp;`v-ripple` and `v-ripple-trigger` directives in every component
- ⚙️ &nbsp;Global options in `nuxt.config`
- 🖥️ &nbsp;Server-rendering safe: the ripple attaches in the browser only
- 🚀 &nbsp;Nuxt 4 and 5

## Quick Setup

Install the module to your Nuxt application with one command:

```bash
npx nuxt module add @material-ripple/nuxt
```

That's it! You can now use `v-ripple` in your Nuxt app ✨

```html
<button v-ripple>Click me!</button>
```

## Configuration

Set global [options](https://github.com/justintaddei/material-ripple#options) with the `materialRipple` key:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@material-ripple/nuxt'],
  materialRipple: {
    color: 'red',
    initialOpacity: 0.5,
    easing: 'ease-in',
  },
})
```

Besides the options, `directive` renames the directives, e.g. `directive: 'wave'` for `v-wave` and `v-wave-trigger`.

## Usage

The directives work as in Vue: see [per-element options](https://github.com/justintaddei/material-ripple/tree/master/packages/vue#options) and [triggers](https://github.com/justintaddei/material-ripple/tree/master/packages/vue#triggers).

For [programmatic control](https://github.com/justintaddei/material-ripple/tree/master/packages/vue#programmatic-control), also install `@material-ripple/vue` (with the same version as the module) to import `createTrigger`.

Migrating from `v-wave/nuxt`? See the [migration guide](https://github.com/justintaddei/material-ripple#migrating-from-v-wave-and-use-wave).

## Contribution

See the [repository](https://github.com/justintaddei/material-ripple#contribution).

## License

Published under the [MIT License](https://github.com/justintaddei/material-ripple/blob/master/LICENSE).

<!-- Badges -->

[npm-version-src]: https://img.shields.io/npm/v/@material-ripple/nuxt/latest.svg?style=flat&colorA=020420&colorB=00DC82
[npm-version-href]: https://npmjs.com/package/@material-ripple/nuxt
[npm-downloads-src]: https://img.shields.io/npm/dm/@material-ripple/nuxt.svg?style=flat&colorA=020420&colorB=00DC82
[npm-downloads-href]: https://npm.chart.dev/@material-ripple/nuxt
[license-src]: https://img.shields.io/npm/l/@material-ripple/nuxt.svg?style=flat&colorA=020420&colorB=00DC82
[license-href]: https://npmjs.com/package/@material-ripple/nuxt
[nuxt-src]: https://img.shields.io/badge/Nuxt-020420?logo=nuxt
[nuxt-href]: https://nuxt.com
