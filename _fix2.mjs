import fs from 'node:fs'

const bs = String.fromCharCode(92) // backslash, avoids escaping issues
const goodRe = '/' + '^[' + bs + 'p{L}' + bs + 's.' + bs + "'" + bs + '-]+$' + '/' + 'u'
console.log('Frontend regex will be:', goodRe)

// 1) Fix validation.ts validCustomerName regex
{
  const path = 'src/utils/validation.ts'
  let c = fs.readFileSync(path, 'utf8')
  const before = c
  const start = c.indexOf('return /^[A-Za-z')
  const end = c.indexOf(']+$/.test(trimmed)', start)
  const end2 = end + ']+$/.test(trimmed)'.length
  if (start === -1 || end === -1) throw new Error('validation.ts anchors not found')
  c = c.slice(0, start) + 'return ' + goodRe + '.test(trimmed)' + c.slice(end2)
  fs.writeFileSync(path, c)
  console.log('validation.ts fixed:', c.slice(start, start + 40))
}

// 2) Fix server/index.mjs customer name regex
{
  const path = 'server/index.mjs'
  let c = fs.readFileSync(path, 'utf8')
  const before = c
  const s2 = c.indexOf('!/^[A-Za-z')
  const e2 = c.indexOf(']{2,}$/', s2)
  const e2end = e2 + ']{2,}$/'.length
  if (s2 === -1 || e2 === -1) throw new Error('server name regex anchors not found')
  const serverRe = '!/^[' + bs + 'p{L}' + bs + 's.' + bs + "'" + bs + '-]{2,}$' + bs + '/u'
  c = c.slice(0, s2) + serverRe + c.slice(e2end)
  fs.writeFileSync(path, c)
  console.log('server name regex fixed:', serverRe)
}
