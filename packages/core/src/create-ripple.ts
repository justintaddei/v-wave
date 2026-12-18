import { DEFAULT_RIPPLE_OPTIONS, type RippleOptions, type RippleTrigger } from './options'
import type { Vector } from './types'
import { markRippleBoundary } from './utils/mark-ripple-boundary'
import { triggerIsController } from './utils/trigger-is-controller'
import { triggerIsID } from './utils/trigger-is-id'
import { ripple } from './ripple'

/** The options of each element with a ripple attached, as passed to `attach()` or `update()`. */
const optionMap = new WeakMap<HTMLElement, Partial<RippleOptions> | null>()

/** Controls the ripple attached to an element, as returned by `attach()`. */
interface RippleBinding {
  /** Replaces the element's options. */
  update: (options?: Partial<RippleOptions> | null) => void
  /** Removes the ripple from the element, including its event listeners and its programmatic trigger. */
  destroy: () => void
}

/** Controls an element that triggers ripples, as returned by `attachTrigger()`. */
interface TriggerBinding {
  /** Changes the trigger's ID, or makes it a trigger without an ID with `undefined`. */
  update: (id?: string) => void
  /** Stops the element from triggering ripples. */
  destroy: () => void
}

/** Attaches ripples and triggers that share the global options given to `createRipple()`. */
interface Ripple {
  /** Makes `el` show a ripple, with `options` taking precedence over the global options. */
  attach: (el: HTMLElement, options?: Partial<RippleOptions> | null) => RippleBinding
  /**
   * Makes `el` a trigger. Without an ID, it triggers the ripple of the element that contains it.
   * With an ID, it triggers the ripple of every element whose `trigger` option is that ID.
   */
  attachTrigger: (el: HTMLElement, id?: string) => TriggerBinding
}

const getCenter = (el: Element): Vector => {
  const rect = el.getBoundingClientRect()

  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  }
}

const createActivationHandler =
  (globalOptions: RippleOptions, el: HTMLElement) =>
  (event: PointerEvent | MouseEvent | Vector, position?: Vector) => {
    if (!optionMap.has(el)) return

    const options = { ...globalOptions, ...optionMap.get(el) }

    const activate = () =>
      ripple(position ?? event, el, {
        ...options,
        waitForRelease: position ? false : options.waitForRelease,
      })

    if (options.stopPropagation && 'stopPropagation' in event) event.stopPropagation()

    if (options.trigger === false) return activate()

    if (triggerIsID(options.trigger)) return
    const trigger = el.querySelector('[data-material-ripple-trigger="true"]')
    if (!trigger && options.trigger === true) return
    if (trigger && 'composedPath' in event && !event.composedPath().includes(trigger)) return

    activate()
  }

/**
 * Returns a `RippleTrigger` object that can be passed as the `trigger` option.
 * When a programmatic trigger is used, the ripple stops listening for pointer events entirely.
 * Use this if you need a ripple to start as the result of some other action,
 * or an event other than `pointerdown`.
 *
 * Because `MouseEvent`s and `PointerEvent`s have `x` and `y` properties, you can
 * pass the event directly to `trigger.press()`.
 *
 * @example
 * ```js
 * import { createRipple, createTrigger } from '@material-ripple/core'
 *
 * const trigger = createTrigger()
 * createRipple().attach(button, { trigger })
 *
 * trigger.press(event) // start the ripple from the event's position
 * trigger.press()      // start the ripple from the center of the element
 * trigger.release()    // fade the ripple out (when waitForRelease: true)
 * trigger.cancel()     // cancel the ripple immediately
 * ```
 *
 * @remarks
 * You must call `createTrigger()` once per element. A single trigger cannot be
 * shared across multiple elements.
 *
 * @see [createTrigger documentation](https://github.com/justintaddei/material-ripple#programmatic-control)
 */
