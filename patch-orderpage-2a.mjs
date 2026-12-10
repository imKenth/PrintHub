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

// R7a: email field error attribute
replaceOnce(
  `<Field label="Email address" hint="`,
  `<Field label="Email address" error={errorFor(\'email\')} errorId="error-email" hint="`
)

// R7b: email input
replaceOnce(
  `<input className="input" type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" />`,
  `<input className="input" type="email" autoComplete="email" ref={(element) => { fieldRefs.current.email = element as HTMLElement }} aria-invalid={Boolean(errorFor(\'email\'))} aria-describedby={errorFor(\'email\') ? \'error-email\' : undefined} value={form.email} onChange={(event) => { clearFieldError(\'email\'); setForm({ ...form, email: event.target.value }) }} onBlur={() => markTouched(\'email\')} placeholder="you@example.com" />`
)

// R8: service select
replaceOnce(
  `<Field label="Print service" required><select className="input" value={form.service} onChange={(event) => { const service = event.target.value as PrintService; setForm((previous) => ({ ...previous, service, quantity: service === \'Documents\' ? 1 : 10 })); setUploadedFile(null); setAutomaticPageCount(false); setFormError(\'\') }}>{SERVICES.map((service) => <option value={service} key={service}>{service}</option>)}</select></Field>`,
  `<Field label="Print service" required error={errorFor(\'service\')} errorId="error-service"><select className="input" ref={(element) => { fieldRefs.current.service = element as HTMLElement }} aria-invalid={Boolean(errorFor(\'service\'))} aria-describedby={errorFor(\'service\') ? \'error-service\' : undefined} value={form.service} onChange={(event) => { clearFieldError(\'service\'); const service = event.target.value as PrintService; setForm((previous) => ({ ...previous, service, quantity: service === \'Documents\' ? 1 : 10 })); setUploadedFile(null); setAutomaticPageCount(false); setFormError(\'\') }} onBlur={() => markTouched(\'service\')} >{SERVICES.map((service) => <option value={service} key={service}>{service}</option>)}</select></Field>`
)

// R9: paper size select
replaceOnce(
  `<Field label="Paper size" required><select className="input" value={form.paperSize} onChange={(event) => setForm({ ...form, paperSize: event.target.value })}>{PAPER_SIZES.map((size) => <option key={size}>{size}</option>)}</select></Field>`,
  `<Field label="Paper size" required error={errorFor(\'paperSize\')} errorId="error-paperSize"><select className="input" ref={(element) => { fieldRefs.current.paperSize = element as HTMLElement }} aria-invalid={Boolean(errorFor(\'paperSize\'))} aria-describedby={errorFor(\'paperSize\') ? \'error-paperSize\' : undefined} value={form.paperSize} onChange={(event) => { clearFieldError(\'paperSize\'); setForm({ ...form, paperSize: event.target.value }) }} onBlur={() => markTouched(\'paperSize\')} >{PAPER_SIZES.map((size) => <option key={size}>{size}</option>)}</select></Field>`
)

writeFileSync(path, content, 'utf8')
console.log('patch-2a applied OK')
