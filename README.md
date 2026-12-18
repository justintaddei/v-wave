![Material Ripple](https://raw.githubusercontent.com/justintaddei/material-ripple/assets/logo-small.png)

# Material Ripple

[![License][license-src]][license-href]
[![Vue][vue-src]][vue-href]
[![Nuxt][nuxt-src]][nuxt-href]
[![React][react-src]][react-href]
[![JavaScript][javascript-src]][javascript-href]

The material ripple effect that actually works, for Vue, Nuxt, React, and vanilla JavaScript.

- [🏀 &nbsp;Live demo](https://justintaddei.github.io/material-ripple)
- [✨ &nbsp;Release notes](https://github.com/justintaddei/material-ripple/releases)

## Features

- 👆 &nbsp;Starts on `pointerdown` instead of `pointerup`, like native ripples
- ⌨️ &nbsp;Responds to the keyboard on accessible elements (<kbd>Enter</kbd> and <kbd>Space</kbd> on a `<button>`)
- 📱 &nbsp;Cancels itself if the pointer moves right away (e.g. when scrolling on a phone), like Android ripples
- 🎨 &nbsp;Matches the element's text color by default (`currentColor`), or any CSS `background`
- 🧩 &nbsp;Doesn't change how the element looks or lays out, even with `display: flex` or independent border radii
- 🎯 &nbsp;Triggers to start a ripple from another element, or from code
- ♿ &nbsp;Respects `prefers-reduced-motion` and the `disabled` attribute
- ⚡ &nbsp;Animates with CSS transforms, and has no dependencies

## Packages

| Package                                             | For                                     | Version                                                 | Downloads                                                     |
| --------------------------------------------------- | --------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------- |
| [`@material-ripple/vue`](./packages/vue#readme)     | Vue 3                                   | [![npm version][vue-version-src]][vue-version-href]     | [![npm downloads][vue-downloads-src]][vue-downloads-href]     |
| [`@material-ripple/nuxt`](./packages/nuxt#readme)   | Nuxt 4 and 5                            | [![npm version][nuxt-version-src]][nuxt-version-href]   | [![npm downloads][nuxt-downloads-src]][nuxt-downloads-href]   |
| [`@material-ripple/react`](./packages/react#readme) | React 19                                | [![npm version][react-version-src]][react-version-href] | [![npm downloads][react-downloads-src]][react-downloads-href] |
| [`@material-ripple/core`](./packages/core#readme)   | Vanilla JavaScript and other frameworks | [![npm version][core-version-src]][core-version-href]   | [![npm downloads][core-downloads-src]][core-downloads-href]   |

The framework packages are thin adapters over `@material-ripple/core`, so the ripple looks and behaves the same everywhere, and every package takes the same [options](#options). The core also works on its own, in vanilla JavaScript or any other framework, e.g. as a Svelte action.

## Quick Setup

### Vue

```bash
npm i @material-ripple/vue
```

```js
import { createApp } from 'vue'
import MaterialRipple from '@material-ripple/vue'
import App from './App.vue'

createApp(App).use(MaterialRipple).mount('#app')
```

```html
<button v-ripple>Click me!</button>
```

See the [Vue documentation](./packages/vue#readme) for more.

### Nuxt

```bash
npx nuxt module add @material-ripple/nuxt
```

```html
<button v-ripple>Click me!</button>
```

See the [Nuxt documentation](./packages/nuxt#readme) for more.

### React

```bash
npm i @material-ripple/react
```

```jsx
import { useRipple } from '@material-ripple/react'

function MyButton() {
  const ripple = useRipple()

  return <button ref={ripple}>Click me!</button>
}
```

See the [React documentation](./packages/react#readme) for more.

### Vanilla JavaScript

```bash
npm i @material-ripple/core
```

```js
import { createRipple } from '@material-ripple/core'

const { attach } = createRipple()

attach(document.querySelector('button'))
```

See the [core documentation](./packages/core#readme) for more, including other frameworks.

## Options

![Example of default options](https://raw.githubusercontent.com/justintaddei/material-ripple/assets/default-example.gif)

Out of the box, the ripple matches the text color of its element, with defaults that make it feel responsive. Every option can be changed per element, and except in React also globally:

|                        | Per element                            | Globally                                              |
| ---------------------- | -------------------------------------- | ----------------------------------------------------- |
| **Vue**                | `<button v-ripple="{ color: 'red' }">` | `app.use(MaterialRipple, { color: 'red' })`           |
| **Nuxt**               | `<button v-ripple="{ color: 'red' }">` | `materialRipple: { color: 'red' }` in `nuxt.config`   |
| **React**              | `useRipple({ color: 'red' })`          | [A hook of your own](./packages/react#global-options) |
| **Vanilla JavaScript** | `attach(button, { color: 'red' })`     | `createRipple({ color: 'red' })`                      |

| Name                                                        |     Default      | Type                                 |
| ----------------------------------------------------------- | :--------------: | ------------------------------------ |
| [color](#color)                                             | `'currentColor'` | `string`                             |
| [initialOpacity](#initialopacity)                           |      `0.2`       | `number`                             |
| [finalOpacity](#finalopacity)                               |      `0.1`       | `number`                             |
| [duration](#duration)                                       |      `0.4`       | `number`                             |
| [dissolveDuration](#dissolveduration)                       |      `0.15`      | `number`                             |
| [waitForRelease](#waitforrelease)                           |      `true`      | `boolean`                            |
| [easing](#easing)                                           |   `'ease-out'`   | `string`                             |
| [cancellationPeriod](#cancellationperiod)                   |       `75`       | `number`                             |
| [trigger](#trigger)                                         |     `'auto'`     | `string \| boolean \| RippleTrigger` |
| [disabled](#disabled)                                       |     `false`      | `boolean`                            |
| [respectDisabledAttribute](#respectdisabledattribute)       |      `true`      | `boolean`                            |
| [respectPrefersReducedMotion](#respectprefersreducedmotion) |      `true`      | `boolean`                            |
| [stopPropagation](#stoppropagation)                         |     `false`      | `boolean`                            |
| [tagName](#tagname)                                         |     `'div'`      | `string`                             |

### `color`

- **Type:** `string` (any value of the CSS [`background`](https://developer.mozilla.org/en-US/docs/Web/CSS/background#formal_syntax) property)
- **Default:** `'currentColor'`

The background of the ripple: a color, a gradient, or an image.

<details>
<summary>Examples</summary>

`{ color: 'red' }`

![](https://raw.githubusercontent.com/justintaddei/material-ripple/assets/color-red.gif)

`{ color: 'radial-gradient(closest-side, #fff, #00f, #fff)' }`

![](https://raw.githubusercontent.com/justintaddei/material-ripple/assets/color-gradient.gif)

`{ color: 'no-repeat url(https://...) 0 0 / cover' }`

![](https://raw.githubusercontent.com/justintaddei/material-ripple/assets/color-image.gif)

</details>

### `initialOpacity`

- **Type:** `number`
- **Default:** `0.2`

The opacity of the ripple when it first appears.

<details>
<summary>Examples</summary>

`{ initialOpacity: 1 }`

![](https://raw.githubusercontent.com/justintaddei/material-ripple/assets/color-initial-opacity-1.gif)

`{ initialOpacity: 0 }`

![](https://raw.githubusercontent.com/justintaddei/material-ripple/assets/color-initial-opacity-0.gif)

</details>

### `finalOpacity`

- **Type:** `number`
- **Default:** `0.1`

The opacity of the ripple once it has stopped growing.

<details>
<summary>Examples</summary>

`{ finalOpacity: 1 }`

![](https://raw.githubusercontent.com/justintaddei/material-ripple/assets/color-final-opacity-1.gif)

`{ finalOpacity: 0 }`

![](https://raw.githubusercontent.com/justintaddei/material-ripple/assets/color-final-opacity-0.gif)

</details>

### `duration`

- **Type:** `number` (seconds)
- **Default:** `0.4`

How long the ripple takes to grow. The whole animation takes `duration + dissolveDuration`.

<details>
<summary>Example</summary>

`{ duration: 3 }`

![](https://raw.githubusercontent.com/justintaddei/material-ripple/assets/duration-3s.gif)

</details>

### `dissolveDuration`

- **Type:** `number` (seconds)
- **Default:** `0.15`

How long the ripple takes to fade out once it has reached its full size. The whole animation takes `duration + dissolveDuration`.

<details>
<summary>Example</summary>

`{ dissolveDuration: 3 }`

![](https://raw.githubusercontent.com/justintaddei/material-ripple/assets/dissolve-duration-3s.gif)

</details>

### `waitForRelease`

- **Type:** `boolean`
- **Default:** `true`

When `true`, the ripple doesn't fade out until the pointer is released.

### `easing`

- **Type:** `string` (a CSS [`<easing-function>`](https://developer.mozilla.org/en-US/docs/Web/CSS/transition-timing-function))
- **Default:** `'ease-out'`

The easing of the ripple's growth.

<details>
<summary>Example</summary>

`{ easing: 'cubic-bezier(0,.57,.89,0)' }`

![](https://raw.githubusercontent.com/justintaddei/material-ripple/assets/easing.gif)

</details>

### `cancellationPeriod`

- **Type:** `number` (milliseconds)
- **Default:** `75`

How long to wait before showing the ripple. If the pointer moves during this time (e.g. when scrolling on a phone), the ripple is canceled.

> [!NOTE]
> The ripple doesn't appear until this period is over, so values above 100 can feel sluggish.

### `trigger`

- **Type:** `'auto' | string | boolean | RippleTrigger`
- **Default:** `'auto'`

Which [trigger](#triggers) starts the ripple:

- `'auto'`: a trigger without an ID inside the element, if there is one. Otherwise, the element itself.
- `true`: only a trigger without an ID inside the element.
- `false`: only the element itself. Triggers inside it are ignored.
- Any other string: only triggers with that ID, wherever they are on the page.
- A `RippleTrigger`: only your code, through [programmatic control](#programmatic-control). Pointer events are ignored.

### `disabled`

- **Type:** `boolean`
- **Default:** `false`

Turns the ripple off, whatever [`respectDisabledAttribute`](#respectdisabledattribute) is set to.

### `respectDisabledAttribute`

- **Type:** `boolean`
- **Default:** `true`

When `true`, elements with the HTML `disabled` attribute don't show the ripple.

### `respectPrefersReducedMotion`

- **Type:** `boolean`
- **Default:** `true`

When `true`, the ripple doesn't show for users whose [`prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) preference is `reduce`.

### `stopPropagation`

- **Type:** `boolean`
- **Default:** `false`

Stops the `pointerdown` event from propagating to parent elements.

### `tagName`

- **Type:** `string`
- **Default:** `'div'`

The tag of the element that holds the ripple. Change it if a `div` interferes with selectors such as `:last-of-type`.

## Triggers

A trigger is an element that starts the ripple of another element, whose [`trigger`](#trigger) option decides which triggers it listens to.

A trigger **without an ID** starts the ripple of the element it is in. Here, the label only ripples when the icon is pressed:

```html
<!-- Vue and Nuxt -->
<label v-ripple>
  <input type="password" />
  <img v-ripple-trigger src="eye.svg" />
</label>
```

```jsx
// React
const ripple = useRipple()
const trigger = useRippleTrigger()

return (
  <label ref={ripple}>
    <input type="password" />
    <img ref={trigger} src="eye.svg" />
  </label>
)
```

A trigger **with an ID** starts the ripple of every element whose `trigger` option is that ID, wherever they are on the page, so triggers and elements can have many-to-many relationships. Here, the button starts the ripple of the avatar:

```html
<!-- Vue and Nuxt -->
<img v-ripple="{ trigger: 'avatar' }" src="avatar.png" />
<button v-ripple-trigger:avatar>Change avatar</button>
```

```jsx
// React
const ripple = useRipple({ trigger: 'avatar' })
const trigger = useRippleTrigger('avatar')

return (
  <>
    <img ref={ripple} src="avatar.png" />
    <button ref={trigger}>Change avatar</button>
  </>
)
```

An element can also be a trigger for others and have a ripple of its own. See the grid example on the [live demo](https://justintaddei.github.io/material-ripple), and in React, [combine the refs](./packages/react#combining-refs).

In vanilla JavaScript, make an element a trigger with [`attachTrigger`](./packages/core#triggers).

### Programmatic control

`createTrigger()` returns a `RippleTrigger` that you pass as the `trigger` option to start the ripple from code, e.g. after another action or on an event other than `pointerdown`. The element then ignores pointer events entirely.

- **Vue and Nuxt:** `createTrigger`, see the [Vue documentation](./packages/vue#programmatic-control).
- **React:** `createTrigger`, see the [React documentation](./packages/react#programmatic-control).
- **Vanilla JavaScript:** `createTrigger`, see the [core documentation](./packages/core#programmatic-control).

A `RippleTrigger` has three methods:

| Method                     | Description                                                                                                                                                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `trigger.press(position?)` | Starts the ripple, from `{ x, y }` in viewport coordinates or from the center of the element. You can pass a `MouseEvent` or `PointerEvent`, since they have `x` and `y`. In React, pass `event.nativeEvent`. |
| `trigger.release()`        | Releases the ripple, which fades out if [`waitForRelease`](#waitforrelease) is `true`.                                                                                                                        |
| `trigger.cancel()`         | Cancels the ripple right away, as when the pointer moves during the [cancellation period](#cancellationperiod).                                                                                               |

> [!NOTE]
> A `RippleTrigger` controls one element: create one for each element you want to control.

## Migrating from v-wave and use-wave

Material Ripple was previously published as [`v-wave`](https://www.npmjs.com/package/v-wave) for Vue and Nuxt, and as [`use-wave`](https://www.npmjs.com/package/use-wave) for React. The options are unchanged.

| v-wave                                       | Material Ripple                                      |
| -------------------------------------------- | ---------------------------------------------------- |
| `npm i v-wave`                               | `npm i @material-ripple/vue`                         |
| `import VWave from 'v-wave'`                 | `import MaterialRipple from '@material-ripple/vue'`  |
| `VWave.createLocalWaveDirective()`           | `createDirectives()`                                 |
| `{ vWave, vWaveTrigger, wave, waveTrigger }` | `{ vRipple, vRippleTrigger, ripple, rippleTrigger }` |
| `IVWaveDirectiveOptions`                     | `RippleOptions`                                      |
| `IVWavePluginOptions`                        | `RipplePluginOptions`                                |
| `VWaveTrigger`                               | `RippleTrigger`                                      |
| `modules: ['v-wave/nuxt']`                   | `modules: ['@material-ripple/nuxt']`                 |
| `vWave: { ... }` in `nuxt.config`            | `materialRipple: { ... }`                            |
| `v-wave` and `v-wave-trigger`                | `v-ripple` and `v-ripple-trigger`                    |
| `data-v-wave-*` attributes                   | `data-material-ripple-*`                             |

To keep `v-wave` and `v-wave-trigger` in your templates, set the [`directive` option](./packages/vue#changing-the-directives-name) to `'wave'`.

| use-wave                         | Material Ripple                                      |
| -------------------------------- | ---------------------------------------------------- |
| `npm i use-wave`                 | `npm i @material-ripple/react` (requires React 19)   |
| `import useWave from 'use-wave'` | `import { useRipple } from '@material-ripple/react'` |
| `useWave(options)`               | `useRipple(options)`                                 |

## Contribution

Contributions are welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) for how the repository is organized.

<details>
<summary>Local development</summary>

```bash
# Install dependencies
pnpm install

# Build the core and Vue packages, and generate the Nuxt module's types
pnpm dev:prepare

# Run the tests
pnpm test

# Lint, type check, and format
pnpm lint
pnpm test:types
pnpm fmt

# Build every package
pnpm build
```

</details>

## License

Published under the [MIT License](./LICENSE).

<!-- Badges -->

[license-src]: https://img.shields.io/github/license/justintaddei/material-ripple.svg?style=flat&colorA=020420&colorB=00DC82
[license-href]: ./LICENSE
[vue-src]: https://img.shields.io/badge/Vue-020420?logo=vue.js
[vue-href]: https://vuejs.org
[nuxt-src]: https://img.shields.io/badge/Nuxt-020420?logo=nuxt
[nuxt-href]: https://nuxt.com
[react-src]: https://img.shields.io/badge/React-020420?logo=react
[react-href]: https://react.dev
[javascript-src]: https://img.shields.io/badge/JavaScript-020420?logo=javascript
[javascript-href]: https://developer.mozilla.org/docs/Web/JavaScript
[vue-version-src]: https://img.shields.io/npm/v/@material-ripple/vue/latest.svg?style=flat&colorA=020420&colorB=00DC82
[vue-version-href]: https://npmjs.com/package/@material-ripple/vue
[vue-downloads-src]: https://img.shields.io/npm/dm/@material-ripple/vue.svg?style=flat&colorA=020420&colorB=00DC82
[vue-downloads-href]: https://npm.chart.dev/@material-ripple/vue
[nuxt-version-src]: https://img.shields.io/npm/v/@material-ripple/nuxt/latest.svg?style=flat&colorA=020420&colorB=00DC82
[nuxt-version-href]: https://npmjs.com/package/@material-ripple/nuxt
[nuxt-downloads-src]: https://img.shields.io/npm/dm/@material-ripple/nuxt.svg?style=flat&colorA=020420&colorB=00DC82
[nuxt-downloads-href]: https://npm.chart.dev/@material-ripple/nuxt
[react-version-src]: https://img.shields.io/npm/v/@material-ripple/react/latest.svg?style=flat&colorA=020420&colorB=00DC82
[react-version-href]: https://npmjs.com/package/@material-ripple/react
[react-downloads-src]: https://img.shields.io/npm/dm/@material-ripple/react.svg?style=flat&colorA=020420&colorB=00DC82
[react-downloads-href]: https://npm.chart.dev/@material-ripple/react
[core-version-src]: https://img.shields.io/npm/v/@material-ripple/core/latest.svg?style=flat&colorA=020420&colorB=00DC82
[core-version-href]: https://npmjs.com/package/@material-ripple/core
[core-downloads-src]: https://img.shields.io/npm/dm/@material-ripple/core.svg?style=flat&colorA=020420&colorB=00DC82
[core-downloads-href]: https://npm.chart.dev/@material-ripple/core
