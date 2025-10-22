export interface SmartCaptchaOptions {
  callback?: (token: string) => void
  webview?: boolean
  test?: boolean
  hl?: 'ru' | 'en' | 'be' | 'kk' | 'tt' | 'uk' | 'uz'
  invisible?: boolean
  shieldPosition?: 'top-left'|'center-left'|'bottom-left'|'top-right'|'center-right'|'bottom-right'
  hideShield?: boolean
}

declare global {
  interface Window {
    smartCaptcha?: {
      render: (container: HTMLElement, options: SmartCaptchaOptions & { sitekey: string }) => string
      execute: (widgetId?: string) => void
      reset: (widgetId?: string) => void
      getResponse: (widgetId?: string) => string
    }
  }
}