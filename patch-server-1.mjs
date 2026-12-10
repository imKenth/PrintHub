import { readFileSync, writeFileSync } from 'node:fs'

const path = 'server/index.mjs'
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

// R1: backend customer name format validation
replaceOnce(
  `        if (customerName.length < 2) throw new HttpError(400, 'Enter a valid customer name.')`,
  `        if (customerName.length < 2) throw new HttpError(400, 'Enter a valid customer name.')\n        if (!/^[A-Za-z\u00C0-\u00ff\u00f1\u00d1\s.'-]{2,}$/.test(customerName)) throw new HttpError(400, 'Enter a valid customer name.')`
)

// R2: reject zero or negative order totals
replaceOnce(
  `        const total = Math.round(unitPrice * quantity * 100) / 100`,
  `        const total = Math.round(unitPrice * quantity * 100) / 100\n        if (!Number.isFinite(total) || total <= 0) throw new HttpError(400, 'Order total must be greater than zero.')`
)

writeFileSync(path, content, 'utf8')
console.log('patch-server-1 applied OK')
