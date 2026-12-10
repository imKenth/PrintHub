import fs from 'node:fs'
const c = fs.readFileSync('server/index.mjs', 'utf8')
const i = c.indexOf('customerName.length < 2')
const seg = c.slice(i, i + 220)
console.log('SEGMENT:\n' + seg)
// Extract the regex between the two slashes after .test(
const m = seg.match(/\/[^/]+\/[a-z]*/)
console.log('REGEX MATCH:', m ? m[0] : 'none')
const re = new RegExp(m ? m[0].slice(1, -2) : '.*', m ? m[0].slice(-1) : '')
console.log('Test Customer:', re.test('Test Customer'))
console.log('Juan Dela Cruz:', re.test('Juan Dela Cruz'))
console.log('A:', re.test('A'))
