import { readFileSync, writeFileSync } from 'node:fs'

const path = 'src/App.tsx'
let content = readFileSync(path, 'utf8')
const eol = content.includes('\r\n') ? '\r\n' : '\n'
const nl = (s) => s.split('\n').join(eol)

function replaceOnce(oldText, newText) {
  const o = nl(oldText)
  const n = nl(newText)
  const count = content.split(o).length - 1
  if (count !== 1) {
    throw new Error('Expected exactly 1 match, found ' + count + ' for: ' + JSON.stringify(o.slice(0, 60)))
  }
  content = content.split(o).join(n)
}

// R5: continueOrder step 2 file validation
replaceOnce(
  `    } else if (orderStep === 2) {
      if (isReadingFile) { setFormError('Wait for the PDF page count to finish reading.'); return }
      if (!uploadedFile) { setFormError('Upload a file to continue.'); return }
      setOrderStep(3)
    }`,
  `    } else if (orderStep === 2) {
      if (isReadingFile) { setFormError('Wait for the PDF page count to finish reading.'); return }
      if (!uploadedFile) {
        setFormSubmitted(true)
        setFieldErrors((previous) => ({ ...previous, file: 'Upload a file to continue.' }))
        fileInput.current?.focus({ preventScroll: true })
        fileInput.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        return
      }
      setOrderStep(3)
    }`
)

// R6: submitOrder field validation
replaceOnce(
  `  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (orderSubmitting) return
    const detailError = validateOrderDetails()
    if (detailError) {
      setFormError(detailError)
      return
    }
    if (!acceptedPrice || unitPrice === null || !uploadedFile) {
      setFormError('Review the final price and accept it before submitting.')
      return
    }`,
  `  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (orderSubmitting) return
    const errors = validateOrderFields()
    setFieldErrors(errors)
    setFormSubmitted(true)
    const first = firstInvalidField(errors)
    if (first) {
      focusFirstInvalid(errors)
      return
    }
    if (!acceptedPrice || !uploadedFile) {
      setFormError(!acceptedPrice ? 'Review the final price and accept it before submitting.' : 'Upload a file to continue.')
      return
    }`
)

// R7: startOrder resets validation state
replaceOnce(
  `  function startOrder() {
    setForm(initialForm)
    setOrderRequestId(crypto.randomUUID())
    setUploadedFile(null)
    setAutomaticPageCount(false)
    setOrderStep(1)
    setAcceptedPrice(false)
    setFormError('')
    navigate('order')
  }`,
  `  function startOrder() {
    setForm(initialForm)
    setOrderRequestId(crypto.randomUUID())
    setUploadedFile(null)
    setAutomaticPageCount(false)
    setOrderStep(1)
    setAcceptedPrice(false)
    setFormError('')
    setFieldErrors({})
    setFormSubmitted(false)
    navigate('order')
  }`
)

// R8: OrderPage usage gets ref and validation props
replaceOnce(
  `    return <OrderPage navigate={navigate} form={form} setForm={setForm} orderStep={orderStep} setOrderStep={setOrderStep} total={total} unitPrice={unitPrice} pricing={pricing} uploadedFile={uploadedFile} setUploadedFile={setUploadedFile} automaticPageCount={automaticPageCount} setAutomaticPageCount={setAutomaticPageCount} formError={formError} setFormError={setFormError} acceptedPrice={acceptedPrice} setAcceptedPrice={setAcceptedPrice} isReadingFile={isReadingFile} fileInput={fileInput} handleFile={handleFile} handleFileDrop={handleFileDrop} continueOrder={continueOrder} orderSubmitting={orderSubmitting} checkoutLoading={checkoutLoading} submitOrder={submitOrder} />`,
  `    return <OrderPage ref={orderPageRef} navigate={navigate} form={form} setForm={setForm} orderStep={orderStep} setOrderStep={setOrderStep} total={total} unitPrice={unitPrice} pricing={pricing} uploadedFile={uploadedFile} setUploadedFile={setUploadedFile} automaticPageCount={automaticPageCount} setAutomaticPageCount={setAutomaticPageCount} formError={formError} setFormError={setFormError} acceptedPrice={acceptedPrice} setAcceptedPrice={setAcceptedPrice} isReadingFile={isReadingFile} fileInput={fileInput} handleFile={handleFile} handleFileDrop={handleFileDrop} continueOrder={continueOrder} orderSubmitting={orderSubmitting} checkoutLoading={checkoutLoading} submitOrder={submitOrder} fieldErrors={fieldErrors} submitted={formSubmitted} onFieldErrorChange={onFieldErrorChange} onFieldTouched={onFieldTouched} />`
)

writeFileSync(path, content, 'utf8')
console.log('patch-app-2 applied OK')
