import { describe, expect, test } from 'vitest'
import { markWaveBoundary } from '../../../src/core/utils/mark-wave-boundary'

describe('markWaveBoundary', () => {
  test('sets dataset to true when trigger is not an id', () => {
    const div = document.createElement('div')
    markWaveBoundary(div, 'auto')
    expect(div.dataset.vWaveBoundary).toBe('true')
  })
  test('sets dataset to the id when the trigger is an id', () => {
    const div = document.createElement('div')
    markWaveBoundary(div, 'stringId')
    expect(div.dataset.vWaveBoundary).toBe('stringId')
  })
  test('sets dataset to true when trigger is a VWaveTrigger controller', () => {
    const div = document.createElement('div')
    const controller = { press: () => {}, cancel: () => {}, release: () => {} }
    markWaveBoundary(div, controller)
    expect(div.dataset.vWaveBoundary).toBe('true')
  })
})
