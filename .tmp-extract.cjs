const fs = require('fs')
const html = fs.readFileSync(process.env.TEMP + '\\monaie.html', 'utf8')
const hrefs = [...html.matchAll(/href='([^']+\.css[^']*)'/g)].map((m) => m[1])
console.log([...new Set(hrefs)].join('\n'))
