import { readFileSync, writeFileSync } from 'node:fs'

const path = 'src/pages/OrderPage.tsx'
let content = readFileSync(path, 'utf8')

function replaceOnce(oldText, newText) {
  const count = content.split(oldText).length - 1
  if (count !== 1) {
    throw new Error(`Expected exactly 1 match, found ${count} for: ${JSON.stringify(oldText.slice(0, 60))}`)
  }
  content = content.split(oldText).join(newText)
}

// R1: imports
replaceOnce(
  `import type { ChangeEvent, Dispatch, DragEvent, FormEventHandler, RefObject, SetStateAction } from 'react'\nimport { Icon } from '../components/Icon'`,
  `import type {\n  ChangeEvent,\n  Dispatch,\n  DragEvent,\n  FocusEvent,\n  FormEventHandler,\n  RefObject,\n  SetStateAction,\n} from 'react'\nimport { forwardRef, useCallback, useImperativeHandle, useRef, useState } from 'react'\nimport { Icon } from '../components/Icon'`
)

// R2: OrderPageHandle type
replaceOnce(
  `type OrderPageProps = {`,
  `type OrderPageHandle = {\n  focusField: (field: string) => void\n}\n\ntype OrderPageProps = {`
)

// R3: props additions
replaceOnce(
  `  checkoutLoading: boolean\n  submitOrder: FormEventHandler<HTMLFormElement>\n}`,
  `  checkoutLoading: boolean\n  submitOrder: FormEventHandler<HTMLFormElement>\n  fieldErrors: Record<string, string>\n  submitted: boolean\n  onFieldErrorChange: (field: string, error: string) => void\n  onFieldTouched: (field: string) => void\n}`
)

// R4: signature + helpers
replaceOnce(
  `export function OrderPage({ navigate, form, setForm, orderStep, setOrderStep, total, unitPrice, pricing, uploadedFile, setUploadedFile, automaticPageCount, setAutomaticPageCount, formError, setFormError, acceptedPrice, setAcceptedPrice, isReadingFile, fileInput, handleFile, handleFileDrop, continueOrder, orderSubmitting, checkoutLoading, submitOrder }: OrderPageProps) {    const steps = ['Print details', 'Add your file', 'Price summary', 'Review & confirm']\n    const subtotal = total ?? 0`,
  `export const OrderPage = forwardRef<OrderPageHandle, OrderPageProps>(function OrderPage({\n  navigate,\n  form,\n  setForm,\n  orderStep,\n  setOrderStep,\n  total,\n  unitPrice,\n  pricing,\n  uploadedFile,\n  setUploadedFile,\n  automaticPageCount,\n  setAutomaticPageCount,\n  formError,\n  setFormError,\n  acceptedPrice,\n  setAcceptedPrice,\n  isReadingFile,\n  fileInput,\n  handleFile,\n  handleFileDrop,\n  continueOrder,\n  orderSubmitting,\n  checkoutLoading,\n  submitOrder,\n  fieldErrors,\n  submitted,\n  onFieldErrorChange,\n  onFieldTouched,\n}: OrderPageProps, ref) {\n  const steps = ['Print details', 'Add your file', 'Price summary', 'Review & confirm']\n  const subtotal = total ?? 0\n\n  const [touched, setTouched] = useState<Record<string, boolean>>({})\n  const fieldRefs = useRef<Record<string, HTMLElement>>({})\n\n  useImperativeHandle(ref, () => ({\n    focusField: (field: string) => {\n      const input = fieldRefs.current[field]\n      if (input) {\n        input.focus({ preventScroll: true })\n        input.scrollIntoView({ behavior: 'smooth', block: 'center' })\n      }\n    },\n  }))\n\n  const errorFor = useCallback(\n    (field: string) => {\n      const error = fieldErrors[field]\n      if (!error) return undefined\n      return submitted || touched[field] ? error : undefined\n    },\n    [fieldErrors, submitted, touched],\n  )\n\n  const markTouched = useCallback(\n    (field: string) => {\n      setTouched((previous) => ({ ...previous, [field]: true }))\n      onFieldTouched(field)\n    },\n    [onFieldTouched],\n  )\n\n  const clearFieldError = useCallback(\n    (field: string) => {\n      onFieldErrorChange(field, '')\n    },\n    [onFieldErrorChange],\n  )`
)

// R5: name field
replaceOnce(
  `<Field label="Your name" required><input className="input" autoComplete="name" value={form.customerName} onChange={(event) => setForm({ ...form, customerName: event.target.value })} placeholder="e.g. Micah Casile" /></Field>`,
  `<Field label="Your name" required error={errorFor('customerName')} errorId="error-customerName"><input className="input" autoComplete="name" ref={(element) => { fieldRefs.current.customerName = element as HTMLElement }} aria-invalid={Boolean(errorFor('customerName'))} aria-describedby={errorFor('customerName') ? 'error-customerName' : undefined} value={form.customerName} onChange={(event) => { clearFieldError('customerName'); setForm({ ...form, customerName: event.target.value }) }} onBlur={() => markTouched('customerName')} placeholder="e.g. Micah Casile" /></Field>`
)

// R6: contact field
replaceOnce(
  `<Field label="Contact number" required hint="We'll use this to verify and track your order."><input className="input" autoComplete="tel" inputMode="tel" value={form.contactNumber} onChange={(event) => setForm({ ...form, contactNumber: event.target.value })} placeholder="e.g. 0917 123 4567" /></Field>`,
  `<Field label="Contact number" required hint="We'll use this to verify and track your order." error={errorFor('contactNumber')} errorId="error-contactNumber"><input className="input" autoComplete="tel" inputMode="tel" ref={(element) => { fieldRefs.current.contactNumber = element as HTMLElement }} aria-invalid={Boolean(errorFor('contactNumber'))} aria-describedby={errorFor('contactNumber') ? 'error-contactNumber' : undefined} value={form.contactNumber} onChange={(event) => { clearFieldError('contactNumber'); setForm({ ...form, contactNumber: event.target.value }) }} onBlur={() => markTouched('contactNumber')} placeholder="e.g. 0917 123 4567" /></Field>`
)

writeFileSync(path, content, 'utf8')
console.log('patch-1 applied OK')
