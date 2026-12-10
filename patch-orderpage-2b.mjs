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

// R10a: color field error attribute
replaceOnce(
  '<Field label="Print color" required><div className="choice-row">',
  '<Field label="Print color" required error={errorFor(\'color\')} errorId="error-color"><div className="choice-row">'
)

// R10b: color button ref + class invalid
replaceOnce(
  'type="button" className={',
  'type="button" ref={(element) => { if (color === \'Black & White\') fieldRefs.current.color = element as HTMLElement }} className={'
)

// R10c: color button onClick + aria
replaceOnce(
  'onClick={() => setForm({ ...form, color })}>{color === \'Color\' ? <Icon name="palette" size={17} /> : <Icon name="document" size={17} />}{color}</button>',
  'onClick={() => { clearFieldError(\'color\'); setForm({ ...form, color }) }} onBlur={() => markTouched(\'color\')} aria-invalid={Boolean(errorFor(\'color\'))} aria-describedby={errorFor(\'color\') ? \'error-color\' : undefined}>{color === \'Color\' ? <Icon name="palette" size={17} /> : <Icon name="document" size={17} />}{color}</button>'
)

// R11: quantity field
replaceOnce(
  '{form.service !== \'Documents\' && <Field label="Quantity" required hint="Number of copies."><div className="quantity-control"><button aria-label="Decrease quantity" disabled={form.quantity <= 1} onClick={() => setForm({ ...form, quantity: Math.max(1, form.quantity - 1) })}><Icon name="minus" size={16} /></button><input aria-label="Quantity" type="number" min="1" max={MAX_ORDER_QUANTITY} value={form.quantity} onChange={(event) => setForm({ ...form, quantity: Number(event.target.value) })} /><button aria-label="Increase quantity" disabled={form.quantity >= MAX_ORDER_QUANTITY} onClick={() => setForm({ ...form, quantity: Math.min(MAX_ORDER_QUANTITY, form.quantity + 1) })}><Icon name="plus" size={16} /></button></div></Field>}',
  '{form.service !== \'Documents\' && <Field label="Quantity" required hint="Number of copies." error={errorFor(\'quantity\')} errorId="error-quantity"><div className="quantity-control"><button aria-label="Decrease quantity" disabled={form.quantity <= 1} onClick={() => { clearFieldError(\'quantity\'); setForm({ ...form, quantity: Math.max(1, form.quantity - 1) }) }}><Icon name="minus" size={16} /></button><input aria-label="Quantity" type="number" min="1" max={MAX_ORDER_QUANTITY} ref={(element) => { fieldRefs.current.quantity = element as HTMLElement }} aria-invalid={Boolean(errorFor(\'quantity\'))} aria-describedby={errorFor(\'quantity\') ? \'error-quantity\' : undefined} value={form.quantity} onChange={(event) => { clearFieldError(\'quantity\'); setForm({ ...form, quantity: Number(event.target.value) }) }} onBlur={() => markTouched(\'quantity\')} /><button aria-label="Increase quantity" disabled={form.quantity >= MAX_ORDER_QUANTITY} onClick={() => { clearFieldError(\'quantity\'); setForm({ ...form, quantity: Math.min(MAX_ORDER_QUANTITY, form.quantity + 1) }) }}><Icon name="plus" size={16} /></button></div></Field>}'
)

// R12a: instructions field error attribute
replaceOnce(
  '<Field label="Additional instructions" hint="',
  '<Field label="Additional instructions" error={errorFor(\'instructions\')} errorId="error-instructions" hint="'
)

// R12b: instructions textarea
replaceOnce(
  '<textarea className="input textarea" rows={3} value={form.instructions} onChange={(event) => setForm({ ...form, instructions: event.target.value })} placeholder="Anything else we should know?" /></textarea>',
  '<textarea className="input textarea" rows={3} ref={(element) => { fieldRefs.current.instructions = element as HTMLElement }} aria-invalid={Boolean(errorFor(\'instructions\'))} aria-describedby={errorFor(\'instructions\') ? \'error-instructions\' : undefined} value={form.instructions} onChange={(event) => { clearFieldError(\'instructions\'); setForm({ ...form, instructions: event.target.value }) }} onBlur={() => markTouched(\'instructions\')} placeholder="Anything else we should know?" /></textarea>'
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
console.log('patch-2b applied OK')
