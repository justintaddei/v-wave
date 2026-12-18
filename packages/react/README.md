# Material Ripple for React

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![License][license-src]][license-href]
[![React][react-src]][react-href]

The material ripple hook for React that actually works.

- [🏀 &nbsp;Live demo](https://justintaddei.github.io/material-ripple)
- [📖 &nbsp;Options and triggers](https://github.com/justintaddei/material-ripple#options)
- [✨ &nbsp;Release notes](https://github.com/justintaddei/material-ripple/releases)

## Quick Setup

Install the package (React 19 or later):

```bash
npm i @material-ripple/react
```

That's it! Attach the ref from `useRipple` to any element ✨

```jsx
import { useRipple } from '@material-ripple/react'

function MyButton() {
  const ripple = useRipple()

  return <button ref={ripple}>Click me!</button>
}
```

## Usage

### Options

`useRipple` takes the [options](https://github.com/justintaddei/material-ripple#options) of its ripple:

```jsx
const ripple = useRipple({ color: 'red', initialOpacity: 0.5, easing: 'ease-in' })
```

Writing the options inline is fine: they are compared between renders, and only passed on to the elements when they change.

The same ref can be attached to any number of elements:

```jsx
function Menu({ items }) {
  const ripple = useRipple()

  return (
    <ul>
      {items.map((item) => (
        <li key={item.id} ref={ripple}>
          {item.label}
        </li>
      ))}
    </ul>
  )
}
```

### Global options

There is no global configuration: to share options, wrap `useRipple` in a hook of your own.

```js
import { useRipple } from '@material-ripple/react'

export const useBrandRipple = (options) => useRipple({ color: 'rebeccapurple', ...options })
```

### Triggers

`useRippleTrigger` returns a ref that makes an element a [trigger](https://github.com/justintaddei/material-ripple#triggers). Without an ID, it starts the ripple of the element it is in:

```jsx
function PasswordInput() {
  const [visible, setVisible] = useState(false)
  const ripple = useRipple()
  const trigger = useRippleTrigger()

  return (
    <label ref={ripple}>
      <input type={visible ? 'text' : 'password'} />
      <img ref={trigger} src="eye.svg" onClick={() => setVisible(!visible)} />
    </label>
  )
}
```

With an ID, it starts the ripple of every element whose `trigger` option is that ID:

```jsx
function Profile() {
  const ripple = useRipple({ trigger: 'avatar' })
  const trigger = useRippleTrigger('avatar')

  return (
    <>
      <img ref={ripple} src="avatar.png" />
      <button ref={trigger}>Change avatar</button>
    </>
  )
}
```

### Programmatic control

`createTrigger()` returns a [`RippleTrigger`](https://github.com/justintaddei/material-ripple#programmatic-control) to start the ripple from code. Create it once per element, e.g. with `useState`: a new trigger on every render would not be connected to the element. Here, the ripple starts when the pointer enters the button, and fades out when it leaves. React wraps events, and the wrapper has no `x` and `y`, so pass `press` the browser's event, `event.nativeEvent`:

```jsx
import { createTrigger, useRipple } from '@material-ripple/react'
import { useState } from 'react'

function HoverButton() {
  const [trigger] = useState(createTrigger)
  const ripple = useRipple({ trigger })

  return (
    <button
      ref={ripple}
      onPointerEnter={(event) => trigger.press(event.nativeEvent)}
      onPointerLeave={trigger.release}
    >
      Hover me!
    </button>
  )
}
```

### Combining refs

An element has a single `ref`. To give it a ripple and another ref, such as a trigger or a ref of your own, call them from one callback ref and return their cleanups:

```jsx
function SearchButton() {
  const buttonRef = useRef(null)
  const ripple = useRipple()

  const ref = useCallback(
    (el) => {
      buttonRef.current = el
      const cleanupRipple = ripple(el)

      return () => {
        buttonRef.current = null
        cleanupRipple?.()
      }
    },
    [ripple],
  )

  return <button ref={ref}>Search</button>
}
```

### Server rendering and React Server Components

On the server, elements render without the ripple, which attaches in the browser. The package is marked with `'use client'`, so use the hooks in Client Components, e.g. in Next.js.

### TypeScript

The package exports the `RippleOptions` and `RippleTrigger` types, and `DEFAULT_RIPPLE_OPTIONS`.

Migrating from `use-wave`? See the [migration guide](https://github.com/justintaddei/material-ripple#migrating-from-v-wave-and-use-wave).

## License

Published under the [MIT License](https://github.com/justintaddei/material-ripple/blob/master/LICENSE).

<!-- Badges -->

[npm-version-src]: https://img.shields.io/npm/v/@material-ripple/react/latest.svg?style=flat&colorA=020420&colorB=00DC82
[npm-version-href]: https://npmjs.com/package/@material-ripple/react
[npm-downloads-src]: https://img.shields.io/npm/dm/@material-ripple/react.svg?style=flat&colorA=020420&colorB=00DC82
[npm-downloads-href]: https://npm.chart.dev/@material-ripple/react
[license-src]: https://img.shields.io/npm/l/@material-ripple/react.svg?style=flat&colorA=020420&colorB=00DC82
[license-href]: https://npmjs.com/package/@material-ripple/react
[react-src]: https://img.shields.io/badge/React-020420?logo=react
[react-href]: https://react.dev
