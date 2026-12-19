import { addPlugin, createResolver, defineNuxtModule } from '@nuxt/kit'
import type { NuxtModule } from '@nuxt/schema'
import { DEFAULT_PLUGIN_OPTIONS, type RipplePluginOptions } from '@material-ripple/vue'

export type ModuleOptions = Partial<RipplePluginOptions>

const materialRippleModule: NuxtModule<ModuleOptions, ModuleOptions, false> =
  defineNuxtModule<ModuleOptions>({
    meta: {
      name: '@material-ripple/nuxt',
      configKey: 'materialRipple',
      compatibility: {
        nuxt: '>=4.0.0',
      },
    },
    defaults: {
      ...DEFAULT_PLUGIN_OPTIONS,
    },
    setup(options, nuxt) {
      const resolver = createResolver(import.meta.url)

      // Nuxt types the runtime config from its values (the defaults), e.g. `trigger` as `string`
      nuxt.options.runtimeConfig.public.materialRipple =
        options as typeof nuxt.options.runtimeConfig.public.materialRipple

      addPlugin(resolver.resolve('./runtime/plugin'))
    },
  })

export default materialRippleModule
