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

// R1: import validation helper and OrderPageHandle type
replaceOnce(
  `import { initialForm, MAX_ORDER_QUANTITY, protectedPages, adminPages, landingSections, publicPages, type OrderForm, type Page } from './types/app'`,
  `import { initialForm, MAX_ORDER_QUANTITY, protectedPages, adminPages, landingSections, publicPages, type OrderForm, type Page } from './types/app'\nimport { validateOrderForm } from './utils/validation'`
)
replaceOnce(
  `import { OrderPage } from './pages/OrderPage'`,
  `import { OrderPage, type OrderPageHandle } from './pages/OrderPage'`
)

// R2: form submission state and order page ref
replaceOnce(
  `  const [formError, setFormError] = useState('')`,
  `  const [formError, setFormError] = useState('')\n  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})\n  const [formSubmitted, setFormSubmitted] = useState(false)\n  const orderPageRef = useRef<OrderPageHandle | null>(null)`
)

// R3: field-level validation helpers replacing validateOrderDetails
replaceOnce(
  `  function validateOrderDetails() {
    if (!form.customerName.trim()) return 'Enter the name for this order.'
    const digits = form.contactNumber.replace(/\\D/g, '')
    if (digits.length < 7 || digits.length > 15) return 'Enter a valid contact number (7–15 digits).'
    if (form.email && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(form.email)) return 'Enter a valid email address.'
    if (!form.quantity || form.quantity < 1 || form.quantity > MAX_ORDER_QUANTITY) return \`Quantity must be between 1 and \${MAX_ORDER_QUANTITY}.\`
    if (unitPrice === null) return 'This option is currently unavailable. Choose another print specification.'
    return ''
  }`,
  `  function validateOrderFields(): Record<string, string> {
    return validateOrderForm(form, unitPrice)
  }

  function firstInvalidField(errors: Record<string, string>): string | undefined {
    const priority: string[] = [
      'customerName',
      'contactNumber',
      'email',
      'service',
      'paperSize',
      'color',
      'quantity',
      'file',
      'instructions',
    ]
    for (const field of priority) {
      if (errors[field]) return field
    }
    return undefined
  }

  function focusFirstInvalid(errors: Record<string, string>) {
    const field = firstInvalidField(errors)
    if (!field) return
    if (field === 'file') {
      fileInput.current?.focus({ preventScroll: true })
      fileInput.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    } else {
      orderPageRef.current?.focusField(field)
    }
  }

  const onFieldErrorChange = (field: string, error: string) => {
    setFieldErrors((previous) => {
      const next = { ...previous }
      if (error) next[field] = error
      else delete next[field]
      return next
    })
  }

  const onFieldTouched = () => {}`
)

// R4: continueOrder step 1 field validation
replaceOnce(
  `  function continueOrder() {
    setFormError('')
    if (orderStep === 1) {
      const error = validateOrderDetails()
      if (error) { setFormError(error); return }
      setOrderStep(2)
    }`,
  `  function continueOrder() {
    setFormError('')
    if (orderStep === 1) {
      const errors = validateOrderFields()
      setFieldErrors(errors)
      setFormSubmitted(true)
      const first = firstInvalidField(errors)
      if (first) { focusFirstInvalid(errors); return }
      setOrderStep(2)
    }`
)

writeFileSync(path, content, 'utf8')
console.log('patch-app-1 applied OK')
