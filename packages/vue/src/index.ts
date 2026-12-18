import type { App, ObjectDirective } from 'vue'
import {
  createTrigger,
  createRipple,
  type RippleTrigger,
  type TriggerBinding,
  type RippleBinding,
} from '@material-ripple/core'
import { DEFAULT_PLUGIN_OPTIONS, type RippleOptions, type RipplePluginOptions } from './options'

interface MaterialRippleInstallObject {
  install: (app: App, globalUserOptions?: Partial<RipplePluginOptions>) => void
  installed: boolean
}

interface DirectiveList {
  ripple: ObjectDirective
  vRipple: ObjectDirective
  rippleTrigger: ObjectDirective
  vRippleTrigger: ObjectDirective
}

/**
 * Creates the ripple and trigger directives, without registering them,
 * e.g. to register them locally in a component.
 *
 * @example
 * ```js
 * const { vRipple, vRippleTrigger } = createDirectives({ color: 'red' })
 * ```
 *
 * @see [createDirectives documentation](https://github.com/justintaddei/material-ripple/tree/master/packages/vue#registering-the-directives-locally)
 */
const createDirectives = (globalUserOptions: Partial<RippleOptions> = {}): DirectiveList => {
  const { attach, attachTrigger } = createRipple(globalUserOptions)

  const ripples = new WeakMap<HTMLElement, RippleBinding>()
  const triggers = new WeakMap<HTMLElement, TriggerBinding>()

  const rippleDirective: ObjectDirective<HTMLElement, Partial<RippleOptions> | undefined> = {
    mounted(el, { value = {} }) {
      ripples.set(el, attach(el, value))
    },
    updated(el, { value = {} }) {
      ripples.get(el)?.update(value)
    },
    unmounted(el) {
      ripples.get(el)?.destroy()
      ripples.delete(el)
    },
  }

  const triggerDirective: ObjectDirective<HTMLElement> = {
    mounted(el, { arg }) {
      triggers.set(el, attachTrigger(el, arg))
    },
    updated(el, { arg }) {
      triggers.get(el)?.update(arg)
    },
    unmounted(el) {
      triggers.get(el)?.destroy()
      triggers.delete(el)
    },
  }

  return {
    ripple: rippleDirective,
    vRipple: rippleDirective,
    rippleTrigger: triggerDirective,
    vRippleTrigger: triggerDirective,
  }
}

const MaterialRipple: MaterialRippleInstallObject & {
  createDirectives: typeof createDirectives
  createTrigger: typeof createTrigger
} = {
  install(app: App, globalUserOptions = {}) {
    if (this.installed) return
    this.installed = true

    const globalOptions = { ...DEFAULT_PLUGIN_OPTIONS, ...globalUserOptions }

    const { vRipple, vRippleTrigger } = createDirectives(globalOptions)

    app.directive(globalOptions.directive, vRipple)

    app.directive(`${globalOptions.directive}-trigger`, vRippleTrigger)
  },
  installed: false,
  createDirectives,
  createTrigger,
}

export default MaterialRipple
export { createDirectives, createTrigger, DEFAULT_PLUGIN_OPTIONS }
export type { RippleOptions, RipplePluginOptions, RippleTrigger }
