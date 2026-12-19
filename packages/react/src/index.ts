import { useCallback, useLayoutEffect, useRef, useState, type RefCallback } from 'react'
import {
  createTrigger,
  createRipple,
  DEFAULT_RIPPLE_OPTIONS,
  type RippleOptions,
  type RippleTrigger,
  type TriggerBinding,
  type RippleBinding,
} from '@material-ripple/core'

const { attach, attachTrigger } = createRipple()

const shallowEqual = (a: Partial<RippleOptions>, b: Partial<RippleOptions>) => {
  const keys = Object.keys(a) as (keyof RippleOptions)[]

  return keys.length === Object.keys(b).length && keys.every((key) => Object.is(a[key], b[key]))
}

/**
 * Returns a ref that shows a ripple on the element it is attached to.
 * The same ref can be attached to any number of elements.
 *
 * @example
 * ```jsx
 * const ripple = useRipple({ color: 'red' })
 *
 * return <button ref={ripple}>Click me!</button>
 * ```
 *
 * @see [useRipple documentation](https://github.com/justintaddei/material-ripple/tree/master/packages/react#readme)
 */
function useRipple(options: Partial<RippleOptions> = {}): RefCallback<HTMLElement> {
  const optionsRef = useRef(options)
  const [bindings] = useState(() => new Set<RippleBinding>())

  // Options are usually a new object on every render, so the ref stays the same
  // (React would otherwise reattach the ripple) and changed options are passed on instead
  useLayoutEffect(() => {
    if (shallowEqual(optionsRef.current, options)) return

    optionsRef.current = options
    for (const binding of bindings) binding.update(options)
  })

  return useCallback(
    (el: HTMLElement | null) => {
      if (!el) return

      const binding = attach(el, optionsRef.current)
      bindings.add(binding)

      return () => {
        binding.destroy()
        bindings.delete(binding)
      }
    },
    [bindings],
  )
}

/**
 * Returns a ref that makes the element it is attached to a trigger.
 *
 * - Without an `id`, the element triggers the ripple of the `useRipple` element that contains it.
 * - With an `id`, the element triggers every ripple whose `trigger` option is that ID.
 *
 * @example
 * ```jsx
 * const ripple = useRipple()
 * const trigger = useRippleTrigger()
 *
 * return (
 *   <label ref={ripple}>
 *     <input />
 *     <img ref={trigger} src="search.svg" />
 *   </label>
 * )
 * ```
 *
 * @see [useRippleTrigger documentation](https://github.com/justintaddei/material-ripple/tree/master/packages/react#triggers)
 */
function useRippleTrigger(id?: string): RefCallback<HTMLElement> {
  const idRef = useRef(id)
  const [bindings] = useState(() => new Set<TriggerBinding>())

  useLayoutEffect(() => {
    if (idRef.current === id) return

    idRef.current = id
    for (const binding of bindings) binding.update(id)
  })

  return useCallback(
    (el: HTMLElement | null) => {
      if (!el) return

      const binding = attachTrigger(el, idRef.current)
      bindings.add(binding)

      return () => {
        binding.destroy()
        bindings.delete(binding)
      }
    },
    [bindings],
  )
}

export { createTrigger, DEFAULT_RIPPLE_OPTIONS, useRipple, useRippleTrigger }
export type { RippleOptions, RippleTrigger }
