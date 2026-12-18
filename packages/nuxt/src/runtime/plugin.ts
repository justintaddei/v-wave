import { createDirectives, type RipplePluginOptions } from '@material-ripple/vue'
import { defineNuxtPlugin, useRuntimeConfig } from '#app'

export default defineNuxtPlugin({
  name: 'material-ripple',
  setup(nuxtApp) {
    const options = useRuntimeConfig().public.materialRipple as RipplePluginOptions

    const { vRipple, vRippleTrigger } = createDirectives(options)

    nuxtApp.vueApp.directive(options.directive, {
      ...vRipple,
      getSSRProps() {
        return {}
      },
    })

    nuxtApp.vueApp.directive(`${options.directive}-trigger`, {
      ...vRippleTrigger,
      getSSRProps() {
        return {}
      },
    })
  },
})
