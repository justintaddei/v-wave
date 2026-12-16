import { expect, test } from 'vitest'
import { triggerIsID } from '../../../src/core/utils/trigger-is-id'

test('triggerIsID', () => {
  expect(triggerIsID('auto')).toEqual(false)
  expect(triggerIsID(true)).toEqual(false)
  expect(triggerIsID(false)).toEqual(false)
  expect(triggerIsID('stringId')).toEqual(true)
})
