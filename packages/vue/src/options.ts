import { DEFAULT_RIPPLE_OPTIONS, type RippleOptions } from '@material-ripple/core'

interface RipplePluginOptions extends RippleOptions {
  /**
   * Used to overwrite the directive's name.
   *
   * @remarks
   * This can be useful if you're migrating from another ripple plugin.
   *
   * @example
   * ```html
   * <!-- If you set `directive: 'wave'` -->
   * <!-- You would use it like so:      -->
   * <button v-wave>Click here</button>`
   * ```
   *
   * @default
   * 'ripple'
   *
   * @see [directive documentation](https://github.com/justintaddei/material-ripple#changing-the-directives-name)
   */
  directive: string
}

const DEFAULT_PLUGIN_OPTIONS: RipplePluginOptions = {
  directive: 'ripple',
  ...DEFAULT_RIPPLE_OPTIONS,
}

export { DEFAULT_PLUGIN_OPTIONS, type RippleOptions, type RipplePluginOptions }
