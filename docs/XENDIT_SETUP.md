# Xendit GCash TEST mode setup

PrintHub creates one-time GCash payment requests using Xendit's Payments API v3. The application accepts test-mode API keys only. A browser redirect is not proof of payment: the API verifies Xendit's payment request or payment before updating an order to Paid.

## 1. Create a test account and enable GCash

1. Create or sign in to a business account at [Xendit](https://dashboard.xendit.co/).
2. Use **Test Mode** in the dashboard while configuring and testing this application.
3. Complete the account setup required for test payments and check that the GCash payment channel is available for your account.
4. Review Xendit's [GCash payment method details](https://docs.xendit.co/docs/gcash.md). The Payments API v3 channel code is `GCASH`; it supports PHP, country `PH`, and customer redirection.

Channel availability depends on your Xendit account and business verification. If GCash is unavailable or not activated, ask Xendit to enable it; this application does not replace it with a mock payment method.

## 2. Create a restricted test API key

1. In the Xendit dashboard, open **Settings → API Keys**.
2. Generate a secret key while in Test Mode.
3. Grant only the **Money-in products: Write** permission required to create and retrieve Payment Requests and Payments. Do not grant Money-out, Transfers, or Balance permissions.
4. Store the key in the server environment. Do not place it in frontend variables or source control. Xendit documents API key management in its [API keys guide](https://docs.xendit.co/docs/api-keys.md).

## 3. Configure the application

Copy `.env.example` to `.env` and set your values:

```dotenv
PAYMENT_ENVIRONMENT=test
XENDIT_SECRET_KEY=xnd_development_your_test_secret_key
XENDIT_WEBHOOK_TOKEN=your_test_callback_token
XENDIT_BASE_URL=https://api.xendit.co
APP_BASE_URL=http://localhost:5173
API_PORT=3001
ADMIN_EMAIL=owner@example.test
ADMIN_PASSWORD=use-a-unique-local-password
STAFF_EMAIL=staff@example.test
STAFF_PASSWORD=use-another-unique-local-password
```

`.env` is ignored by Git. Xendit dashboard Test Mode keys beginning with `xnd_development_` are accepted; the legacy `xnd_development-` form is also accepted. Production keys are rejected. `XENDIT_BASE_URL` must be `https://api.xendit.co`; requests are made only by the backend and use the Payments API `2024-11-11` version. Missing test keys leave order management available but disable checkout and payment verification.

When updating an existing local `.env`, remove the old gateway entries and replace them with the Xendit values above. Existing local credentials are not modified or committed by this migration. On startup, the SQLite schema migrates old checkout references: paid historical orders remain paid, while any outstanding old-provider checkout is detached and marked failed so it cannot be mistaken for an Xendit payment.

Run the app with Node.js 24 or later:

```sh
npm install
npm run dev
```

The API listens on port 3001 and Vite proxies `/api` requests. To receive dashboard webhooks locally, expose port 3001 over HTTPS with a trusted tunnel, then use its public HTTPS URL as the callback URL. For deployment, configure `APP_BASE_URL` to the exact public frontend origin and use HTTPS.

## 4. Configure callbacks

In the Xendit dashboard, open **Settings → Developers → Webhooks/Callbacks** and set the Payments API callback URL to:

```text
https://YOUR_PUBLIC_TEST_HOST/api/payments/webhook
```

Subscribe to these Payments API events:

- `payment.capture`
- `payment.failure`
- `payment_request.expiry`

Copy the callback verification token into `XENDIT_WEBHOOK_TOKEN`. The API compares it to Xendit's `x-callback-token` header using a timing-safe comparison. Keep this value private. The server then verifies the payment or request with Xendit and matches its reference, amount, PHP currency, country, channel, and status before updating the order. Repeated notifications are handled idempotently.

## 5. Run checks and test payments

Run the automated checks:

```sh
npm run test:api
npm run build
npm run lint
```

The API tests exercise successful, failed, expired, cancelled, duplicate-request, duplicate-webhook, invalid-token, refresh, return-without-payment, and unavailable-provider cases using controlled HTTP responses. These tests are not actual GCash transactions.

For an actual test-mode GCash flow, create an order in PrintHub, choose **Pay with GCash**, and follow the test payment instructions displayed by Xendit. Use Xendit's current [GCash documentation](https://docs.xendit.co/docs/gcash.md) and Test Mode dashboard instructions; test credentials and supported simulation behavior are managed by Xendit and can change. Do not claim a simulated test payment is a real GCash transaction. Confirm the result in the Xendit Test Mode dashboard and in PrintHub's server-verified payment status.

Customers returning or refreshing the result page do not confirm payment. A pending result can be checked again through the order's status page; if the API is temporarily unavailable, the order stays unpaid until a subsequent server-side check or webhook is processed.

## 6. Live Mode safety

This code intentionally rejects live-mode keys and does not process live payments. Do not switch `PAYMENT_ENVIRONMENT`, replace the key, or send live transactions with this build. A separately reviewed change would be required to support Live Mode. Before that change is authorized, complete Test Mode verification, review the live API key's minimum permissions, configure the separate Live Mode callback token and HTTPS URLs, and obtain explicit business approval. Never reuse or copy a test key as a live key.

## API reference

- [Payments API v3 overview](https://docs.xendit.co/docs/payments-via-api-overview.md)
- [Create Payment Request](https://docs.xendit.co/v1-api/apidocs/create-payment-request)
- [Get Payment Request](https://docs.xendit.co/v1-api/apidocs/get-payment-request)
- [Get Payment](https://docs.xendit.co/v1-api/apidocs/get-payment)
- [Payments API webhooks](https://docs.xendit.co/docs/payments-api-webhooks.md)
- [Handling webhooks](https://docs.xendit.co/docs/handling-webhooks.md)
