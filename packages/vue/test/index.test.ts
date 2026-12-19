import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import type { App } from 'vue'
import MaterialRipple, { createDirectives, createTrigger } from '../src/index'
import type { RippleOptions } from '../src/options'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Minimal Vue app mock sufficient for install(). */
function createMockApp() {
  const directives: Record<string, unknown> = {}
  const app = {
    directive: vi.fn((name: string, def: unknown) => {
      directives[name] = def
    }),
    directives,
  }
  return app as unknown as App & typeof app
}

/**
 * Invoke the `mounted` hook on a directive definition as Vue would,
 * returning the element so callers can query it.
 */
function mount(
  directive: Record<string, (...args: unknown[]) => unknown>,
  el: HTMLElement,
  value: Partial<RippleOptions> = {},
  arg?: string,
) {
  directive.mounted?.(el, { value, arg })
  return el
}

function update(
  directive: Record<string, (...args: unknown[]) => unknown>,
  el: HTMLElement,
  value: Partial<RippleOptions> = {},
  arg?: string,
) {
  directive.updated?.(el, { value, arg })
  return el
}

/** Creates a button attached to document.body with a stubbed bounding rect. */
function createElement(rect: Partial<DOMRect> = {}): HTMLButtonElement {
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
    ...rect,
  } as DOMRect)
  document.body.appendChild(el)
  return el
}

function getRippleContainer(el: HTMLElement) {
  return el.querySelector('[data-material-ripple-container-internal]')
}

function firePointerDown(el: HTMLElement, x = 50, y = 50) {
  el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y }))
}

// ---------------------------------------------------------------------------
// Lifecycle
// ---------------------------------------------------------------------------

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    cb(0)
    return 0
  })
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  )

  // Reset the installed flag so each test gets a clean install
  MaterialRipple.installed = false
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
  MaterialRipple.installed = false
})

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('MaterialRipple plugin', () => {
  // -------------------------------------------------------------------------
  // install()
  // -------------------------------------------------------------------------

  describe('install()', () => {
    test('registers the "ripple" and "ripple-trigger" directives on the app', () => {
      const app = createMockApp()
      MaterialRipple.install(app, {})

      expect(app.directive).toHaveBeenCalledWith('ripple', expect.anything())
      expect(app.directive).toHaveBeenCalledWith('ripple-trigger', expect.anything())
    })

    test('uses the `directive` option to customize the directive name', () => {
      const app = createMockApp()
      MaterialRipple.install(app, { directive: 'wave' })

      expect(app.directive).toHaveBeenCalledWith('wave', expect.anything())
      expect(app.directive).toHaveBeenCalledWith('wave-trigger', expect.anything())
    })

    test('does not register directives a second time when called twice', () => {
      const app = createMockApp()
      MaterialRipple.install(app, {})
      MaterialRipple.install(app, {})

      expect(app.directive).toHaveBeenCalledTimes(2)
    })
  })

  // -------------------------------------------------------------------------
  // createDirectives
  // -------------------------------------------------------------------------

  describe('createDirectives()', () => {
    test('returns ripple, vRipple, rippleTrigger, vRippleTrigger directives', () => {
      const result = MaterialRipple.createDirectives({})

      expect(result).toHaveProperty('ripple')
      expect(result).toHaveProperty('vRipple')
      expect(result).toHaveProperty('rippleTrigger')
      expect(result).toHaveProperty('vRippleTrigger')
    })

    test('ripple and vRipple are the same object', () => {
      const { ripple, vRipple } = MaterialRipple.createDirectives({})
      expect(ripple).toBe(vRipple)
    })

    test('rippleTrigger and vRippleTrigger are the same object', () => {
      const { rippleTrigger, vRippleTrigger } = MaterialRipple.createDirectives({})
      expect(rippleTrigger).toBe(vRippleTrigger)
    })
  })

  // -------------------------------------------------------------------------
  // Named exports
  // -------------------------------------------------------------------------

  describe('named exports', () => {
    test('are the functions on the MaterialRipple object', () => {
      expect(createDirectives).toBe(MaterialRipple.createDirectives)
      expect(createTrigger).toBe(MaterialRipple.createTrigger)
    })
  })

  // -------------------------------------------------------------------------
  // createTrigger
  // -------------------------------------------------------------------------

  describe('createTrigger()', () => {
    test('is exposed on the MaterialRipple object', () => {
      expect(typeof MaterialRipple.createTrigger).toBe('function')
    })

    test('returns an object with press, cancel, and release methods', () => {
      const trigger = MaterialRipple.createTrigger()
      expect(typeof trigger.press).toBe('function')
      expect(typeof trigger.cancel).toBe('function')
      expect(typeof trigger.release).toBe('function')
    })

    test('press, cancel, and release are no-ops before the directive mounts', () => {
      const trigger = MaterialRipple.createTrigger()
      // Should not throw when called before being bound to a directive
      expect(() => trigger.press()).not.toThrow()
      expect(() => trigger.cancel()).not.toThrow()
      expect(() => trigger.release()).not.toThrow()
    })

    test('multiple calls return independent triggers', () => {
      const a = MaterialRipple.createTrigger()
      const b = MaterialRipple.createTrigger()
      expect(a).not.toBe(b)
    })
  })
})

