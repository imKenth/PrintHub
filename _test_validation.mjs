import { validateOrderForm, validCustomerName, validContactNumber, validEmailAddress, validQuantity, validFileSelection } from './src/utils/validation.ts'

let passed = 0
let failed = 0

function test(name, fn) {
  try {
    fn()
    passed++
    console.log(`✓ ${name}`)
  } catch (e) {
    failed++
    console.log(`✗ ${name}: ${e.message}`)
  }
}

function assert(condition, msg) {
  if (!condition) throw new Error(msg)
}

// === Customer Name Tests ===
test('validCustomerName - empty string', () => { assert(validCustomerName('') === false, '') })
test('validCustomerName - whitespace only', () => { assert(validCustomerName('   ') === false, '') })
test('validCustomerName - numbers only', () => { assert(validCustomerName('123456') === false, '') })
test('validCustomerName - valid two words', () => { assert(validCustomerName('John Doe') === true, '') })
test('validCustomerName - single char', () => { assert(validCustomerName('A') === false, '') }) // MIN_NAME_LENGTH = 2
test('validCustomerName - with hyphen', () => { assert(validCustomerName('Maria-Soto') === true, '') })
test('validCustomerName - with apostrophe', () => { assert(validCustomerName('O\'Connor') === true, '') })

// === Contact Number Tests ===
test('validContactNumber - too short (3 digits)', () => { assert(validContactNumber('123') === false, '') })
test('validContactNumber - too long (20 digits)', () => { assert(validContactNumber('12345678901234567890') === false, '') })
test('validContactNumber - valid 11 digits', () => { assert(validContactNumber('09171234567') === true, '') })
test('validContactNumber - with spaces still valid', () => { assert(validContactNumber('0917 123 4567') === true, '') })
test('validContactNumber - with dash', () => { assert(validContactNumber('0917-123-4567') === true, '') })

// === Email Tests ===
test('validEmailAddress - valid format', () => { assert(validEmailAddress('user@example.com') === true, '') })
test('validEmailAddress - invalid format', () => { assert(validEmailAddress('not-an-email') === false, '') })
test('validEmailAddress - empty is ok (optional)', () => { assert(validEmailAddress('') === true, '') })

// === Quantity Tests ===
test('validQuantity - 0', () => { assert(validQuantity(0) === false, '') })
test('validQuantity - negative', () => { assert(validQuantity(-5) === false, '') })
test('validQuantity - 501', () => { assert(validQuantity(501) === false, '') })
test('validQuantity - 500', () => { assert(validQuantity(500) === true, '') })
test('validQuantity - 1', () => { assert(validQuantity(1) === true, '') })
test('validQuantity - 250', () => { assert(validQuantity(250) === true, '') })

// === File Selection Tests ===
test('validFileSelection - no file', () => { const r = validFileSelection(null, { accepted: ['.pdf'], maxSize: 10*1024*1024 }); assert(r.valid === false && r.error === 'Choose a file to upload.', '') })
test('validFileSelection - unsupported extension', () => { const r = validFileSelection({ name: 'test.txt', size: 1024 }, { accepted: ['.pdf'], maxSize: 10*1024*1024 }); assert(r.valid === false && r.error.includes('not supported'), '') })
test('validFileSelection - oversized file', () => { const r = validFileSelection({ name: 'big.pdf', size: 11*1024*1024 }, { accepted: ['.pdf'], maxSize: 10*1024*1024 }); assert(r.valid === false && r.error.includes('too large'), '') })
test('validFileSelection - valid PDF', () => { const r = validFileSelection({ name: 'design.pdf', size: 5*1024*1024 }, { accepted: ['.pdf'], maxSize: 10*1024*1024 }); assert(r.valid === true, '') })

// === validateOrderForm Tests ===
test('validateOrderForm - all valid with unitPrice', () => {
  const errors = validateOrderForm({ customerName: 'Test User', contactNumber: '09171234567', email: 'test@test.com', service: 'Documents', paperSize: 'A4', color: 'Black & White', quantity: 5, instructions: '' }, 5)
  assert(Object.keys(errors).length === 0, 'Expected no errors')
})

test('validateOrderForm - missing customerName', () => {
  const errors = validateOrderForm({ customerName: '', contactNumber: '09171234567', email: '', service: 'Documents', paperSize: 'A4', color: 'Black & White', quantity: 5, instructions: '' }, 5)
  assert(errors.customerName === 'Full name is required.', '')
})

test('validateOrderForm - invalid contact number', () => {
  const errors = validateOrderForm({ customerName: 'Test', contactNumber: '123', email: '', service: 'Documents', paperSize: 'A4', color: 'Black & White', quantity: 5, instructions: '' }, 5)
  assert(errors.contactNumber === 'Enter a valid contact number (7 to 15 digits).', '')
})

test('validateOrderForm - invalid quantity', () => {
  const errors = validateOrderForm({ customerName: 'Test', contactNumber: '09171234567', email: '', service: 'Documents', paperSize: 'A4', color: 'Black & White', quantity: 0, instructions: '' }, 5)
  assert(errors.quantity === 'Quantity must be between 1 and 500.', '')
})

test('validateOrderForm - unavailable service', () => {
  const errors = validateOrderForm({ customerName: 'Test', contactNumber: '09171234567', email: '', service: 'Invalid', paperSize: 'A4', color: 'Black & White', quantity: 5, instructions: '' }, null)
  assert(errors.service === 'This printing option is currently unavailable. Choose another print specification.', '')
})

console.log(`\n${passed} passed, ${failed} failed`)
