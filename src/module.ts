import { defineNuxtModule, addPlugin, createResolver, addImports, addComponent } from '@nuxt/kit'
import { defu } from 'defu'

export interface ModuleOptions {
  sitekey: string
  lang?: 'ru' | 'en' | 'be' | 'kk' | 'tt' | 'uk' | 'uz'
  onLoadCallback?: string
  webview?: boolean
  test?: boolean
  invisible?: boolean
  shieldPosition?: 'top-left'|'center-left'|'bottom-left'|'top-right'|'center-right'|'bottom-right'
  autoLoad?: boolean
}

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: 'nuxt-yandex-smartcaptcha',
    configKey: 'yandexSmartCaptcha',
    compatibility: {
      nuxt: '>=3.0.0'
    }
  },
  defaults: {
    sitekey: '',
    lang: 'en',
    onLoadCallback: 'onYandexCaptchaLoad',
    webview: false,
    test: false,
    invisible: false,
    shieldPosition: 'bottom-right',
    autoLoad: true
  },
  setup(options, nuxt) {
    const resolver = createResolver(import.meta.url)

    if (!options.sitekey) {
      console.warn('Yandex SmartCaptcha: sitekey is required')
    }

    addPlugin(resolver.resolve('./runtime/plugin/client'))
    
    addImports({
      name: 'useYandexSmartCaptcha',
      as: 'useYandexSmartCaptcha',
      from: resolver.resolve('./runtime/composables/useYandexSmartCaptcha')
    })

    addComponent({
      name: 'YandexSmartCaptcha',
      filePath: resolver.resolve('./runtime/components/YandexSmartCaptcha.vue')
    })

    const config = defu(
      nuxt.options.runtimeConfig.public.yandexSmartCaptcha as Record<string, any>,
      {
        sitekey: options.sitekey,
        lang: options.lang,
        onLoadCallback: options.onLoadCallback,
        webview: options.webview,
        test: options.test,
        invisible: options.invisible,
        shieldPosition: options.shieldPosition,
        autoLoad: options.autoLoad
      }
    )

    nuxt.options.runtimeConfig.public.yandexSmartCaptcha = config
  }
})