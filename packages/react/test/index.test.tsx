import {
  act,
  StrictMode,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
  type RefCallback,
} from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import {
  createTrigger,
  useRipple,
  useRippleTrigger,
  type RippleOptions,
  type RippleTrigger,
} from '../src/index'

declare global {
  // oxlint-disable-next-line no-var
  var IS_REACT_ACT_ENVIRONMENT: boolean
}

let root: Root
let container: HTMLElement

function render(ui: ReactNode) {
  act(() => root.render(ui))
}

function getRippleContainer(el: Element) {
  return el.querySelector('[data-material-ripple-container-internal]')
}

function firePointerDown(el: Element) {
  act(() => {
    el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 5, clientY: 5 }))
  })
}

function byTestId(id: string) {
  const el = container.querySelector<HTMLElement>(`[data-testid="${id}"]`)
  if (!el) throw new Error(`No element with data-testid="${id}"`)
  return el
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.useFakeTimers()
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    cb(0)
    return 0
  })
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  )

  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function Button({ options }: { options?: Partial<RippleOptions> }) {
  const ripple = useRipple({ cancellationPeriod: 0, ...options })

  return (
    <button ref={ripple} data-testid="button">
      Click me!
    </button>
  )
}

describe('useRipple', () => {
  test('shows a ripple on pointerdown', () => {
    render(<Button />)
    const button = byTestId('button')

    expect(button.dataset.materialRippleBoundary).toBe('true')
    firePointerDown(button)
    expect(getRippleContainer(button)).not.toBeNull()
  })

  test('one ref works for several elements', () => {
    function List() {
      const ripple = useRipple({ cancellationPeriod: 0 })

      return (
        <>
          <a ref={ripple} data-testid="first" href="#" />
          <a ref={ripple} data-testid="second" href="#" />
        </>
      )
    }

    render(<List />)
    firePointerDown(byTestId('first'))
    firePointerDown(byTestId('second'))

    expect(getRippleContainer(byTestId('first'))).not.toBeNull()
    expect(getRippleContainer(byTestId('second'))).not.toBeNull()
  })

  test('returns the same ref across renders with equal options', () => {
    const refs = new Set<RefCallback<HTMLElement>>()

    function Recorder({ color }: { color: string }) {
      const ripple = useRipple({ color })
      useEffect(() => {
        refs.add(ripple)
      })
      return <button ref={ripple} />
    }

    render(<Recorder color="red" />)
    render(<Recorder color="red" />)
    render(<Recorder color="blue" />)

    expect(refs.size).toBe(1)
  })

  test('passes changed options to the element', () => {
    render(<Button options={{ trigger: 'first-id' }} />)
    expect(byTestId('button').dataset.materialRippleBoundary).toBe('first-id')

    render(<Button options={{ trigger: 'second-id' }} />)
    expect(byTestId('button').dataset.materialRippleBoundary).toBe('second-id')
  })

  test('uses the latest options when the ripple starts', () => {
    render(<Button options={{ color: 'red' }} />)
    render(<Button options={{ color: 'blue' }} />)
    firePointerDown(byTestId('button'))

    const ripple = getRippleContainer(byTestId('button'))?.firstElementChild as HTMLElement
    expect(ripple.style.background).toBe('blue')
  })

  test('cleans up when the component unmounts', () => {
    render(<Button />)
    const button = byTestId('button')
    act(() => root.unmount())
    root = createRoot(container)

    expect(button.dataset.materialRippleBoundary).toBeUndefined()
    firePointerDown(button)
    expect(getRippleContainer(button)).toBeNull()
  })

  test('cleans up an element removed while the component stays mounted', () => {
    function Toggle({ show }: { show: boolean }) {
      const ripple = useRipple({ cancellationPeriod: 0 })

      return <div>{show && <button ref={ripple} data-testid="button" />}</div>
    }

    render(<Toggle show />)
    const button = byTestId('button')
    render(<Toggle show={false} />)

    expect(button.dataset.materialRippleBoundary).toBeUndefined()
    firePointerDown(button)
    expect(getRippleContainer(button)).toBeNull()
  })

  test('attaches once in StrictMode', () => {
    render(
      <StrictMode>
        <Button />
      </StrictMode>,
    )
    firePointerDown(byTestId('button'))

    expect(getRippleContainer(byTestId('button'))?.children).toHaveLength(1)
  })

  test('renders on the server without the ripple', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})

    const html = renderToString(<Button />)

    expect(html).toBe('<button data-testid="button">Click me!</button>')
    expect(errors).not.toHaveBeenCalled()
  })
})

