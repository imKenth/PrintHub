import fs from 'node:fs'

// Fix frontend validation.ts name regex
{
  const path = 'src/utils/validation.ts'
  let c = fs.readFileSync(path, 'utf8')
  const before = c
  c = c.replace(/return \/\[\^A-Za-z[^\]]*\]\+\$\//, "return /^[\\p{L}\\s.'\\-]+$/u")
  if (c === before) throw new Error('validation.ts regex not replaced')
  fs.writeFileSync(path, c)
  console.log('validation.ts name regex fixed')
}

// Fix server/index.mjs name regex (broken by earlier \s escape loss)
{
  const path = 'server/index.mjs'
  let c = fs.readFileSync(path, 'utf8')
  const before = c
  c = c.replace(/!\/\[\^A-Za-z[^\]]*\]\{\d,\}\$\//, "!/^[\\p{L}\\s.'\\-]{2,}$/u")
  if (c === before) throw new Error('server name regex not replaced')
  fs.writeFileSync(path, c)
  console.log('server/index.mjs name regex fixed')
}