const createTrigger = (): RippleTrigger => {
  let pressCb: RippleTrigger['press'] = () => {}
  let cancelCb: RippleTrigger['cancel'] = () => {}
  let releaseCb: RippleTrigger['release'] = () => {}

  return {
    _set_press: (cb: (position?: Vector) => void) => (pressCb = cb),
    _set_cancel: (cb: () => void) => (cancelCb = cb),
    _set_release: (cb: () => void) => (releaseCb = cb),
    press: (position: Vector) => pressCb(position),
    cancel: () => cancelCb(),
    release: () => releaseCb(),
  } as RippleTrigger
}

/**
 * Creates ripples that share `globalUserOptions`, on top of the default options.
 *
 * @example
 * ```js
 * import { createRipple } from '@material-ripple/core'
 *
 * const { attach } = createRipple({ color: 'red' })
 * const ripple = attach(document.querySelector('button'))
 *
 * ripple.update({ color: 'blue' }) // replace the element's options
 * ripple.destroy() // remove the ripple
 * ```
 *
 * @see [createRipple documentation](https://github.com/justintaddei/material-ripple/tree/master/packages/core#readme)
 */
const createRipple = (globalUserOptions: Partial<RippleOptions> = {}): Ripple => {
  const globalOptions = { ...DEFAULT_RIPPLE_OPTIONS, ...globalUserOptions }

  const handleTrigger = (event: PointerEvent | MouseEvent) => {
    if (event.detail !== 0) return

    const triggerEl = event.currentTarget as HTMLElement
    const trigger = triggerEl.dataset.materialRippleTrigger

    const associatedElements = document.querySelectorAll(
      `[data-material-ripple-boundary="${trigger}"]`,
    ) as NodeListOf<HTMLElement>

    associatedElements.forEach((el) => {
      const isSyntheticClick = event.type === 'click'

      const origin = isSyntheticClick ? getCenter(triggerEl) : event

      const options = { ...globalOptions, ...optionMap.get(el) }
      ripple(origin, el, {
        ...options,
        waitForRelease: isSyntheticClick ? false : options.waitForRelease,
      })
    })
  }

  const attach = (el: HTMLElement, options: Partial<RippleOptions> | null = {}): RippleBinding => {
    optionMap.set(el, options)

    const trigger = options?.trigger ?? globalOptions.trigger

    const activationHandler = createActivationHandler(globalOptions, el)

    let removeListeners: () => void

    if (triggerIsController(trigger)) {
      trigger._set_press((position) => activationHandler(position ?? getCenter(el)))

      removeListeners = () => trigger._set_press(() => {})
    } else {
      markRippleBoundary(el, trigger)

      // Keyboard-activated clicks (`detail === 0`) ripple from the center of the element
      const handleClick = (event: MouseEvent) => {
        if (event.detail !== 0) return

        activationHandler(event, getCenter(el))
      }

      el.addEventListener('pointerdown', activationHandler)
      el.addEventListener('click', handleClick)

      removeListeners = () => {
        el.removeEventListener('pointerdown', activationHandler)
        el.removeEventListener('click', handleClick)
      }
    }

    return {
      update(newOptions = {}) {
        optionMap.set(el, newOptions)
        markRippleBoundary(el, newOptions?.trigger ?? globalOptions.trigger)
      },
      destroy() {
        removeListeners()
        optionMap.delete(el)
        delete el.dataset.materialRippleBoundary
      },
    }
  }

  const attachTrigger = (el: HTMLElement, id = 'true'): TriggerBinding => {
    const setID = (newID = 'true') => {
      el.dataset.materialRippleTrigger = newID

      if (newID === 'true') {
        el.removeEventListener('pointerdown', handleTrigger)
        el.removeEventListener('click', handleTrigger)
      } else {
        el.addEventListener('pointerdown', handleTrigger)
        el.addEventListener('click', handleTrigger)
      }
    }

    setID(id)

    return {
      update: setID,
      destroy() {
        el.removeEventListener('pointerdown', handleTrigger)
        el.removeEventListener('click', handleTrigger)
        delete el.dataset.materialRippleTrigger
      },
    }
  }

  return { attach, attachTrigger }
}

export { createTrigger, createRipple, type TriggerBinding, type Ripple, type RippleBinding }
