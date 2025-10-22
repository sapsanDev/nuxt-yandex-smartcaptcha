[![English](https://img.shields.io/badge/English-%F0%9F%87%AC%F0%9F%87%A7-blue?style=for-the-badge)](README.md)

# Nuxt Yandex SmartCaptcha

Модуль для Nuxt 3, предоставляющий интеграцию с Yandex SmartCaptcha. Поддерживает как визуальные виджеты, так и программное выполнение капчи.

## 🌟 Особенности

- ✅ Поддержка Nuxt 3
- ✅ TypeScript готовность
- ✅ Гибкая настройка через конфиг и пропсы
- ✅ Автозагрузка скрипта
- ✅ Поддержка всех параметров Yandex SmartCaptcha
- ✅ SSR совместимость

## 🚀 Установка

```bash
npm install nuxt-yandex-smartcaptcha
```

## ⚙️ Настройка

Добавьте модуль в `nuxt.config.ts`:

```vue
export default defineNuxtConfig({
  modules: ['nuxt-yandex-smartcaptcha'],
  
  yandexSmartCaptcha: {
    // Обязательный параметр
    sitekey: 'YOUR_SITE_KEY_FROM_YANDEX',
    
    // Опциональные параметры
    lang: 'ru',
    webview: false,
    test: false,
    invisible: false,
    shieldPosition: 'bottom-right',
    hideShield: false,
    autoLoad: true,
    onLoadCallback: 'onYandexCaptchaLoad'
  }
})
```

## 🔑 Получение ключей

1. Перейдите в [Yandex Cloud Console](https://console.cloud.yandex.ru/)
2. Создайте новый сервис "SmartCaptcha"
3. Добавьте домены вашего сайта
4. Скопируйте `client key` (для фронтенда) и `server key` (для бэкенда)

## 📖 Использование

### Компонент YandexSmartCaptcha

#### Базовое использование

```vue
<template>
  <YandexSmartCaptcha @success="onSuccess" />
</template>

<script setup lang="ts">
const onSuccess = (token: string) => {
  console.log('Капча пройдена:', token)
  // Отправьте токен на сервер для проверки
}
</script>
```

#### С переопределением настроек

```vue
<template>
  <YandexSmartCaptcha 
    sitekey="custom_sitekey"
    lang="en"
    :invisible="true"
    :test="true"
    shieldPosition="top-center"
    :hideShield="true"
    :callback="handleCallback"
    @success="onSuccess"
    @error="onError"
    @loaded="onLoaded"
  />
</template>

<script setup lang="ts">
const Captcha = ref()
const handleCallback = (token: string) => {
  console.log('Callback token:', token)
}

const onSuccess = (token: string) => {
  console.log('Success token:', token)
}

const onError = (error: Error) => {
  console.error('Captcha error:', error)
}

const onLoaded = () => {
  console.log('Captcha loaded')
}

</script>
```

#### Невидимая капча с автоматическим выполнением

```vue
<template>
  <form @submit.prevent="submitForm">
    <input v-model="email" placeholder="Email">
    <YandexSmartCaptcha 
      :invisible="true"
      :callback="onInvisibleCaptcha"
      ref="captchaRef"
    />
    <button type="submit">Отправить</button>
  </form>
</template>

<script setup lang="ts">
const email = ref('')
const captchaRef = ref()

const onInvisibleCaptcha = (token: string) => {
  // Автоматически вызывается при необходимости
  console.log('Invisible captcha token:', token)
  submitToServer(token)
}

const submitToServer = async (token: string) => {
  // Отправка данных на сервер
}
</script>
```

#### Ручное управление капчей

```vue
<template>
  <YandexSmartCaptcha ref="captchaRef" />
  <button @click="resetCaptcha">Сбросить капчу</button>
  <button @click="getToken">Получить токен</button>
</template>

<script setup lang="ts">
const captchaRef = ref()

const resetCaptcha = () => {
  if (captchaRef.value) {
    captchaRef.value.reset()
  }
}

const getToken = () => {
  if (captchaRef.value) {
    const token = captchaRef.value.getResponse()
    console.log('Current token:', token)
  }
}
</script>
```

## 🛡️ Серверная проверка

```ts
// server/api/verify-captcha.ts
export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { captchaToken } = body
  
  if (!captchaToken) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Captcha token is required'
    })
  }
  
  const verification = await $fetch('https://smartcaptcha.yandexcloud.net/validate', {
    method: 'POST',
    body: {
      secret: process.env.YANDEX_CAPTCHA_SECRET_KEY, // Серверный ключ
      token: captchaToken
    }
  })
  
  if (verification.status !== 'ok') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid captcha'
    })
  }
  
  return { success: true }
})
```

## 📋 API Reference

### Конфигурация модуля

| Параметр | Тип | По умолчанию | Описание |
|----------|-----|--------------|-----------|
| `sitekey` | `string` | - | **Обязательный** Ключ сайта |
| `lang` | `string` | `'en'` | Язык интерфейса |
| `webview` | `boolean` | `false` | Режим вебвью |
| `test` | `boolean` | `false` | Тестовый режим |
| `invisible` | `boolean` | `false` | Невидимый режим |
| `shieldPosition` | `'top-left' \| 'center-left' \| 'bottom-left' \| 'top-right' \| 'center-right' \| 'bottom-right' \|` | `'bottom-right'` | Позиция щита |
| `autoLoad` | `boolean` | `true` | Автозагрузка скрипта |
| `hideShield` | `boolean` | `false` | Cкрыть блок с уведомлением об обработке данных. |
| `onLoadCallback` | `string` | `'onYandexCaptchaLoad'` | Функция обратного вызова |

### Пропсы компонента

| Пропс | Тип | По умолчанию | Описание |
|-------|-----|--------------|-----------|
| `containerId` | `string` | `'yandex-smartcaptcha-container'` | ID контейнера |
| `sitekey` | `string` | - | Ключ сайта (переопределяет конфиг) |
| `theme` | `'light' \| 'dark'` | - | Тема капчи |
| `lang` | `'ru' \| 'en' \| 'be' \| 'kk' \| 'tt' \| 'uk' \| 'uz' \| 'tr'` | - | Язык интерфейса |
| `webview` | `boolean` | - | Режим для вебвью |
| `test` | `boolean` | - | Тестовый режим |
| `invisible` | `boolean` | - | Невидимая капча |
| `hideShield` | `boolean` | - | Cкрыть блок с уведомлением об обработке данных. |
| `shieldPosition` | `'top-left' \| 'center-left' \| 'bottom-left' \| 'top-right' \| 'center-right' \| 'bottom-right'` | - | Позиция щита |
| `callback` | `(token: string) => void` | - | Функция обратного вызова |

### События компонента

| Событие | Параметры | Описание |
|---------|-----------|-----------|
| `success` | `token: string` | Успешное прохождение капчи |
| `error` | `error: Error` | Ошибка загрузки или выполнения |
| `loaded` | - | Капча загружена |

## 🎯 Приоритет настроек

1. **Пропсы компонента** (высший приоритет)
2. **Конфиг nuxt.config.ts**

## ❗ Важные заметки

- Модуль работает только на клиентской стороне
- Для работы требуется корректно настроенный sitekey
- В тестовом режиме капча всегда проходит успешно
- Не забудьте добавить домены в настройках Yandex Cloud

## 🐛 Решение проблем

### Капча не загружается
- Проверьте sitekey в конфиге
- Убедитесь что домен добавлен в Yandex Cloud
- Проверьте консоль браузера на наличие ошибок

### Ошибка "Sitekey is required"
- Укажите sitekey в nuxt.config.ts или в пропсах компонента

### Скрипт не загружается
- Проверьте интернет-соединение
- Убедитесь что autoLoad: true в конфиге

## 📄 Лицензия

MIT