import { describe, expect, test } from 'vitest'
import {
  decrementRippleCount,
  deleteRippleCount,
  getRippleCount,
  incrementRippleCount,
} from '../../src/utils/ripple-count'

const RIPPLE_COUNT = 'materialRippleCountInternal'

describe('ripple-count', () => {
  test('gets correct ripple count from element', () => {
    const el = document.createElement('div')
    el.dataset[RIPPLE_COUNT] = '5'

    expect(getRippleCount(el)).toBe(5)
  })

  test('increments ripple count', () => {
    const el = document.createElement('div')

    incrementRippleCount(el)

    expect(el.dataset[RIPPLE_COUNT]).toBe('1')

    incrementRippleCount(el)

    expect(el.dataset[RIPPLE_COUNT]).toBe('2')
  })

  test('decrements ripple count', () => {
    const el = document.createElement('div')
    el.dataset[RIPPLE_COUNT] = '2'

    decrementRippleCount(el)

    expect(el.dataset[RIPPLE_COUNT]).toBe('1')

    decrementRippleCount(el)

    expect(el.dataset[RIPPLE_COUNT]).toBe('0')
  })

  test('removes ripple count from element', () => {
    const el = document.createElement('div')
    el.dataset[RIPPLE_COUNT] = '5'

    deleteRippleCount(el)

    expect(typeof el.dataset[RIPPLE_COUNT]).toBe('undefined')
  })
})
