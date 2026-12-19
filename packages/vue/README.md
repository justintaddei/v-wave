# Material Ripple for Vue

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![License][license-src]][license-href]
[![Vue][vue-src]][vue-href]

The material ripple directive for Vue 3 that actually works.

- [🏀 &nbsp;Live demo](https://justintaddei.github.io/material-ripple)
- [📖 &nbsp;Options and triggers](https://github.com/justintaddei/material-ripple#options)
- [✨ &nbsp;Release notes](https://github.com/justintaddei/material-ripple/releases)

> [!TIP]
> Using Nuxt? Install [`@material-ripple/nuxt`](https://github.com/justintaddei/material-ripple/tree/master/packages/nuxt#readme) instead.

## Quick Setup

Install the package:

```bash
npm i @material-ripple/vue
```

Register the plugin:

```js
import { createApp } from 'vue'
import MaterialRipple from '@material-ripple/vue'
import App from './App.vue'

createApp(App).use(MaterialRipple).mount('#app')
```

That's it! Add the `v-ripple` directive to any element ✨

```html
<button v-ripple>Click me!</button>
```

<details>
<summary>Without a bundler</summary>

```html
<script type="importmap">
  {
    "imports": {
      "vue": "https://unpkg.com/vue@3/dist/vue.esm-browser.prod.js",
      "@material-ripple/core": "https://unpkg.com/@material-ripple/core",
      "@material-ripple/vue": "https://unpkg.com/@material-ripple/vue"
    }
  }
</script>

<script type="module">
  import { createApp } from 'vue'
  import MaterialRipple from '@material-ripple/vue'

  createApp({}).use(MaterialRipple).mount('#app')
</script>
```

</details>

## Usage

### Options

Pass [options](https://github.com/justintaddei/material-ripple#options) globally, when registering the plugin:

```js
app.use(MaterialRipple, {
  color: 'red',
  initialOpacity: 0.5,
  easing: 'ease-in',
})
```

Or per element, where they take precedence over the global options:

```html
<button v-ripple="{ color: 'red', initialOpacity: 0.5, easing: 'ease-in' }">Click me!</button>
```

### Triggers

The `v-ripple-trigger` directive makes an element a [trigger](https://github.com/justintaddei/material-ripple#triggers). Without an ID, it starts the ripple of the element it is in:

```html
<label v-ripple>
  <input :type="showPassword ? 'text' : 'password'" />
  <img v-ripple-trigger src="eye.svg" @click="showPassword = !showPassword" />
</label>
```

With an ID as its argument, it starts the ripple of every element whose `trigger` option is that ID:

```html
<button v-ripple="{ trigger: 'second' }" v-ripple-trigger:first>First</button>
<button v-ripple="{ trigger: 'first' }" v-ripple-trigger:second>Second</button>
```

### Programmatic control

`createTrigger()` returns a [`RippleTrigger`](https://github.com/justintaddei/material-ripple#programmatic-control) to start the ripple from code. Create one per element. Here, the ripple starts when the pointer enters the button, and fades out when it leaves:

```html
<script setup>
  import { createTrigger } from '@material-ripple/vue'

  const trigger = createTrigger()
</script>

<template>
  <button v-ripple="{ trigger }" @pointerenter="trigger.press" @pointerleave="trigger.release">
    Hover me!
  </button>
</template>
```

### Registering the directives locally

`createDirectives()` creates the directives without registering them, e.g. to register them in a single component. It takes the same options as the plugin, except `directive`.

With the Composition API:

```html
<script setup>
  import { createDirectives } from '@material-ripple/vue'

  const { vRipple, vRippleTrigger } = createDirectives({ color: 'red' })
</script>

<template>
  <button v-ripple>Click me!</button>
</template>
```

With the Options API:

```html
<script>
  import { createDirectives } from '@material-ripple/vue'

  const { ripple, rippleTrigger } = createDirectives({ color: 'red' })

  export default {
    directives: { ripple, rippleTrigger },
  }
</script>

<template>
  <button v-ripple>Click me!</button>
</template>
```

Both functions are also available on the plugin object, as `MaterialRipple.createTrigger()` and `MaterialRipple.createDirectives()`.

### Changing the directive's name

The `directive` option renames the directives, e.g. to keep your templates when migrating from another ripple directive, or when another library (such as Vuetify) already registers `v-ripple`. It can only be set globally.

```js
app.use(MaterialRipple, {
  directive: 'wave',
})
```

```html
<button v-wave>Click me!</button> <img v-wave-trigger src="eye.svg" />
```

Migrating from `v-wave`? See the [migration guide](https://github.com/justintaddei/material-ripple#migrating-from-v-wave-and-use-wave).

## License

Published under the [MIT License](https://github.com/justintaddei/material-ripple/blob/master/LICENSE).

<!-- Badges -->

[npm-version-src]: https://img.shields.io/npm/v/@material-ripple/vue/latest.svg?style=flat&colorA=020420&colorB=00DC82
[npm-version-href]: https://npmjs.com/package/@material-ripple/vue
[npm-downloads-src]: https://img.shields.io/npm/dm/@material-ripple/vue.svg?style=flat&colorA=020420&colorB=00DC82
[npm-downloads-href]: https://npm.chart.dev/@material-ripple/vue
[license-src]: https://img.shields.io/npm/l/@material-ripple/vue.svg?style=flat&colorA=020420&colorB=00DC82
[license-href]: https://npmjs.com/package/@material-ripple/vue
[vue-src]: https://img.shields.io/badge/Vue-020420?logo=vue.js
[vue-href]: https://vuejs.org
