import type { RippleOptions } from '../options'

export const triggerIsID = (
  trigger: RippleOptions['trigger'],
): trigger is string /* and not 'auto' */ => typeof trigger === 'string' && trigger !== 'auto'
