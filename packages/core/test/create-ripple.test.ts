import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { createTrigger, createRipple } from '../src/create-ripple'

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

function getRippleContainer(el: HTMLElement) {
  return el.querySelector('[data-material-ripple-container-internal]')
}

function firePointerDown(el: HTMLElement) {
  el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 50, clientY: 50 }))
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    cb(0)
    return 0
  })
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: false })),
  )
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

describe('attach()', () => {
  test('ripples on pointerdown and marks the boundary', () => {
    const { attach } = createRipple({ cancellationPeriod: 0 })
    const el = createElement()
    attach(el)

    expect(el.dataset.materialRippleBoundary).toBe('true')

    firePointerDown(el)
    expect(getRippleContainer(el)).not.toBeNull()
  })

  test('accepts null options', () => {
    const { attach } = createRipple({ cancellationPeriod: 0 })
    const el = createElement()
    attach(el, null)

    firePointerDown(el)
    expect(getRippleContainer(el)).not.toBeNull()
  })

  test('update() replaces the options', () => {
    const { attach } = createRipple({ cancellationPeriod: 0 })
    const el = createElement()
    const binding = attach(el)

    binding.update({ disabled: true })
    firePointerDown(el)
    expect(getRippleContainer(el)).toBeNull()
  })

  describe('destroy()', () => {
    test('stops waving on pointerdown and on keyboard clicks', () => {
      const { attach } = createRipple({ cancellationPeriod: 0 })
      const el = createElement()
      attach(el).destroy()

      firePointerDown(el)
      el.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }))
      expect(getRippleContainer(el)).toBeNull()
    })

    test('removes the boundary, so ID triggers no longer reach the element', () => {
      const { attach, attachTrigger } = createRipple({ cancellationPeriod: 0 })
      const el = createElement()
      attach(el, { trigger: 'id' }).destroy()

      expect(el.dataset.materialRippleBoundary).toBeUndefined()

      const triggerEl = createElement()
      attachTrigger(triggerEl, 'id')
      firePointerDown(triggerEl)
      expect(getRippleContainer(el)).toBeNull()
    })

    test('detaches a programmatic trigger from the element', () => {
      const { attach } = createRipple({ cancellationPeriod: 0 })
      const el = createElement()
      const trigger = createTrigger()
      attach(el, { trigger }).destroy()

      trigger.press()
      expect(getRippleContainer(el)).toBeNull()
    })
  })
})

describe('attachTrigger()', () => {
  test('defaults to an ID-less trigger', () => {
    const { attachTrigger } = createRipple()
    const el = createElement()
    attachTrigger(el)

    expect(el.dataset.materialRippleTrigger).toBe('true')
  })

  test('update() changes the ID', () => {
    const { attach, attachTrigger } = createRipple({ cancellationPeriod: 0 })
    const el = createElement()
    attach(el, { trigger: 'new-id' })

    const triggerEl = createElement()
    const binding = attachTrigger(triggerEl, 'old-id')
    binding.update('new-id')

    expect(triggerEl.dataset.materialRippleTrigger).toBe('new-id')
    firePointerDown(triggerEl)
    expect(getRippleContainer(el)).not.toBeNull()
  })

  test('destroy() stops triggering ripples and removes the marker', () => {
    const { attach, attachTrigger } = createRipple({ cancellationPeriod: 0 })
    const el = createElement()
    attach(el, { trigger: 'id' })

    const triggerEl = createElement()
    attachTrigger(triggerEl, 'id').destroy()

    expect(triggerEl.dataset.materialRippleTrigger).toBeUndefined()
    firePointerDown(triggerEl)
    expect(getRippleContainer(el)).toBeNull()
  })
})
