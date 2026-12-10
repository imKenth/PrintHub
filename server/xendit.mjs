import { timingSafeEqual } from 'node:crypto'

export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function normalizeAppBaseUrl(value) {
  const configuredUrl = String(value || 'http://localhost:5173').trim()
  const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(configuredUrl) ? configuredUrl : `https://${configuredUrl}`)
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('APP_BASE_URL must use HTTP or HTTPS.')
  }
  return url.origin
}

export function isXenditDevelopmentKey(value) {
  const key = String(value || '').trim()
  return key.startsWith('xnd_development_') || key.startsWith('xnd_development-')
}

export function getPaymentConfig(env) {
  if ((env.PAYMENT_ENVIRONMENT || 'test') !== 'test') {
    throw new Error('PrintHub only supports Xendit test mode. PAYMENT_ENVIRONMENT must be "test".')
  }

  const secretKey = String(env.XENDIT_SECRET_KEY || '').trim()
  if (secretKey && !isXenditDevelopmentKey(secretKey)) {
    if (secretKey.startsWith('xnd_production_') || secretKey.startsWith('xnd_production-')) {
      throw new Error('Production Xendit API keys are not accepted in Test Mode. Use a Test Mode key beginning with xnd_development_.')
    }
    if (secretKey.startsWith('xnd_development')) {
      throw new Error('XENDIT_SECRET_KEY has an invalid separator after xnd_development. Use the exact key copied from Xendit; supported prefixes are xnd_development_ and xnd_development-.')
    }
    throw new Error('XENDIT_SECRET_KEY has an invalid prefix. It must start with xnd_development_ (or legacy xnd_development-); check the value and formatting in the root .env or process environment.')
  }

  const baseUrl = String(env.XENDIT_BASE_URL || 'https://api.xendit.co').trim().replace(/\/+$/, '')
  const parsedBaseUrl = new URL(baseUrl)
  if (parsedBaseUrl.protocol !== 'https:' || parsedBaseUrl.hostname !== 'api.xendit.co' || parsedBaseUrl.pathname !== '/') {
    throw new Error('XENDIT_BASE_URL must be https://api.xendit.co.')
  }

  return {
    environment: 'test',
    secretKey,
    webhookToken: String(env.XENDIT_WEBHOOK_TOKEN || '').trim(),
    baseUrl,
    appBaseUrl: normalizeAppBaseUrl(env.APP_BASE_URL),
  }
}

export function formatXenditConfiguration(config, environment = 'development') {
  return [
    'Xendit Configuration:',
    `Environment: ${environment}`,
    `API Key: ${config.secretKey ? 'detected' : 'not configured'}`,
    `API Key Type: ${config.secretKey ? 'development' : 'unavailable'}`,
    `API Base URL: ${config.baseUrl}`,
    `Webhook Token: ${config.webhookToken ? 'configured' : 'not configured'}`,
  ].join('\n')
}

export function verifyCallbackToken(header, token) {
  if (typeof header !== 'string' || !token) return false
  const provided = Buffer.from(header)
  const expected = Buffer.from(token)
  return provided.length === expected.length && timingSafeEqual(provided, expected)
}

export async function xenditRequest(path, {
  method = 'GET',
  body,
  secretKey,
  baseUrl = 'https://api.xendit.co',
  idempotencyKey,
} = {}, fetchImpl = fetch) {
  const normalizedSecretKey = String(secretKey || '').trim()
  if (!normalizedSecretKey) {
    throw new HttpError(503, 'Xendit test checkout is not configured. Set XENDIT_SECRET_KEY to a test-mode secret key.')
  }
  if (!isXenditDevelopmentKey(normalizedSecretKey)) {
    throw new HttpError(503, 'XENDIT_SECRET_KEY must be a Xendit Test Mode key beginning with xnd_development_.')
  }

  let response
  try {
    response = await fetchImpl(`${baseUrl}${path}`, {
      method,
      headers: {
        Authorization: `Basic ${Buffer.from(`${normalizedSecretKey}:`).toString('base64')}`,
        'api-version': '2024-11-11',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(idempotencyKey ? { 'idempotency-key': idempotencyKey } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(15000),
    })
  } catch (error) {
    console.error('Xendit API request failed:', error instanceof Error ? error.message : 'network error')
    throw new HttpError(502, 'Unable to reach Xendit. Please try again.')
  }

  let json
  try {
    json = await response.json()
  } catch {
    throw new HttpError(502, 'Xendit returned an invalid response.')
  }
  if (!response.ok) {
    console.error('Xendit API rejected the request:', response.status)
    throw new HttpError(502, 'Xendit could not process this request. Please try again.')
  }
  return json
}
