# Material Ripple

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![License][license-src]][license-href]

The material ripple effect that actually works, for vanilla JavaScript and any framework.

- [🏀 &nbsp;Live demo](https://justintaddei.github.io/material-ripple)
- [📖 &nbsp;Options and triggers](https://github.com/justintaddei/material-ripple#options)
- [✨ &nbsp;Release notes](https://github.com/justintaddei/material-ripple/releases)

> [!TIP]
> Using Vue, Nuxt, or React? Install [`@material-ripple/vue`](https://github.com/justintaddei/material-ripple/tree/master/packages/vue#readme), [`@material-ripple/nuxt`](https://github.com/justintaddei/material-ripple/tree/master/packages/nuxt#readme), or [`@material-ripple/react`](https://github.com/justintaddei/material-ripple/tree/master/packages/react#readme) instead.

## Quick Setup

Install the package:

```bash
npm i @material-ripple/core
```

That's it! Attach a ripple to any element ✨

```js
import { createRipple } from '@material-ripple/core'

const { attach } = createRipple()

attach(document.querySelector('button'))
```

<details>
<summary>Without a bundler</summary>

```html
<button>Click me!</button>

<script type="module">
  import { createRipple } from 'https://unpkg.com/@material-ripple/core'

  createRipple().attach(document.querySelector('button'))
</script>
```

</details>

## Usage

### Options

`createRipple` takes the global [options](https://github.com/justintaddei/material-ripple#options), and `attach` the options of one element, which take precedence:

```js
const { attach } = createRipple({ color: 'red', easing: 'ease-in' })

attach(button, { initialOpacity: 0.5 })
```

`attach` returns a binding that replaces the element's options, or removes the ripple, including its event listeners:

```js
const ripple = attach(button, { color: 'red' })

ripple.update({ color: 'blue' })
ripple.destroy()
```

### Triggers

`attachTrigger` makes an element a [trigger](https://github.com/justintaddei/material-ripple#triggers). Without an ID, it starts the ripple of the element it is in:

```js
const { attach, attachTrigger } = createRipple()

attach(document.querySelector('label'))
attachTrigger(document.querySelector('label img'))
```

With an ID, it starts the ripple of every element whose `trigger` option is that ID:

```js
attach(avatar, { trigger: 'avatar' })
attachTrigger(changeAvatarButton, 'avatar')
```

Like `attach`, it returns a binding: `update(id)` changes the ID, and `destroy()` removes the trigger.

### Programmatic control

`createTrigger()` returns a [`RippleTrigger`](https://github.com/justintaddei/material-ripple#programmatic-control) to start the ripple from code. Create one per element. Here, the ripple starts when the pointer enters the button, and fades out when it leaves:

```js
import { createRipple, createTrigger } from '@material-ripple/core'

const trigger = createTrigger()
createRipple().attach(button, { trigger })

button.addEventListener('pointerenter', trigger.press)
button.addEventListener('pointerleave', trigger.release)
```

### Other frameworks

`attach` fits most component lifecycles: call it when the element is mounted, `update` when the options change, and `destroy` when it's removed.

<details>
<summary>Svelte</summary>

A Svelte action returns `update` and `destroy`, just like `attach`:

```js
// ripple.js
import { createRipple } from '@material-ripple/core'

const { attach } = createRipple()

export const ripple = (node, options) => attach(node, options)
```

```svelte
<script>
  import { ripple } from './ripple.js'
</script>

<button use:ripple={{ color: 'red' }}>Click me!</button>
```

</details>

<details>
<summary>Web components</summary>

```js
import { createRipple } from '@material-ripple/core'

const { attach } = createRipple()

class RippleButton extends HTMLElement {
  #ripple

  connectedCallback() {
    this.#ripple = attach(this)
  }

  disconnectedCallback() {
    this.#ripple?.destroy()
  }
}

customElements.define('ripple-button', RippleButton)
```

</details>

### Server rendering

Importing the package is safe on the server: it only touches the DOM once `attach` is called, which should happen in the browser.

### TypeScript

The package exports the types of its API: `RippleOptions`, `RippleTrigger`, `Ripple`, `RippleBinding`, `TriggerBinding`, and `Vector`, as well as `DEFAULT_RIPPLE_OPTIONS`.

## License

Published under the [MIT License](https://github.com/justintaddei/material-ripple/blob/master/LICENSE).

<!-- Badges -->

[npm-version-src]: https://img.shields.io/npm/v/@material-ripple/core/latest.svg?style=flat&colorA=020420&colorB=00DC82
[npm-version-href]: https://npmjs.com/package/@material-ripple/core
[npm-downloads-src]: https://img.shields.io/npm/dm/@material-ripple/core.svg?style=flat&colorA=020420&colorB=00DC82
[npm-downloads-href]: https://npm.chart.dev/@material-ripple/core
[license-src]: https://img.shields.io/npm/l/@material-ripple/core.svg?style=flat&colorA=020420&colorB=00DC82
[license-href]: https://npmjs.com/package/@material-ripple/core
