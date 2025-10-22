<template>
  <div ref="captchaContainer" :id="containerId" class="smart-captcha"></div>
</template>

<script setup lang="ts">
  interface Props {
    containerId?: string
    sitekey?: string
    lang?: 'ru' | 'en' | 'be' | 'kk' | 'tt' | 'uk' | 'uz'
    webview?: boolean
    test?: boolean
    invisible?: boolean
    shieldPosition?: 'top-left'|'center-left'|'bottom-left'|'top-right'|'center-right'|'bottom-right'
    hideShield?: boolean
    callback?: (token: string) => void
  }

  const props = withDefaults(defineProps<Props>(), {
    containerId: 'yandex-smartcaptcha-container',
    sitekey: '',
    lang: 'en',
    webview: false,
    test: false,
    invisible: false,
    shieldPosition: 'bottom-right',
    callback: undefined, 
    hideShield: false
  })

  const emit = defineEmits<{
    loaded: []
    success: [token: string]
    error: [error: Error]
  }>()

  const config = useRuntimeConfig().public.yandexSmartCaptcha
  const captchaContainer = ref<HTMLElement>()
  const widgetId = ref<string>()

  const { $yandexSmartCaptcha } = useNuxtApp();

  const effectiveSitekey = computed(() => 
    props.sitekey || config.sitekey 
  )

  const effectiveLang = computed(() => 
    props.lang ?? config.lang
  )

  const effectiveWebview = computed(() => 
    props.webview ?? config.webview
  )

  const effectiveTest = computed(() => 
    props.test ?? config.test
  )

  const effectiveInvisible = computed(() => 
    props.invisible ?? config.invisible
  )

  const effectiveShieldPosition = computed(() => 
    props.shieldPosition ?? config.shieldPosition
  )

  const effectiveHideShield = computed(() => 
    props.hideShield ?? config.hideShield
  )

  const initCaptcha = async () => {
    if (!captchaContainer.value) return

    try {
      if (!window.smartCaptcha) {
        await $yandexSmartCaptcha.load()
      }

      if (!window.smartCaptcha) {
        throw new Error('Yandex SmartCaptcha not available')
      }

      if (!effectiveSitekey.value) {
        throw new Error('Sitekey is required. Provide it in nuxt.config or component props.')
      }

      widgetId.value = window.smartCaptcha.render(captchaContainer.value, {
        sitekey: effectiveSitekey.value,
        hl: effectiveLang.value,
        webview: effectiveWebview.value,
        test: effectiveTest.value,
        invisible: effectiveInvisible.value,
        shieldPosition: effectiveShieldPosition.value,
        hideShield: effectiveHideShield.value,
        callback: (token: string) => {
          if (props.callback) {
            props.callback(token)
          }
          emit('success', token)
        }
      })
      
      emit('loaded')
    } catch (error) {
      emit('error', error as Error)
    }
  }

  const execute = async () =>{
    try {
      if (widgetId.value && window.smartCaptcha) {
        window.smartCaptcha.execute(widgetId.value)
      }
    } catch (error) {
      emit('error', error as Error)
    }
  }

  const reset = () => {
    if (widgetId.value && window.smartCaptcha) {
      window.smartCaptcha.reset(widgetId.value)
    }
  }

  const getResponse = (): string => {
    if (widgetId.value && window.smartCaptcha) {
      return window.smartCaptcha.getResponse(widgetId.value)
    }
    return ''
  }

  onMounted(() => {
    if (config.autoLoad && window.smartCaptcha) {
      initCaptcha()
    } else if (!config.autoLoad) {
      const checkInterval = setInterval(() => {
        if (window.smartCaptcha) {
          clearInterval(checkInterval)
          initCaptcha()
        }
      }, 100)

      setTimeout(() => {
        clearInterval(checkInterval)
        if (!window.smartCaptcha) {
          emit('error', new Error('Yandex SmartCaptcha failed to load'))
        }
      }, 10000)
    }
  })

  defineExpose({
    execute,
    reset,
    getResponse,
    widgetId,
    initCaptcha
  })
</script>
