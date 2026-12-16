import { addPlugin, createResolver, defineNuxtModule } from '@nuxt/kit'
import type { NuxtModule } from '@nuxt/schema'
import { DEFAULT_PLUGIN_OPTIONS, type IVWavePluginOptions } from '../core/options'

export type ModuleOptions = Partial<IVWavePluginOptions>

const vWaveModule: NuxtModule<ModuleOptions, ModuleOptions, false> =
  defineNuxtModule<ModuleOptions>({
    meta: {
      name: 'v-wave',
      configKey: 'vWave',
      compatibility: {
        nuxt: '>=4.0.0',
      },
    },
    defaults: {
      ...DEFAULT_PLUGIN_OPTIONS,
    },
    setup(options, nuxt) {
      const resolver = createResolver(import.meta.url)

      nuxt.options.runtimeConfig.public.vWave = options

      addPlugin(resolver.resolve('./runtime/plugin'))
    },
  })

export default vWaveModule
