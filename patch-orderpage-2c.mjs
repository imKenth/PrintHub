import { readFileSync, writeFileSync } from 'node:fs'

const path = 'src/pages/OrderPage.tsx'
let content = readFileSync(path, 'utf8')

function replaceOnce(oldText, newText) {
  const count = content.split(oldText).length - 1
  if (count !== 1) {
    throw new Error('Expected exactly 1 match, found ' + count + ' for: ' + JSON.stringify(oldText.slice(0, 60)))
  }
  content = content.split(oldText).join(newText)
}

// R12b: instructions textarea (self-closing)
replaceOnce(
  '<textarea className="input textarea" rows={3} value={form.instructions} onChange={(event) => setForm({ ...form, instructions: event.target.value })} placeholder="Anything else we should know?" />',
  '<textarea className="input textarea" rows={3} ref={(element) => { fieldRefs.current.instructions = element as HTMLElement }} aria-invalid={Boolean(errorFor(\'instructions\'))} aria-describedby={errorFor(\'instructions\') ? \'error-instructions\' : undefined} value={form.instructions} onChange={(event) => { clearFieldError(\'instructions\'); setForm({ ...form, instructions: event.target.value }) }} onBlur={() => markTouched(\'instructions\')} placeholder="Anything else we should know?" />'
)

// R13: document page count input
replaceOnce(
  '<input className="input" type="number" min="1" max={MAX_ORDER_QUANTITY} value={form.quantity} onChange={(event) => setForm((previous) => ({ ...previous, quantity: Number(event.target.value) }))} />',
  '<input className="input" type="number" min="1" max={MAX_ORDER_QUANTITY} ref={(element) => { fieldRefs.current.quantity = element as HTMLElement }} aria-invalid={Boolean(errorFor(\'quantity\'))} aria-describedby={errorFor(\'quantity\') ? \'error-quantity\' : undefined} value={form.quantity} onChange={(event) => { clearFieldError(\'quantity\'); setForm((previous) => ({ ...previous, quantity: Number(event.target.value) }))} } onBlur={() => markTouched(\'quantity\')} />'
)

// R14: file error display below upload zone
replaceOnce(
  '<div className="privacy-note"><Icon name="lock" size={17} /><p>Your file is uploaded to the PrintHub server and is only available to authorized staff.</p></div>',
  '{fieldErrors.file && <p className="field-error" role="alert">{fieldErrors.file}</p>}\n                <div className="privacy-note"><Icon name="lock" size={17} /><p>Your file is uploaded to the PrintHub server and is only available to authorized staff.</p></div>'
)

// R15: close forwardRef call
replaceOnce(
  '    )\n\n}\n',
  '    )\n})\n'
)

writeFileSync(path, content, 'utf8')
console.log('patch-2c applied OK')