describe('ripple directive', () => {
  function makeDirective(globalOpts: Partial<RippleOptions> = {}) {
    return MaterialRipple.createDirectives(globalOpts).ripple as Record<
      string,
      (...args: unknown[]) => unknown
    >
  }

  // -------------------------------------------------------------------------
  // mounted hook
  // -------------------------------------------------------------------------

  describe('mounted', () => {
    test('marks the ripple boundary on the element', () => {
      const d = makeDirective()
      const el = createElement()
      mount(d, el)

      expect(el.dataset.materialRippleBoundary).toBe('true')
    })

    test('uses an ID trigger to mark the boundary when trigger option is a string ID', () => {
      const d = makeDirective()
      const el = createElement()
      mount(d, el, { trigger: 'my-id' })

      expect(el.dataset.materialRippleBoundary).toBe('my-id')
    })

    test('pointerdown on the element creates a ripple container', () => {
      const d = makeDirective({ cancellationPeriod: 0 })
      const el = createElement()
      mount(d, el)
      firePointerDown(el)

      expect(getRippleContainer(el)).not.toBeNull()
    })

    test('synthetic click (detail === 0) triggers a ripple from the center of the element', () => {
      // The click handler computes the element's center and passes it as the ripple origin.
      // el rect: top:0, left:0, width:100, height:100 → center: { x: 50, y: 50 }
      const d = makeDirective({ cancellationPeriod: 0 })
      const el = createElement()
      mount(d, el)

      el.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }))

      // Ripple element position is relative to el (top:0, left:0), so should be at (50, 50)
      const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement
      expect(rippleEl.style.left).toBe('50px')
      expect(rippleEl.style.top).toBe('50px')
    })

    test('real click (detail > 0) does NOT trigger a ripple', () => {
      const d = makeDirective({ cancellationPeriod: 0 })
      const el = createElement()
      mount(d, el)

      el.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))

      expect(getRippleContainer(el)).toBeNull()
    })
  })

  // -------------------------------------------------------------------------
  // updated hook
  // -------------------------------------------------------------------------

  describe('updated', () => {
    test('updating with a new trigger option re-marks the boundary', () => {
      const d = makeDirective()
      const el = createElement()
      mount(d, el, { trigger: 'auto' })
      expect(el.dataset.materialRippleBoundary).toBe('true')

      update(d, el, { trigger: 'new-id' })
      expect(el.dataset.materialRippleBoundary).toBe('new-id')
    })

    test('falls back to globalOptions.trigger when updated value has no trigger', () => {
      // value?.trigger is undefined → falls back to globalOptions.trigger ('my-global-id')
      const d = makeDirective({ trigger: 'my-global-id' })
      const el = createElement()
      mount(d, el, { trigger: 'old-id' })
      expect(el.dataset.materialRippleBoundary).toBe('old-id')

      update(d, el, {}) // no trigger in value
      expect(el.dataset.materialRippleBoundary).toBe('my-global-id')
    })
  })

  // -------------------------------------------------------------------------
  // unmounted hook
  // -------------------------------------------------------------------------

  describe('unmounted', () => {
    test('removes the event listeners and the boundary', () => {
      const d = makeDirective({ cancellationPeriod: 0 })
      const el = createElement()
      mount(d, el)
      d.unmounted?.(el)

      expect(el.dataset.materialRippleBoundary).toBeUndefined()
      firePointerDown(el)
      expect(getRippleContainer(el)).toBeNull()
    })

    test('detaches a programmatic trigger from the element', () => {
      const d = makeDirective({ cancellationPeriod: 0 })
      const el = createElement()
      const trigger = MaterialRipple.createTrigger()
      mount(d, el, { trigger })
      d.unmounted?.(el)

      trigger.press()
      expect(getRippleContainer(el)).toBeNull()
    })
  })

  // -------------------------------------------------------------------------
  // stopPropagation option
  // -------------------------------------------------------------------------

  describe('stopPropagation', () => {
    test('does not stop propagation by default', () => {
      const d = makeDirective({ cancellationPeriod: 0 })
      const el = createElement()
      mount(d, el)

      const parent = document.createElement('div')
      const parentHandler = vi.fn()
      parent.addEventListener('pointerdown', parentHandler)
      parent.appendChild(el)
      document.body.appendChild(parent)

      firePointerDown(el)
      expect(parentHandler).toHaveBeenCalledTimes(1)
    })

    test('stops propagation when `stopPropagation: true`', () => {
      const d = makeDirective({ cancellationPeriod: 0 })
      const el = createElement()
      mount(d, el, { stopPropagation: true })

      const parent = document.createElement('div')
      const parentHandler = vi.fn()
      parent.addEventListener('pointerdown', parentHandler)
      parent.appendChild(el)
      document.body.appendChild(parent)

      firePointerDown(el)
      expect(parentHandler).not.toHaveBeenCalled()
    })
  })

  // -------------------------------------------------------------------------
  // trigger option — non-ID modes
  // -------------------------------------------------------------------------

  describe('trigger option', () => {
    test('trigger: false — ripple fires even when a v-ripple-trigger descendant is present', () => {
      const d = makeDirective({ cancellationPeriod: 0 })
      const el = createElement()
      mount(d, el, { trigger: false })

      const trigger = document.createElement('span')
      trigger.dataset.materialRippleTrigger = 'true'
      el.appendChild(trigger)

      firePointerDown(el)
      expect(getRippleContainer(el)).not.toBeNull()
    })

    test('trigger: true — ripple does NOT fire when clicking outside the trigger', () => {
      const d = makeDirective({ cancellationPeriod: 0 })
      const el = createElement()

      const trigger = document.createElement('span')
      trigger.dataset.materialRippleTrigger = 'true'
      el.appendChild(trigger)

      mount(d, el, { trigger: true })

      // Dispatch on el, not on the trigger — composedPath won't include trigger
      firePointerDown(el)
      expect(getRippleContainer(el)).toBeNull()
    })

    test('trigger: true — ripple fires when clicking directly on the trigger', () => {
      const d = makeDirective({ cancellationPeriod: 0 })
      const el = createElement()

      const trigger = document.createElement('span')
      trigger.dataset.materialRippleTrigger = 'true'
      el.appendChild(trigger)
      vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
        top: 0,
        left: 0,
        right: 20,
        bottom: 20,
        width: 20,
        height: 20,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      } as DOMRect)

      mount(d, el, { trigger: true })

      trigger.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          clientX: 10,
          clientY: 10,
        }),
      )
      expect(getRippleContainer(el)).not.toBeNull()
    })

    test('trigger: string ID — direct pointerdown on the ripple element does NOT fire a ripple', () => {
      // When trigger is an ID, ripples are fired exclusively by the trigger directive.
      // A direct pointerdown on the ripple element itself must be ignored.
      const d = makeDirective({ cancellationPeriod: 0 })
      const el = createElement()
      mount(d, el, { trigger: 'my-id' })

      firePointerDown(el)
      expect(getRippleContainer(el)).toBeNull()
    })

    test('trigger: true — ripple does NOT fire when no trigger descendant exists', () => {
      // trigger: true requires a trigger element; if none is present no ripple should appear.
      const d = makeDirective({ cancellationPeriod: 0 })
      const el = createElement()
      mount(d, el, { trigger: true })

      firePointerDown(el)
      expect(getRippleContainer(el)).toBeNull()
    })

    test('trigger: "auto" — ripple fires normally when no trigger element is present', () => {
      const d = makeDirective({ cancellationPeriod: 0 })
      const el = createElement()
      mount(d, el, { trigger: 'auto' })

      firePointerDown(el)
      expect(getRippleContainer(el)).not.toBeNull()
    })

    test('trigger: "auto" — ripple requires trigger click when a trigger element is present', () => {
      const d = makeDirective({ cancellationPeriod: 0 })
      const el = createElement()

      const trigger = document.createElement('span')
      trigger.dataset.materialRippleTrigger = 'true'
      el.appendChild(trigger)

      mount(d, el, { trigger: 'auto' })

      // Click on el body (not the trigger)
      firePointerDown(el)
      expect(getRippleContainer(el)).toBeNull()
    })

    // -----------------------------------------------------------------------
    // trigger: RippleTrigger (controller)
    // -----------------------------------------------------------------------

    describe('trigger: RippleTrigger controller', () => {
      test('does NOT set data-material-ripple-boundary when trigger is a controller', () => {
        const d = makeDirective({ cancellationPeriod: 0 })
        const el = createElement()
        const trigger = MaterialRipple.createTrigger()
        mount(d, el, { trigger })

        expect(el.dataset.materialRippleBoundary).toBeUndefined()
      })

      test('pointerdown on the element does NOT create a ripple', () => {
        const d = makeDirective({ cancellationPeriod: 0 })
        const el = createElement()
        const trigger = MaterialRipple.createTrigger()
        mount(d, el, { trigger })

        firePointerDown(el)
        expect(getRippleContainer(el)).toBeNull()
      })

      test('press() without position fires a ripple from the center of the element', () => {
        // el rect: top:0, left:0, width:100, height:100 → center: { x:50, y:50 }
        const d = makeDirective({ cancellationPeriod: 0 })
        const el = createElement()
        const trigger = MaterialRipple.createTrigger()
        mount(d, el, { trigger })

        trigger.press()

        const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement
        expect(rippleEl).not.toBeNull()
        expect(rippleEl.style.left).toBe('50px')
        expect(rippleEl.style.top).toBe('50px')
      })

      test('press(position) fires a ripple from the given position', () => {
        const d = makeDirective({ cancellationPeriod: 0 })
        const el = createElement()
        const trigger = MaterialRipple.createTrigger()
        mount(d, el, { trigger })

        // el rect: top:0, left:0, so clientX/Y maps 1:1 to element-relative coords
        trigger.press({ x: 25, y: 75 })

        const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement
        expect(rippleEl).not.toBeNull()
        expect(rippleEl.style.left).toBe('25px')
        expect(rippleEl.style.top).toBe('75px')
      })

      test('with waitForRelease: true, pointerup does NOT dissolve the ripple', () => {
        const d = makeDirective({ cancellationPeriod: 0 })
        const el = createElement()
        const trigger = MaterialRipple.createTrigger()
        mount(d, el, { trigger, waitForRelease: true })

        trigger.press()
        vi.advanceTimersByTime(500)

        // Release via pointer (should have no effect with a controller trigger)
        document.dispatchEvent(new PointerEvent('pointerup'))

        const container = getRippleContainer(el)
        expect(container).not.toBeNull()
        const rippleEl = container?.firstElementChild as HTMLElement
        expect(rippleEl.style.opacity).not.toBe('0')
      })

      test('with waitForRelease: true, trigger.release() dissolves the ripple', () => {
        const d = makeDirective({ cancellationPeriod: 0 })
        const el = createElement()
        const trigger = MaterialRipple.createTrigger()
        mount(d, el, { trigger, waitForRelease: true })

        trigger.press()
        vi.advanceTimersByTime(500)

        trigger.release()

        const rippleEl = getRippleContainer(el)?.firstElementChild as HTMLElement
        expect(rippleEl.style.opacity).toBe('0')
      })

      test('trigger.cancel() during cancellation period removes the ripple', () => {
        const d = makeDirective({ cancellationPeriod: 75 })
        const el = createElement()
        const trigger = MaterialRipple.createTrigger()
        mount(d, el, { trigger, cancellationPeriod: 75 })

        trigger.press()
        trigger.cancel()

        expect(getRippleContainer(el)).toBeNull()
      })

      test('pointercancel does NOT cancel the ripple when trigger is a controller', () => {
        const d = makeDirective({ cancellationPeriod: 75 })
        const el = createElement()
        const trigger = MaterialRipple.createTrigger()
        mount(d, el, { trigger, cancellationPeriod: 75 })

        trigger.press()

        // pointercancel on the document should have no effect
        document.dispatchEvent(new PointerEvent('pointercancel'))

        // The container should still exist (ripple was NOT canceled)
        expect(getRippleContainer(el)).not.toBeNull()
      })
    })
  })
})

