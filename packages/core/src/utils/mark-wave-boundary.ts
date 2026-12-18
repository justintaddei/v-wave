import type { RippleOptions } from '../options'
import { triggerIsID } from './trigger-is-id'

export const markWaveBoundary = (el: HTMLElement, trigger: RippleOptions['trigger']) => {
  el.dataset.materialRippleBoundary = triggerIsID(trigger) ? trigger : 'true'
}
