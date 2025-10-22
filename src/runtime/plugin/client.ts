import { defineNuxtPlugin, useRuntimeConfig } from '#app'

declare global {
  interface Window {
    onYandexCaptchaLoad?: () => void
  }
}

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig().public.yandexSmartCaptcha

  const loadScript = () => {
    // Если скрипт уже загружен
    if (document.getElementById('yandex-smartcaptcha-script')) {
      return Promise.resolve()
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.id = 'yandex-smartcaptcha-script'
      script.src = `https://smartcaptcha.yandexcloud.net/captcha.js?render=onload&onload=${config.onLoadCallback}`
      script.async = true
      script.defer = true

      // Глобальная функция обратного вызова
      window[config.onLoadCallback as keyof Window] = () => {
        resolve(true)
      }

      script.onerror = () => {
        reject(new Error('Failed to load Yandex SmartCaptcha script'))
      }

      document.head.appendChild(script)
    })
  }

  // Автозагрузка скрипта если включена
  if (process.client && config.autoLoad) {
    nuxtApp.hook('app:mounted', () => {
      loadScript().catch(console.error)
    })
  }

  return {
    provide: {
      yandexSmartCaptcha: {
        load: loadScript,
        config
      }
    }
  }
})