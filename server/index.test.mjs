import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { afterEach, test } from 'node:test'
import { loadRootEnv } from './env.mjs'
import { createPrintHubServer } from './index.mjs'
import { formatXenditConfiguration, getPaymentConfig, isXenditDevelopmentKey } from './xendit.mjs'

const activeServers = []

afterEach(async () => {
  await Promise.all(activeServers.splice(0).map(async ({ server, directory }) => {
    await new Promise((resolve) => server.close(resolve))
    await rm(directory, { recursive: true, force: true })
  }))
})

async function setup(fetchImpl = async () => { throw new Error('Unexpected Xendit request') }, envOverrides = {}) {
  const directory = await mkdtemp(join(tmpdir(), 'printhub-test-'))
  const server = createPrintHubServer({
    env: {
      PAYMENT_ENVIRONMENT: 'test',
      XENDIT_SECRET_KEY: 'xnd_development_unit_test',
      XENDIT_WEBHOOK_TOKEN: 'webhook_test_token',
      XENDIT_BASE_URL: 'https://api.xendit.co',
      APP_BASE_URL: 'http://localhost:5173',
      STAFF_EMAIL: 'staff@example.test',
      STAFF_PASSWORD: 'staff-test-password',
      ADMIN_EMAIL: 'owner@example.test',
      ADMIN_PASSWORD: 'owner-test-password',
      ...envOverrides,
    },
    dbPath: join(directory, 'test.sqlite'),
    uploadsDir: join(directory, 'uploads'),
    fetchImpl,
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  activeServers.push({ server, directory })
  const address = server.address()
  const baseUrl = `http://127.0.0.1:${address.port}`
  return {
    baseUrl,
    request: (path, init = {}) => fetch(`${baseUrl}${path}`, init),
    json: (path, method, body, headers = {}) => fetch(`${baseUrl}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:5173', ...headers },
      body: JSON.stringify(body),
    }),
  }
}

function orderBody(overrides = {}) {
  return {
    requestId: '4bf9e7da-55f8-45e1-a511-2bb66c3b699d',
    acceptedTotal: 5,
    customerName: 'Test Customer',
    contactNumber: '09171234567',
    email: '',
    service: 'Documents',
    paperSize: 'A4',
    color: 'Black & White',
    quantity: 1,
    instructions: '',
    file: { name: 'document.docx', base64: Buffer.from('PK test DOCX fixture').toString('base64') },
    ...overrides,
  }
}

function paymentRequest(reference, {
  id = 'pr-12345678-1234-1234-1234-123456789012',
  status = 'REQUIRES_ACTION',
  amount = 5,
} = {}) {
  return {
    payment_request_id: id,
    reference_id: reference,
    type: 'PAY',
    country: 'PH',
    currency: 'PHP',
    request_amount: amount,
    channel_code: 'GCASH',
    status,
    actions: status === 'REQUIRES_ACTION'
      ? [{ type: 'REDIRECT_CUSTOMER', descriptor: 'WEB_URL', value: 'https://checkout.xendit.co/web/redirect' }]
      : [],
  }
}

function paymentRecord(reference, paymentRequestId, status = 'SUCCEEDED', amount = 5) {
  return {
    payment_id: 'py-12345678-1234-1234-1234-123456789012',
    payment_request_id: paymentRequestId,
    reference_id: reference,
    type: 'PAY',
    country: 'PH',
    currency: 'PHP',
    request_amount: amount,
    channel_code: 'GCASH',
    status,
  }
}

async function createOrder(app, overrides) {
  const response = await app.json('/api/orders', 'POST', orderBody(overrides))
  assert.equal(response.status, 201)
  return (await response.json()).order
}

async function startCheckout(app, order) {
  return app.json('/api/payments/checkout', 'POST', {
    reference: order.reference,
    contactNumber: order.contactNumber,
  })
}

function webhook(app, event, token = 'webhook_test_token') {
  return app.request('/api/payments/webhook', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-callback-token': token },
    body: JSON.stringify(event),
  })
}

test('configuration accepts only Xendit test mode and the official API base URL', () => {
  assert.throws(() => getPaymentConfig({ PAYMENT_ENVIRONMENT: 'live' }), /only supports Xendit test mode/)
  assert.throws(() => getPaymentConfig({ XENDIT_SECRET_KEY: 'xnd_production_not_allowed' }), /Production Xendit API keys are not accepted/)
  assert.throws(() => getPaymentConfig({ XENDIT_SECRET_KEY: 'xnd_developmentwithout_separator' }), /invalid separator/)
  assert.throws(() => getPaymentConfig({ XENDIT_SECRET_KEY: 'wrong-prefix' }), /invalid prefix/)
  assert.equal(isXenditDevelopmentKey('xnd_development_test_key'), true)
  assert.equal(isXenditDevelopmentKey('xnd_development-test_key'), true)
  assert.equal(isXenditDevelopmentKey('xnd_production_test_key'), false)
  assert.throws(() => getPaymentConfig({ XENDIT_BASE_URL: 'https://example.com' }), /must be https:\/\/api.xendit.co/)
  assert.equal(getPaymentConfig({
    XENDIT_SECRET_KEY: '  xnd_development_test  ',
    APP_BASE_URL: 'printhub-mics.up.railway.app',
  }).appBaseUrl, 'https://printhub-mics.up.railway.app')
})

test('missing payment credentials are clearly diagnosed without logging secrets', () => {
  for (const secretKey of [undefined, '']) {
    const config = getPaymentConfig({ XENDIT_SECRET_KEY: secretKey, XENDIT_WEBHOOK_TOKEN: '' })
    const diagnostic = formatXenditConfiguration(config)
    assert.match(diagnostic, /Environment: development/)
    assert.match(diagnostic, /API Key: not configured/)
    assert.match(diagnostic, /API Key Type: unavailable/)
    assert.match(diagnostic, /API Base URL: https:\/\/api\.xendit\.co/)
    assert.match(diagnostic, /Webhook Token: not configured/)
  }
  const configured = formatXenditConfiguration(getPaymentConfig({
    XENDIT_SECRET_KEY: 'xnd_development_never-print-this',
    XENDIT_WEBHOOK_TOKEN: 'never-print-this-token',
  }))
  assert.match(configured, /API Key: detected/)
  assert.match(configured, /API Key Type: development/)
  assert.match(configured, /Webhook Token: configured/)
  assert.doesNotMatch(configured, /never-print-this/)
})

test('root dotenv loading preserves inherited values and loads only the configured file', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'printhub-env-test-'))
  const envFile = join(directory, '.env')
  await writeFile(envFile, '\uFEFFXENDIT_SECRET_KEY="xnd_development_from-file"\nXENDIT_BASE_URL=https://api.xendit.co\nexport XENDIT_WEBHOOK_TOKEN=file-token\n')
  try {
    const env = { XENDIT_SECRET_KEY: 'xnd_development_from-process' }
    const sources = loadRootEnv({ env, path: envFile })
    assert.equal(env.XENDIT_SECRET_KEY, 'xnd_development_from-process')
    assert.equal(env.XENDIT_BASE_URL, 'https://api.xendit.co')
    assert.equal(env.XENDIT_WEBHOOK_TOKEN, 'file-token')
    assert.equal(sources.XENDIT_SECRET_KEY, 'process environment')
    assert.equal(sources.XENDIT_BASE_URL, '.env')
    assert.equal(sources.XENDIT_WEBHOOK_TOKEN, '.env')
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

test('checkout reports a clear configuration error when the API key is missing', async () => {
  const calls = []
  const app = await setup(async (...args) => {
    calls.push(args)
    throw new Error('Xendit should not be called without a configured key')
  }, { XENDIT_SECRET_KEY: '' })
  const order = await createOrder(app)
  const response = await startCheckout(app, order)
  assert.equal(response.status, 503)
  assert.match((await response.json()).error, /Set XENDIT_SECRET_KEY/)
  assert.equal(calls.length, 0)
})

test('existing SQLite orders migrate away from legacy checkout sessions without losing order data', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'printhub-migration-test-'))
  const dbPath = join(directory, 'legacy.sqlite')
  const legacyDb = new DatabaseSync(dbPath)
  legacyDb.exec(`
    CREATE TABLE orders (
      reference TEXT PRIMARY KEY, request_id TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL, contact_number TEXT NOT NULL, email TEXT NOT NULL DEFAULT '',
      service TEXT NOT NULL, paper_size TEXT NOT NULL, color TEXT NOT NULL,
      quantity INTEGER NOT NULL, instructions TEXT NOT NULL DEFAULT '', file_name TEXT NOT NULL,
      file_path TEXT NOT NULL, unit_price REAL NOT NULL, total REAL NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'Unpaid', status TEXT NOT NULL DEFAULT 'Pending Payment',
      checkout_session_id TEXT, checkout_url TEXT, payment_id TEXT, paid_at TEXT, created_at TEXT NOT NULL
    );
    INSERT INTO orders
      (reference, request_id, customer_name, contact_number, service, paper_size, color, quantity,
       file_name, file_path, unit_price, total, payment_status, status, checkout_session_id, checkout_url, created_at)
    VALUES
      ('PH-2026-LEGACY', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Test Customer', '09171234567',
       'Documents', 'A4', 'Black & White', 1, 'document.docx', 'old-file.docx', 5, 5,
       'Pending', 'Pending Payment', 'old-provider-session', 'https://old-checkout.example', '2026-01-01T00:00:00.000Z');
  `)
  legacyDb.close()

  const server = createPrintHubServer({
    env: {
      PAYMENT_ENVIRONMENT: 'test',
      XENDIT_SECRET_KEY: 'xnd_development_unit_test',
      XENDIT_WEBHOOK_TOKEN: 'webhook_test_token',
      APP_BASE_URL: 'http://localhost:5173',
    },
    dbPath,
    uploadsDir: join(directory, 'uploads'),
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  activeServers.push({ server, directory })
  const address = server.address()
  const result = await fetch(`http://127.0.0.1:${address.port}/api/payments/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:5173' },
    body: JSON.stringify({ reference: 'PH-2026-LEGACY', contactNumber: '09171234567' }),
  })
  const order = (await result.json()).order
  assert.equal(order.customerName, 'Test Customer')
  assert.equal(order.paymentStatus, 'Failed')
  assert.equal(order.status, 'Pending Payment')
})

test('server rejects modified totals and unauthorized order lookups', async () => {
  const app = await setup()
  const changedAmount = await app.json('/api/orders', 'POST', orderBody({ acceptedTotal: 0.01 }))
  assert.equal(changedAmount.status, 409)

  const order = await createOrder(app)
  const wrongContact = await app.json('/api/payments/status', 'POST', {
    reference: order.reference,
    contactNumber: '09170000000',
  })
  assert.equal(wrongContact.status, 404)

  const replay = await app.json('/api/orders', 'POST', orderBody({ contactNumber: '09170000000' }))
  assert.equal(replay.status, 409)
})

test('checkout creates one PHP GCash Payment Request and reuses it on duplicate submissions', async () => {
  const calls = []
  let created
  const app = await setup(async (url, init) => {
    const parsedUrl = new URL(url)
    calls.push({ url, path: parsedUrl.pathname, init })
    if (init.method === 'POST') {
      created = paymentRequest(JSON.parse(init.body).reference_id)
      return Response.json(created, { status: 201 })
    }
    return Response.json(created)
  })
  const order = await createOrder(app)
  const [first, second] = await Promise.all([startCheckout(app, order), startCheckout(app, order)])
  assert.deepEqual([first.status, second.status].sort(), [200, 201])
  assert.equal(calls.filter((call) => call.init.method === 'POST').length, 1)

  const createCall = calls.find((call) => call.init.method === 'POST')
  const payload = JSON.parse(createCall.init.body)
  assert.equal(new URL(calls[0].url).origin, 'https://api.xendit.co')
  assert.equal(createCall.path, '/v3/payment_requests')
  assert.equal(createCall.init.headers['api-version'], '2024-11-11')
  assert.equal(createCall.init.headers.Authorization, `Basic ${Buffer.from('xnd_development_unit_test:').toString('base64')}`)
  assert.equal(createCall.init.headers['idempotency-key'].length > 0, true)
  assert.equal(payload.reference_id, order.reference)
  assert.equal(payload.type, 'PAY')
  assert.equal(payload.country, 'PH')
  assert.equal(payload.currency, 'PHP')
  assert.equal(payload.request_amount, 5)
  assert.equal(payload.channel_code, 'GCASH')
  assert.equal(payload.channel_properties.success_return_url.includes(order.reference), true)
  assert.equal(payload.channel_properties.failure_return_url.includes('payment=cancelled'), true)
  for (const response of [first, second]) {
    assert.equal((await response.json()).checkoutUrl, 'https://checkout.xendit.co/web/redirect')
  }
})

test('checkout retries a terminal failed request with a new idempotency key', async () => {
  const createKeys = []
  const requests = new Map()
  const app = await setup(async (url, init) => {
    const path = new URL(url).pathname
    if (init.method === 'POST') {
      const request = paymentRequest(JSON.parse(init.body).reference_id, {
        id: `pr-${createKeys.length + 1}-12345678-1234-1234-123456789012`,
      })
      createKeys.push(init.headers['idempotency-key'])
      requests.set(request.payment_request_id, request)
      return Response.json(request, { status: 201 })
    }
    return Response.json(requests.get(path.split('/').pop()))
  })
  const order = await createOrder(app)
  const first = await startCheckout(app, order)
  assert.equal(first.status, 201)
  const initialId = [...requests.keys()][0]
  requests.get(initialId).status = 'FAILED'
  requests.get(initialId).actions = []

  const retry = await startCheckout(app, order)
  assert.equal(retry.status, 201)
  assert.equal(createKeys.length, 2)
  assert.notEqual(createKeys[0], createKeys[1])
})

test('webhook rejects invalid callback tokens and applies a verified payment exactly once', async () => {
  const calls = []
  let request
  const app = await setup(async (url) => {
    const path = new URL(url).pathname
    calls.push(path)
    if (path === '/v3/payment_requests') return Response.json(request, { status: 201 })
    if (path.startsWith('/v3/payments/')) return Response.json(paymentRecord(request.reference_id, request.payment_request_id))
    return Response.json(request)
  })
  const order = await createOrder(app)
  request = paymentRequest(order.reference)
  await startCheckout(app, order)
  const event = {
    id: 'evt-test-payment-capture',
    event: 'payment.capture',
    data: {
      payment_id: 'py-12345678-1234-1234-1234-123456789012',
      payment_request_id: request.payment_request_id,
    },
  }

  const invalid = await webhook(app, event, 'wrong-token')
  assert.equal(invalid.status, 401)
  assert.equal(calls.filter((path) => path.startsWith('/v3/payments/')).length, 0)

  const success = await webhook(app, event)
  assert.equal(success.status, 200)
  const duplicate = await webhook(app, event)
  assert.equal(duplicate.status, 200)
  assert.equal((await duplicate.json()).duplicate, true)
  assert.equal(calls.filter((path) => path.startsWith('/v3/payments/')).length, 1)

  const login = await app.json('/api/staff/login', 'POST', { email: 'staff@example.test', password: 'staff-test-password' })
  const cookie = login.headers.get('set-cookie').split(';')[0]
  const orders = await app.request('/api/orders', { headers: { Cookie: cookie } })
  const paidOrder = (await orders.json()).orders[0]
  assert.equal(paidOrder.paymentStatus, 'Paid')
  assert.equal(paidOrder.status, 'Paid')
  assert.equal(paidOrder.paymentReference, 'py-12345678-1234-1234-1234-123456789012')

  const processing = await app.json(`/api/orders/${encodeURIComponent(paidOrder.reference)}/status`, 'PATCH', {
    status: 'Processing',
  }, { Cookie: cookie })
  assert.equal(processing.status, 200)

  const tracked = await app.json('/api/orders/track', 'POST', {
    reference: paidOrder.reference,
    contactNumber: paidOrder.contactNumber,
  })
  assert.equal((await tracked.json()).order.status, 'Processing')
  const wrongContact = await app.json('/api/orders/track', 'POST', {
    reference: paidOrder.reference,
    contactNumber: '09170000000',
  })
  assert.equal(wrongContact.status, 404)
})

test('status refresh verifies success and leaves abandoned checkout pending', async () => {
  let request
  const app = await setup(async (url) => {
    const path = new URL(url).pathname
    if (path === '/v3/payment_requests') return Response.json(request, { status: 201 })
    if (path.startsWith('/v3/payment_requests/')) return Response.json(request)
    throw new Error(`Unexpected API path ${path}`)
  })
  const order = await createOrder(app)
  request = paymentRequest(order.reference)
  await startCheckout(app, order)

  const abandoned = await app.json('/api/payments/status', 'POST', {
    reference: order.reference,
    contactNumber: order.contactNumber,
  })
  assert.equal((await abandoned.json()).order.paymentStatus, 'Pending')

  request.status = 'SUCCEEDED'
  request.latest_payment_id = 'py-verified-by-status'
  request.actions = []
  const returned = await app.json('/api/payments/status', 'POST', {
    reference: order.reference,
    contactNumber: order.contactNumber,
  })
  const paidOrder = (await returned.json()).order
  assert.equal(paidOrder.paymentStatus, 'Paid')
  assert.equal(paidOrder.paymentReference, 'py-verified-by-status')

  const refreshed = await app.json('/api/payments/status', 'POST', {
    reference: order.reference,
    contactNumber: order.contactNumber,
  })
  assert.equal((await refreshed.json()).order.paymentStatus, 'Paid')
})

test('server failure during payment confirmation leaves order unpaid and reports an error', async () => {
  let request
  let failStatusCheck = false
  const app = await setup(async (url, init) => {
    const path = new URL(url).pathname
    if (path === '/v3/payment_requests' && init.method === 'POST') return Response.json(request, { status: 201 })
    if (path.startsWith('/v3/payment_requests/')) {
      if (failStatusCheck) throw new Error('provider unavailable')
      return Response.json(request)
    }
    throw new Error(`Unexpected API path ${path}`)
  })
  const order = await createOrder(app)
  request = paymentRequest(order.reference)
  await startCheckout(app, order)
  failStatusCheck = true
  const response = await app.json('/api/payments/status', 'POST', {
    reference: order.reference,
    contactNumber: order.contactNumber,
  })
  assert.equal(response.status, 502)
  assert.match((await response.json()).error, /Unable to reach Xendit/)

  failStatusCheck = false
  const stillPending = await app.json('/api/payments/status', 'POST', {
    reference: order.reference,
    contactNumber: order.contactNumber,
  })
  assert.equal((await stillPending.json()).order.paymentStatus, 'Pending')
})

test('payment status mapping handles failed, expired, and cancelled requests', async () => {
  const requests = new Map()
  const app = await setup(async (url, init) => {
    const path = new URL(url).pathname
    if (path === '/v3/payment_requests' && init.method === 'POST') {
      const payment = paymentRequest(JSON.parse(init.body).reference_id, {
        id: `pr-status-${requests.size}-123456789012345678`,
      })
      requests.set(payment.payment_request_id, payment)
      return Response.json(payment, { status: 201 })
    }
    if (path.startsWith('/v3/payment_requests/')) return Response.json(requests.get(path.split('/').pop()))
    throw new Error(`Unexpected API path ${path}`)
  })

  for (const [status, expected] of [['FAILED', 'Failed'], ['EXPIRED', 'Expired'], ['CANCELED', 'Cancelled']]) {
    const order = await createOrder(app, { requestId: `${Math.random().toString(16).slice(2, 10)}-55f8-45e1-a511-2bb66c3b699d` })
    const checkout = await app.json('/api/payments/checkout', 'POST', {
      reference: order.reference,
      contactNumber: order.contactNumber,
    })
    assert.equal(checkout.status, 201)
    const payment = requests.get(order.paymentReference)
      ?? [...requests.values()].find((item) => item.reference_id === order.reference)
    payment.status = status
    payment.actions = []
    const response = await app.json('/api/payments/status', 'POST', {
      reference: order.reference,
      contactNumber: order.contactNumber,
    })
    assert.equal((await response.json()).order.paymentStatus, expected)
  }
})

test('payment and expiry webhooks verify the provider status before processing', async () => {
  const requests = new Map()
  const payments = new Map()
  const app = await setup(async (url, init) => {
    const path = new URL(url).pathname
    if (path === '/v3/payment_requests' && init.method === 'POST') {
      const payment = paymentRequest(JSON.parse(init.body).reference_id, {
        id: `pr-webhook-${requests.size}-123456789012345678`,
      })
      requests.set(payment.payment_request_id, payment)
      return Response.json(payment, { status: 201 })
    }
    if (path.startsWith('/v3/payments/')) return Response.json(payments.get(path.split('/').pop()))
    if (path.startsWith('/v3/payment_requests/')) return Response.json(requests.get(path.split('/').pop()))
    throw new Error(`Unexpected API path ${path}`)
  })

  const failedOrder = await createOrder(app)
  await startCheckout(app, failedOrder)
  const failedRequest = [...requests.values()].find((item) => item.reference_id === failedOrder.reference)
  failedRequest.status = 'FAILED'
  const failedPayment = paymentRecord(failedOrder.reference, failedRequest.payment_request_id, 'FAILED')
  payments.set(failedPayment.payment_id, failedPayment)
  const failed = await webhook(app, {
    id: 'evt-payment-failure',
    event: 'payment.failure',
    data: { payment_id: failedPayment.payment_id, payment_request_id: failedRequest.payment_request_id },
  })
  assert.equal(failed.status, 200)

  const expiredOrder = await createOrder(app, { requestId: '11111111-55f8-45e1-a511-2bb66c3b699d' })
  await startCheckout(app, expiredOrder)
  const expiredRequest = [...requests.values()].find((item) => item.reference_id === expiredOrder.reference)
  expiredRequest.status = 'EXPIRED'
  expiredRequest.actions = []
  const expired = await webhook(app, {
    id: 'evt-payment-expiry',
    event: 'payment_request.expiry',
    data: { payment_request_id: expiredRequest.payment_request_id },
  })
  assert.equal(expired.status, 200)

  const failedStatus = await app.json('/api/payments/status', 'POST', {
    reference: failedOrder.reference,
    contactNumber: failedOrder.contactNumber,
  })
  const expiredStatus = await app.json('/api/payments/status', 'POST', {
    reference: expiredOrder.reference,
    contactNumber: expiredOrder.contactNumber,
  })
  assert.equal((await failedStatus.json()).order.paymentStatus, 'Failed')
  assert.equal((await expiredStatus.json()).order.paymentStatus, 'Expired')
})
