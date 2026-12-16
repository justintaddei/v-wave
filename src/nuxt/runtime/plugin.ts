import VWave, { type IVWavePluginOptions } from 'v-wave'
import { defineNuxtPlugin, useRuntimeConfig } from '#app'

export default defineNuxtPlugin({
  name: 'v-wave',
  setup(nuxtApp) {
    const options = useRuntimeConfig().public.vWave as IVWavePluginOptions

    const { vWave, vWaveTrigger } = VWave.createLocalWaveDirective(options)

    nuxtApp.vueApp.directive(options.directive, {
      ...vWave,
      getSSRProps() {
        return {}
      },
    })

    nuxtApp.vueApp.directive(`${options.directive}-trigger`, {
      ...vWaveTrigger,
      getSSRProps() {
        return {}
      },
    })
  },
})
