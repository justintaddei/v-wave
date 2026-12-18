import { describe, expect, test } from 'vitest'
import type { RippleOptions } from '../../src/options'
import { createRippleElement } from '../../src/utils/create-ripple-element'

describe('createRippleElement', () => {
  test('returns a <div>', () => {
    const rippleElement = createRippleElement({ x: 0, y: 0 }, 0, {} as RippleOptions)

    expect(rippleElement.tagName).toBe('DIV')
  })

  test('returns a <div> with the correct position', () => {
    const rippleElement = createRippleElement({ x: 10, y: 20 }, 0, {} as RippleOptions)

    expect(rippleElement.style.top).toBe('20px')
    expect(rippleElement.style.left).toBe('10px')
  })

  test('returns a <div> with the correct size', () => {
    const rippleElement = createRippleElement({ x: 0, y: 0 }, 10, {} as RippleOptions)

    expect(rippleElement.style.width).toBe('10px')
    expect(rippleElement.style.height).toBe('10px')
  })

  test('returns a <div> with the correct background color', () => {
    const rippleElement = createRippleElement({ x: 0, y: 0 }, 0, {
      color: 'red',
    } as RippleOptions)

    expect(rippleElement.style.background).toBe('red')
  })

  test('returns a <div> with the correct border radius', () => {
    const rippleElement = createRippleElement({ x: 0, y: 0 }, 0, {
      color: 'red',
    } as RippleOptions)

    expect(rippleElement.style.borderRadius).toBe('50%')
  })

  test('returns a <div> with the correct opacity', () => {
    const rippleElement = createRippleElement({ x: 0, y: 0 }, 0, {
      initialOpacity: 0.5,
      finalOpacity: 0.5,
    } as RippleOptions)

    expect(rippleElement.style.opacity).toBe('0.5')
  })

  test('returns a <div> with the correct transform', () => {
    const rippleElement = createRippleElement({ x: 0, y: 0 }, 0, {
      initialOpacity: 0.5,
      finalOpacity: 0.5,
    } as RippleOptions)

    expect(rippleElement.style.transform).toBe('translate(-50%, -50%) scale(0)')
  })

  test('returns a <div> with the correct transition', () => {
    const rippleElement = createRippleElement({ x: 0, y: 0 }, 0, {
      duration: 1,
      easing: 'ease-in',
    } as RippleOptions)

    expect(rippleElement.style.transition).toBe('transform 1s ease-in, opacity 1s ease-in')
  })
})