describe('ripple-trigger directive', () => {
  function makeDirectives(globalOpts: Partial<RippleOptions> = {}) {
    const result = MaterialRipple.createDirectives(globalOpts)
    return {
      ripple: result.ripple as Record<string, (...args: unknown[]) => unknown>,
      trigger: result.rippleTrigger as Record<string, (...args: unknown[]) => unknown>,
    }
  }

  // -------------------------------------------------------------------------
  // mounted hook
  // -------------------------------------------------------------------------

  describe('mounted', () => {
    test('sets dataset.materialRippleTrigger to "true" by default', () => {
      const { trigger } = makeDirectives()
      const el = createElement()
      el.dataset.materialRippleTrigger = undefined as unknown as string
      trigger.mounted?.(el, { arg: undefined })

      expect(el.dataset.materialRippleTrigger).toBe('true')
    })

    test('sets dataset.materialRippleTrigger to the given arg', () => {
      const { trigger } = makeDirectives()
      const el = createElement()
      trigger.mounted?.(el, { arg: 'my-id' })

      expect(el.dataset.materialRippleTrigger).toBe('my-id')
    })

    test('trigger with an ID fires ripple on associated v-ripple element', () => {
      const { ripple: rippleDir, trigger: triggerDir } = makeDirectives({
        cancellationPeriod: 0,
      })

      // Set up the v-ripple element with a boundary matching the trigger ID
      const rippleEl = createElement()
      mount(rippleDir, rippleEl, { trigger: 'btn-id' })

      // Set up the trigger element
      const triggerEl = document.createElement('button')
      document.body.appendChild(triggerEl)
      triggerDir.mounted?.(triggerEl, { arg: 'btn-id' })

      triggerEl.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          clientX: 50,
          clientY: 50,
        }),
      )

      expect(getRippleContainer(rippleEl)).not.toBeNull()
    })

    test('trigger with ID: synthetic click uses center of trigger as ripple origin', () => {
      const { ripple: rippleDir, trigger: triggerDir } = makeDirectives({
        cancellationPeriod: 0,
      })

      // rippleEl rect top: 0, left: 0 (from createElement default)
      const rippleEl = createElement()
      mount(rippleDir, rippleEl, { trigger: 'btn-id' })

      const triggerEl = document.createElement('button')
      // Trigger center = { x: 10 + 20/2, y: 10 + 20/2 } = { x: 20, y: 20 }
      vi.spyOn(triggerEl, 'getBoundingClientRect').mockReturnValue({
        top: 10,
        left: 10,
        right: 30,
        bottom: 30,
        width: 20,
        height: 20,
        x: 10,
        y: 10,
        toJSON: () => ({}),
      } as DOMRect)
      document.body.appendChild(triggerEl)
      triggerDir.mounted?.(triggerEl, { arg: 'btn-id' })

      // detail === 0 → synthetic click; origin should be center of triggerEl
      triggerEl.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }))

      // relative to rippleEl (top:0, left:0): x=20, y=20
      const rippleElChild = getRippleContainer(rippleEl)?.firstElementChild as HTMLElement
      expect(rippleElChild.style.left).toBe('20px')
      expect(rippleElChild.style.top).toBe('20px')
    })

    test('trigger with ID: real click (detail > 0) does NOT fire ripple', () => {
      const { ripple: rippleDir, trigger: triggerDir } = makeDirectives({
        cancellationPeriod: 0,
      })

      const rippleEl = createElement()
      mount(rippleDir, rippleEl, { trigger: 'btn-id' })

      const triggerEl = document.createElement('button')
      document.body.appendChild(triggerEl)
      triggerDir.mounted?.(triggerEl, { arg: 'btn-id' })

      triggerEl.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))

      expect(getRippleContainer(rippleEl)).toBeNull()
    })
  })

  // -------------------------------------------------------------------------
  // updated hook
  // -------------------------------------------------------------------------

  describe('updated', () => {
    test('updated to a non-"true" arg registers event listeners', () => {
      const { ripple: rippleDir, trigger: triggerDir } = makeDirectives({
        cancellationPeriod: 0,
      })

      const rippleEl = createElement()
      mount(rippleDir, rippleEl, { trigger: 'dyn-id' })

      const triggerEl = document.createElement('button')
      document.body.appendChild(triggerEl)
      // Mount with no ID first, then update to an ID
      triggerDir.mounted?.(triggerEl, { arg: undefined })
      triggerDir.updated?.(triggerEl, { arg: 'dyn-id' })

      triggerEl.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          clientX: 50,
          clientY: 50,
        }),
      )
      expect(getRippleContainer(rippleEl)).not.toBeNull()
    })

    test('updated back to "true" removes event listeners', () => {
      const { ripple: rippleDir, trigger: triggerDir } = makeDirectives({
        cancellationPeriod: 0,
      })

      const rippleEl = createElement()
      mount(rippleDir, rippleEl, { trigger: 'dyn-id' })

      const triggerEl = document.createElement('button')
      document.body.appendChild(triggerEl)
      triggerDir.mounted?.(triggerEl, { arg: 'dyn-id' })
      // Update back to no-ID — listeners should be removed
      triggerDir.updated?.(triggerEl, { arg: undefined })

      triggerEl.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          clientX: 50,
          clientY: 50,
        }),
      )
      expect(getRippleContainer(rippleEl)).toBeNull()
    })
  })

  // -------------------------------------------------------------------------
  // unmounted hook
  // -------------------------------------------------------------------------

  describe('unmounted', () => {
    test('stops triggering ripples and removes the marker', () => {
      const { ripple: rippleDir, trigger: triggerDir } = makeDirectives({
        cancellationPeriod: 0,
      })

      const rippleEl = createElement()
      mount(rippleDir, rippleEl, { trigger: 'btn-id' })

      const triggerEl = document.createElement('button')
      document.body.appendChild(triggerEl)
      triggerDir.mounted?.(triggerEl, { arg: 'btn-id' })
      triggerDir.unmounted?.(triggerEl)

      expect(triggerEl.dataset.materialRippleTrigger).toBeUndefined()
      firePointerDown(triggerEl)
      expect(getRippleContainer(rippleEl)).toBeNull()
    })
  })
})
