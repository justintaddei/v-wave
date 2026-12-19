import { describe, expect, test, vi } from 'vitest'
import {
  restoreParentElementStyles,
  saveParentElementStyles,
} from '../../src/utils/parent-element-styles'

describe('parentElementStyles', () => {
  test('saveParentElementStyles', () => {
    const el = document.createElement('div')
    // getComputedStyle only resolves styles for elements that are in the document
    document.body.appendChild(el)
    el.style.position = 'static'

    saveParentElementStyles(el, window.getComputedStyle(el))

    expect(el.style.position).toBe('relative')
    expect(el.dataset.originalPositionValue).toBe('static')
  })

  test('restoreParentElementStyles restores the saved position and removes the dataset entry', () => {
    const el = document.createElement('div')
    el.style.position = 'relative'
    el.dataset.originalPositionValue = 'static'

    restoreParentElementStyles(el)

    expect(el.style.position).toBe('static')
    expect(el.dataset.originalPositionValue).toBe(undefined)
  })

  test('restoreParentElementStyles clears position when no originalPositionValue was saved', () => {
    const el = document.createElement('div')
    el.style.position = 'relative'

    restoreParentElementStyles(el)

    expect(el.style.position).toBe('')
    expect(el.dataset.originalPositionValue).toBe(undefined)
  })

  test.each`
    direction
    ${'top'}
    ${'left'}
    ${'right'}
    ${'bottom'}
  `(
    'saveParentElementStyles warns when position is static and $direction is not auto',
    ({ direction }) => {
      const el = document.createElement('div')
      // getComputedStyle only resolves styles for elements that are in the document
      document.body.appendChild(el)
      el.style.position = 'static'
      el.style[direction] = '10px'

      console.warn = vi.fn()

      saveParentElementStyles(el, window.getComputedStyle(el))

      expect(console.warn).toHaveBeenCalledWith(
        '[material-ripple]:',
        el,
        `You're using a \`static\` positioned element with a non-auto value (10px) for \`${direction}\`.`,
        'Its position will be changed to `relative` while displaying the ripple, which might cause the element to visually jump.',
      )
    },
  )
})
