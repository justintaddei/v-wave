import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import type { RippleOptions } from '../src/options'
import { ripple } from '../src/ripple'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Returns a fully-populated options object, with easy overrides. */
function opts(overrides: Partial<RippleOptions> = {}): RippleOptions {
  return {
    color: 'currentColor',
    initialOpacity: 0.2,
    finalOpacity: 0.1,
    duration: 0.4,
    dissolveDuration: 0.15,
    waitForRelease: false,
    easing: 'ease-out',
    cancellationPeriod: 0,
    trigger: 'auto',
    tagName: 'div',
    disabled: false,
    respectDisabledAttribute: true,
    respectPrefersReducedMotion: true,
    stopPropagation: false,
    ...overrides,
  }
}

/** Creates a button element attached to document.body with a stubbed rect. */
function createElement(): HTMLButtonElement {
  const el = document.createElement('button')
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
    top: 0,
    left: 0,
    right: 100,
    bottom: 100,
    width: 100,
    height: 100,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  } as DOMRect)
  document.body.appendChild(el)
  return el
}

/** Finds the ripple container inside an element (or null). */
function getRippleContainer(el: HTMLElement): HTMLElement | null {
  return el.querySelector('[data-material-ripple-container-internal]')
}

/** A center-of-element pointer position (relative to viewport). */
const CENTER = { x: 50, y: 50 }

// Timing helpers — uses the cancellationPeriod stored in the options arg.
function advancePastCancellationPeriod(o: RippleOptions) {
  vi.advanceTimersByTime(o.cancellationPeriod + 1)
}

function advancePastDuration(o: RippleOptions) {
  vi.advanceTimersByTime(o.cancellationPeriod + 1 + o.duration * 1000 + 1)
}

function advancePastDissolve(o: RippleOptions) {
  vi.advanceTimersByTime(
    o.cancellationPeriod + 1 + o.duration * 1000 + 1 + o.dissolveDuration * 1000 + 1,
  )
}

// ---------------------------------------------------------------------------
// Lifecycle
// ---------------------------------------------------------------------------

