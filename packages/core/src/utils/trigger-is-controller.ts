import type { RippleOptions, RippleTrigger } from '../options'
import type { Vector } from '../types'

export const triggerIsController = (
  trigger: RippleOptions['trigger'],
): trigger is RippleTrigger & {
  _set_press: (cb: (position?: Vector) => void) => void
  _set_cancel: (cb: () => void) => void
  _set_release: (cb: () => void) => void
} => {
  return (
    trigger !== null &&
    typeof trigger === 'object' &&
    typeof trigger.press === 'function' &&
    typeof trigger.cancel === 'function' &&
    typeof trigger.release === 'function'
  )
}
