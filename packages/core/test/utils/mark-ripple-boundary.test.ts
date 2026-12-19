import { describe, expect, test } from 'vitest'
import { markRippleBoundary } from '../../src/utils/mark-ripple-boundary'

describe('markRippleBoundary', () => {
  test('sets dataset to true when trigger is not an id', () => {
    const div = document.createElement('div')
    markRippleBoundary(div, 'auto')
    expect(div.dataset.materialRippleBoundary).toBe('true')
  })
  test('sets dataset to the id when the trigger is an id', () => {
    const div = document.createElement('div')
    markRippleBoundary(div, 'stringId')
    expect(div.dataset.materialRippleBoundary).toBe('stringId')
  })
  test('sets dataset to true when trigger is a RippleTrigger controller', () => {
    const div = document.createElement('div')
    const controller = { press: () => {}, cancel: () => {}, release: () => {} }
    markRippleBoundary(div, controller)
    expect(div.dataset.materialRippleBoundary).toBe('true')
  })
})