beforeEach(() => {
  vi.useFakeTimers()

  // Make requestAnimationFrame synchronous so animation callbacks fire
  // immediately without needing to advance a separate frame queue.
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    cb(0)
    return 0
  })

  // jsdom does not implement matchMedia; provide a default stub (no reduced motion).
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  )
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('ripple()', () => {
  // -------------------------------------------------------------------------
  // Disabled / guard conditions
  // -------------------------------------------------------------------------

  describe('does nothing when disabled', () => {
    test('`disabled: true` → no ripple container is added', () => {
      const el = createElement()
      ripple(CENTER, el, opts({ disabled: true }))
      expect(getRippleContainer(el)).toBeNull()
    })

    test('`disabled` HTML attribute + `respectDisabledAttribute: true` → no ripple container', () => {
      const el = createElement()
      el.setAttribute('disabled', '')
      ripple(CENTER, el, opts({ respectDisabledAttribute: true }))
      expect(getRippleContainer(el)).toBeNull()
    })

    test('`disabled` HTML attribute + `respectDisabledAttribute: false` → ripple container IS added', () => {
      const el = createElement()
      el.setAttribute('disabled', '')
      ripple(CENTER, el, opts({ respectDisabledAttribute: false }))
      expect(getRippleContainer(el)).not.toBeNull()
    })

    test('`prefers-reduced-motion: reduce` + `respectPrefersReducedMotion: true` → no ripple container', () => {
      vi.stubGlobal(
        'matchMedia',
        vi.fn(() => ({
          matches: true,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        })),
      )
      const el = createElement()
      ripple(CENTER, el, opts({ respectPrefersReducedMotion: true }))
      expect(getRippleContainer(el)).toBeNull()
    })

    test('`prefers-reduced-motion: reduce` + `respectPrefersReducedMotion: false` → ripple container IS added', () => {
      vi.stubGlobal(
        'matchMedia',
        vi.fn(() => ({
          matches: true,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        })),
      )
      const el = createElement()
      ripple(CENTER, el, opts({ respectPrefersReducedMotion: false }))
      expect(getRippleContainer(el)).not.toBeNull()
    })
  })

  // -------------------------------------------------------------------------
  // DOM structure (synchronous checks — no timer advancement needed)
  // -------------------------------------------------------------------------

  describe('DOM structure', () => {
    test('appends a ripple container to the element immediately', () => {
      const el = createElement()
      ripple(CENTER, el, opts())
      expect(getRippleContainer(el)).not.toBeNull()
    })

    test('ripple container is identified by `data-material-ripple-container-internal`', () => {
      const el = createElement()
      ripple(CENTER, el, opts())
      const container = getRippleContainer(el) as HTMLElement
      expect(container.dataset.materialRippleContainerInternal).toBe('true')
    })

    test('`tagName` option controls the tag of the ripple container', () => {
      const el = createElement()
      ripple(CENTER, el, opts({ tagName: 'span' }))
      const container = getRippleContainer(el) as HTMLElement
      expect(container.tagName).toBe('SPAN')
    })

    test('ripple element is placed inside the ripple container', () => {
      const el = createElement()
      ripple(CENTER, el, opts())
      const container = getRippleContainer(el) as HTMLElement
      expect(container.children.length).toBeGreaterThan(0)
    })

    test('reuses an existing container for a second ripple instead of creating a new one', () => {
      const el = createElement()
      ripple(CENTER, el, opts())
      ripple(CENTER, el, opts())
      expect(el.querySelectorAll('[data-material-ripple-container-internal]').length).toBe(1)
    })

    test("sets the parent element's position to `relative` when it is statically positioned", () => {
      const el = createElement()
      el.style.position = 'static'
      ripple(CENTER, el, opts())
      expect(el.style.position).toBe('relative')
    })
  })

  // -------------------------------------------------------------------------
  // Initial ripple element state (synchronous)
  // -------------------------------------------------------------------------

  describe('initial ripple element state', () => {
    test('ripple element starts with a scale(0) transform (invisible until animation runs)', () => {
      const el = createElement()
      ripple(CENTER, el, opts())
      const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement
      expect(rippleEl.style.transform).toContain('scale(0)')
    })

    test('ripple element starts with `initialOpacity`', () => {
      const el = createElement()
      ripple(CENTER, el, opts({ initialOpacity: 0.42 }))
      const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement
      expect(rippleEl.style.opacity).toBe('0.42')
    })

    test('ripple element background is set to `color` option', () => {
      const el = createElement()
      ripple(CENTER, el, opts({ color: 'red' }))
      const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement
      expect(rippleEl.style.background).toBe('red')
    })
  })

  // -------------------------------------------------------------------------
  // cancellationPeriod behavior
  // -------------------------------------------------------------------------

  describe('cancellationPeriod', () => {
    test('`pointercancel` during the cancellation period removes the ripple element', () => {
      const el = createElement()
      const o = opts({ cancellationPeriod: 75 })
      ripple(CENTER, el, o)

      // Dispatch before the cancellation period elapses
      document.dispatchEvent(new PointerEvent('pointercancel'))

      expect(getRippleContainer(el)).toBeNull()
    })

    test('`pointercancel` during the cancellation period clears the pending timeout (no late animation)', () => {
      const el = createElement()
      const o = opts({ cancellationPeriod: 75 })
      ripple(CENTER, el, o)

      document.dispatchEvent(new PointerEvent('pointercancel'))

      // Even after the cancellation period would have elapsed, no container appears
      vi.advanceTimersByTime(200)
      expect(getRippleContainer(el)).toBeNull()
    })

    test('ripple proceeds and animates after the cancellation period elapses without interruption', () => {
      const el = createElement()
      const o = opts({ cancellationPeriod: 75, finalOpacity: 0.1 })
      ripple(CENTER, el, o)

      advancePastCancellationPeriod(o)

      const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement
      expect(rippleEl.style.transform).toContain('scale(1)')
    })
  })

  // -------------------------------------------------------------------------
  // Animation state after cancellation period
  // -------------------------------------------------------------------------

  describe('ripple animation after cancellation period', () => {
    test('ripple element transitions to scale(1) after cancellation period', () => {
      const el = createElement()
      const o = opts()
      ripple(CENTER, el, o)
      advancePastCancellationPeriod(o)

      const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement
      expect(rippleEl.style.transform).toBe('translate(-50%, -50%) scale(1)')
    })

    test('ripple element opacity becomes `finalOpacity` after cancellation period', () => {
      const el = createElement()
      const o = opts({ finalOpacity: 0.07 })
      ripple(CENTER, el, o)
      advancePastCancellationPeriod(o)

      const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement
      expect(rippleEl.style.opacity).toBe('0.07')
    })

    test('ripple element transition uses `easing` and `duration` options', () => {
      const el = createElement()
      const o = opts({ duration: 0.4, easing: 'ease-in' })
      ripple(CENTER, el, o)

      const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement
      expect(rippleEl.style.transition).toContain('0.4s')
      expect(rippleEl.style.transition).toContain('ease-in')
    })
  })

  // -------------------------------------------------------------------------
  // waitForRelease behavior
  // -------------------------------------------------------------------------

  describe('waitForRelease: false', () => {
    test('ripple dissolves (opacity → 0) after `duration` without needing a pointer release', () => {
      const el = createElement()
      const o = opts({ waitForRelease: false })
      ripple(CENTER, el, o)
      advancePastDuration(o)

      const container = getRippleContainer(el) as HTMLElement
      // The ripple element should now have opacity 0 (dissolving)
      const rippleEl = container.firstElementChild as HTMLElement
      expect(rippleEl.style.opacity).toBe('0')
    })

    test('ripple element is removed from the DOM after `duration + dissolveDuration`', () => {
      const el = createElement()
      const o = opts({ waitForRelease: false })
      ripple(CENTER, el, o)
      advancePastDissolve(o)

      expect(getRippleContainer(el)).toBeNull()
    })
  })

  describe('waitForRelease: true', () => {
    test('ripple does NOT dissolve after `duration` without a pointer release', () => {
      const el = createElement()
      const o = opts({ waitForRelease: true })
      ripple(CENTER, el, o)
      advancePastDuration(o)

      // Container still present; ripple element still has non-zero opacity
      const container = getRippleContainer(el)
      expect(container).not.toBeNull()
      const rippleEl = container?.firstElementChild as HTMLElement
      expect(rippleEl.style.opacity).not.toBe('0')
    })

    test('ripple dissolves after `duration` IF pointer is released before duration ends', () => {
      const el = createElement()
      const o = opts({ waitForRelease: true })
      ripple(CENTER, el, o)

      const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement

      // Release the pointer before the duration elapses
      advancePastCancellationPeriod(o)
      document.dispatchEvent(new PointerEvent('pointerup'))
      advancePastDuration(o)

      expect(rippleEl.style.opacity).toBe('0')
    })

    test('`pointerup` after duration triggers dissolve', () => {
      const el = createElement()
      const o = opts({ waitForRelease: true })
      ripple(CENTER, el, o)

      const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement

      // Let the animation run through duration first
      advancePastDuration(o)

      // Now release
      document.dispatchEvent(new PointerEvent('pointerup'))

      expect(rippleEl.style.opacity).toBe('0')
    })

    test('`pointercancel` (post-animation) also triggers dissolve', () => {
      const el = createElement()
      const o = opts({ waitForRelease: true })
      ripple(CENTER, el, o)

      const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement

      advancePastDuration(o)
      document.dispatchEvent(new PointerEvent('pointercancel'))

      expect(rippleEl.style.opacity).toBe('0')
    })
  })

  // -------------------------------------------------------------------------
  // RippleTrigger controller (programmatic control)
  // -------------------------------------------------------------------------

  /**
   * Creates a minimal controller object that satisfies triggerIsController()
   * and exposes the internal callbacks so tests can invoke them directly.
   */
  function makeController() {
    let cancelCb: (() => void) | undefined
    let releaseCb: (() => void) | undefined

    return {
      press: () => {},
      cancel: () => cancelCb?.(),
      release: () => releaseCb?.(),
      _set_press: () => {},
      _set_cancel: (cb: () => void) => {
        cancelCb = cb
      },
      _set_release: (cb: () => void) => {
        releaseCb = cb
      },
    }
  }

  describe('RippleTrigger controller', () => {
    test('pointercancel does NOT cancel the ripple when trigger is a controller', () => {
      const el = createElement()
      const trigger = makeController()
      const o = opts({ cancellationPeriod: 75, trigger })
      ripple(CENTER, el, o)

      document.dispatchEvent(new PointerEvent('pointercancel'))

      // Container should still exist — controller owns cancellation, not pointer events
      expect(getRippleContainer(el)).not.toBeNull()
    })

    test('trigger.cancel() cancels the ripple during the cancellation period', () => {
      const el = createElement()
      const trigger = makeController()
      const o = opts({ cancellationPeriod: 75, trigger })
      ripple(CENTER, el, o)

      trigger.cancel()

      expect(getRippleContainer(el)).toBeNull()
    })

    describe('waitForRelease: true', () => {
      test('pointerup does NOT dissolve the ripple when trigger is a controller', () => {
        const el = createElement()
        const trigger = makeController()
        const o = opts({ waitForRelease: true, trigger })
        ripple(CENTER, el, o)

        advancePastDuration(o)
        document.dispatchEvent(new PointerEvent('pointerup'))

        const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement
        expect(rippleEl.style.opacity).not.toBe('0')
      })

      test('trigger.release() dissolves the ripple after duration', () => {
        const el = createElement()
        const trigger = makeController()
        const o = opts({ waitForRelease: true, trigger })
        ripple(CENTER, el, o)

        advancePastDuration(o)
        trigger.release()

        const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement
        expect(rippleEl.style.opacity).toBe('0')
      })

      test('trigger.release() dissolves the ripple when released before duration ends', () => {
        const el = createElement()
        const trigger = makeController()
        const o = opts({ waitForRelease: true, trigger })
        ripple(CENTER, el, o)

        advancePastCancellationPeriod(o)
        trigger.release()
        advancePastDuration(o)

        const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement
        expect(rippleEl.style.opacity).toBe('0')
      })
    })
  })

  // -------------------------------------------------------------------------
  // Dissolve animation
  // -------------------------------------------------------------------------

  describe('dissolve animation', () => {
    test('dissolve transition duration is governed by `dissolveDuration`', () => {
      const el = createElement()
      const o = opts({ waitForRelease: false, dissolveDuration: 0.3 })
      ripple(CENTER, el, o)
      advancePastDuration(o)

      const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement
      expect(rippleEl.style.transition).toContain('0.3s')
      expect(rippleEl.style.transition).toContain('linear')
    })

    test('ripple element opacity transitions to 0 during dissolve', () => {
      const el = createElement()
      const o = opts({ waitForRelease: false })
      ripple(CENTER, el, o)
      advancePastDuration(o)

      const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement
      expect(rippleEl.style.opacity).toBe('0')
    })
  })

  // -------------------------------------------------------------------------
  // Cleanup / teardown
  // -------------------------------------------------------------------------

  describe('cleanup after ripple completes', () => {
    test('ripple element is removed from the DOM once dissolve finishes', () => {
      const el = createElement()
      const o = opts({ waitForRelease: false })
      ripple(CENTER, el, o)

      const container = getRippleContainer(el) as HTMLElement
      advancePastDissolve(o)

      expect(container.children.length).toBe(0)
    })

    test('ripple container is removed from element once all ripples have finished', () => {
      const el = createElement()
      const o = opts({ waitForRelease: false })
      ripple(CENTER, el, o)
      advancePastDissolve(o)

      expect(getRippleContainer(el)).toBeNull()
    })

    test("parent element's position is restored after the ripple finishes", () => {
      const el = createElement()
      el.style.position = 'static'
      const o = opts({ waitForRelease: false })
      ripple(CENTER, el, o)

      expect(el.style.position).toBe('relative') // changed during ripple

      advancePastDissolve(o)

      expect(el.style.position).toBe('static') // restored
    })
  })

  // -------------------------------------------------------------------------
  // Multiple simultaneous ripples
  // -------------------------------------------------------------------------

  describe('multiple simultaneous ripples', () => {
    test('two ripples on the same element share a single container', () => {
      const el = createElement()
      ripple(CENTER, el, opts())
      ripple(CENTER, el, opts())

      expect(el.querySelectorAll('[data-material-ripple-container-internal]').length).toBe(1)
    })

    test('container stays in the DOM until ALL ripples have finished dissolving', () => {
      const el = createElement()
      const short = opts({ waitForRelease: false, duration: 0.1 })
      const long = opts({ waitForRelease: false, duration: 0.5 })

      ripple(CENTER, el, short)
      ripple(CENTER, el, long)

      const container = getRippleContainer(el) as HTMLElement

      expect(container.children.length).toBe(2)

      // Advance past the short ripple's full lifecycle (duration + dissolveDuration)
      advancePastDissolve(short)

      // Short ripple has finished, but the long ripple is still active — container must remain
      expect(getRippleContainer(el)).not.toBeNull()
      expect(container.children.length).toBe(1)

      // Advance the remaining time for the long ripple to also complete
      vi.advanceTimersByTime((long.duration - short.duration) * 1000)
      expect(getRippleContainer(el)).toBeNull()
    })
  })
})
