import type { Vector } from './types'

/**
 * A controller object returned by `createTrigger()` that can be passed
 * as the `trigger` option. When a programmatic trigger is used, the ripple stops
 * listening for pointer events entirely. Use this if you need a ripple to trigger
 * as the result of some other action, or an event other than `pointerdown`.
 *
 * Because `MouseEvent`s and `PointerEvent`s have `x` and `y` properties, you
 * can pass the event directly to `trigger.press()`.
 *
 * @remarks
 * You must call `createTrigger()` once per element. A single trigger cannot be
 * shared across multiple elements.
 *
 * @see [RippleTrigger documentation](https://github.com/justintaddei/material-ripple#programmatic-control)
 */
interface RippleTrigger {
  /**
   * Starts the ripple on the bound element.
   *
   * Optionally accepts an `{ x, y }` position. Because `MouseEvent` and
   * `PointerEvent` both expose `x` and `y` properties, you can pass the event
   * object directly. When omitted, the ripple originates from the center of the
   * element.
   *
   * @see [press documentation](https://github.com/justintaddei/material-ripple#programmatic-control)
   */
  press: (position?: Vector) => void
  /**
   * Cancels the ripple immediately. This mirrors the internal behavior when the
   * user scrolls away (or otherwise triggers a `pointercancel` event) during
   * the cancellation period.
   *
   * @see [cancel documentation](https://github.com/justintaddei/material-ripple#programmatic-control)
   */
  cancel: () => void
  /**
   * When `waitForRelease` is `true` this triggers
   * the dissolve animation.
   *
   * @see [release documentation](https://github.com/justintaddei/material-ripple#programmatic-control)
   */
  release: () => void
}

interface RippleOptions {
  /**
   * The `background-color` of the ripple.
   *
   * @remarks
   * You can set this to `currentColor` to automatically use the text-color of the element.
   *
   * @default
   * 'currentColor'
   *
   * @see [color documentation](https://github.com/justintaddei/material-ripple#color)
   */
  color: string
  /**
   * The opacity of the ripple when it first appears.
   *
   * @default
   * 0.2
   *
   * @see [initialOpacity documentation](https://github.com/justintaddei/material-ripple#initialopacity)
   */
  initialOpacity: number
  /**
   * The opacity the ripple should be when it has stopped moving.
   *
   * @default
   * 0.1
   *
   * @see [finalOpacity documentation](https://github.com/justintaddei/material-ripple#finalopacity)
   */
  finalOpacity: number
  /**
   * The duration of the ripple animation in seconds.
   *
   * @default
   * 0.4
   *
   * @see [duration documentation](https://github.com/justintaddei/material-ripple#duration)
   */
  duration: number
  /**
   * The duration of the "dissolve animation" in seconds.
   * This is the fade-out animation that plays once the ripple has reached its maximum size.
   *
   * @default
   * 0.15
   *
   * @see [dissolveDuration documentation](https://github.com/justintaddei/material-ripple#dissolveduration)
   */
  dissolveDuration: number
  /** When `true`, the ripple will not dissolve until the user releases the pointer.
   *
   * @default
   * true
   *
   * @see [waitForRelease documentation](https://github.com/justintaddei/material-ripple#waitforrelease)
   */
  waitForRelease: boolean
  /**
   * Any valid CSS `<timing-function>`
   *
   * @default
   * 'ease-out'
   *
   * @see [easing documentation](https://github.com/justintaddei/material-ripple#easing)
   */
  easing: string
  /**
   * The delay, in milliseconds, during which the animation will be canceled if the user moves their figure/pointer (e.g. while scrolling).
   *
   * @note
   * The ripple will not appear until after the delay, meaning a delay greater than 100ms can make the site feel sluggish.
   *
   * @default
   * 75
   *
   * @see [cancellationPeriod documentation](https://github.com/justintaddei/material-ripple#cancellationperiod)
   */
  cancellationPeriod: number

  /**
   * Which trigger starts the ripple:
   *
   * - `"auto"`: a trigger without an ID inside the element, if there is one. Otherwise, the element itself.
   * - `true`: only a trigger without an ID inside the element.
   * - `false`: only the element itself. Triggers inside it are ignored.
   * - Any other string: only triggers with that ID, wherever they are on the page.
   * - `RippleTrigger`: only your code, through the controller returned by `createTrigger()`. Pointer events are ignored.
   *
   * @default
   * "auto"
   *
   * @see [trigger documentation](https://github.com/justintaddei/material-ripple#trigger)
   */
  trigger: string | boolean | RippleTrigger

  /**
   * Sets the tag name of the element used as the ripple container. This is useful in scenarios where the default `div` may interfere with `:last-of-type` selectors.
   *
   * @default
   * 'div'
   *
   * @see [tagName documentation](https://github.com/justintaddei/material-ripple#tagname)
   */
  tagName: string

  /**
   * Disables the ripple effect on the element.
   *
   * @default
   * false
   *
   * @see [disabled documentation](https://github.com/justintaddei/material-ripple#disabled)
   */
  disabled: boolean

  /**
   * If `true`, the ripple effect will be disabled if the html `disabled` attribute is present on the element.
   *
   * @example
   * ```html
   * <!-- The ripple will not appear on this button -->
   * <button disabled>Click me!</button>
   * ```
   *
   * @default
   * true
   *
   * @see [respectDisabledAttribute documentation](https://github.com/justintaddei/material-ripple#respectdisabledattribute)
   */
  respectDisabledAttribute: boolean

  /**
   * If `true`, the ripple effect will be disabled if the user's `prefers-reduced-motion` preference is set to `reduce`.
   *
   * @default
   * true
   *
   * @see [respectPrefersReducedMotion documentation](https://github.com/justintaddei/material-ripple#respectprefersreducedmotion)
   */
  respectPrefersReducedMotion: boolean

  /**
   * Prevents the pointerdown event from propagating to parent elements
   *
   * @default
   * false
   *
   * @see [stopPropagation documentation](https://github.com/justintaddei/material-ripple#stoppropagation)
   */
  stopPropagation: boolean
}

const DEFAULT_RIPPLE_OPTIONS: RippleOptions = {
  color: 'currentColor',
  initialOpacity: 0.2,
  finalOpacity: 0.1,
  duration: 0.4,
  dissolveDuration: 0.15,
  waitForRelease: true,
  easing: 'ease-out',
  cancellationPeriod: 75,
  trigger: 'auto',
  tagName: 'div',
  disabled: false,
  respectDisabledAttribute: true,
  respectPrefersReducedMotion: true,
  stopPropagation: false,
}

export { DEFAULT_RIPPLE_OPTIONS, type RippleOptions, type RippleTrigger }