describe('useRippleTrigger', () => {
  test('without an ID, only the trigger starts the ripple of the element containing it', () => {
    function Search() {
      const ripple = useRipple({ cancellationPeriod: 0 })
      const trigger = useRippleTrigger()

      return (
        <label ref={ripple} data-testid="label">
          <input data-testid="input" />
          <img ref={trigger} data-testid="trigger" alt="" />
        </label>
      )
    }

    render(<Search />)

    firePointerDown(byTestId('input'))
    expect(getRippleContainer(byTestId('label'))).toBeNull()

    firePointerDown(byTestId('trigger'))
    expect(getRippleContainer(byTestId('label'))).not.toBeNull()
  })

  test('with an ID, starts the ripple of the elements with that trigger', () => {
    function Pair({ id }: { id: string }) {
      const ripple = useRipple({ cancellationPeriod: 0, trigger: 'target' })
      const trigger = useRippleTrigger(id)

      return (
        <>
          <button ref={ripple} data-testid="target" />
          <button ref={trigger} data-testid="trigger" />
        </>
      )
    }

    render(<Pair id="other" />)
    firePointerDown(byTestId('trigger'))
    expect(getRippleContainer(byTestId('target'))).toBeNull()

    render(<Pair id="target" />)
    expect(byTestId('trigger').dataset.materialRippleTrigger).toBe('target')
    firePointerDown(byTestId('trigger'))
    expect(getRippleContainer(byTestId('target'))).not.toBeNull()
  })

  test('combines with a ripple on the same element', () => {
    function Both() {
      const ripple = useRipple({ cancellationPeriod: 0, trigger: 'both' })
      const trigger = useRippleTrigger('both')
      const ref = useCallback(
        (el: HTMLElement | null) => {
          const cleanupRipple = ripple(el)
          const cleanupTrigger = trigger(el)

          return () => {
            cleanupRipple?.()
            cleanupTrigger?.()
          }
        },
        [ripple, trigger],
      )

      return <button ref={ref} data-testid="both" />
    }

    render(<Both />)
    const button = byTestId('both')
    firePointerDown(button)
    expect(getRippleContainer(button)).not.toBeNull()

    render(null)
    expect(button.dataset.materialRippleBoundary).toBeUndefined()
    expect(button.dataset.materialRippleTrigger).toBeUndefined()
  })

  test('cleans up when the component unmounts', () => {
    function Trigger() {
      return <button ref={useRippleTrigger('target')} data-testid="trigger" />
    }

    render(<Trigger />)
    const trigger = byTestId('trigger')
    render(null)

    expect(trigger.dataset.materialRippleTrigger).toBeUndefined()
  })
})

describe('createTrigger', () => {
  test('starts the ripple programmatically', () => {
    let trigger: RippleTrigger | undefined

    function Controlled() {
      const [controller] = useState(createTrigger)
      useEffect(() => {
        trigger = controller
      })
      const ripple = useRipple({ cancellationPeriod: 0, trigger: controller })

      return <button ref={ripple} data-testid="button" />
    }

    render(<Controlled />)
    firePointerDown(byTestId('button'))
    expect(getRippleContainer(byTestId('button'))).toBeNull()

    act(() => trigger?.press())
    expect(getRippleContainer(byTestId('button'))).not.toBeNull()
  })
})
