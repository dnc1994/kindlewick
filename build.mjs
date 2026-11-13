import fs from 'fs';
const d = new URL('.', import.meta.url).pathname;
const font = fs.readFileSync(d + 'assets/jersey-15.woff2').toString('base64');
const js = fs.readdirSync(d + 'src').filter(f => f.endsWith('.js')).sort().map(f => `// ---- ${f}\n` + fs.readFileSync(d + 'src/' + f, 'utf8')).join('\n');
let html = fs.readFileSync(d + 'src/index.html', 'utf8');
html = html.replace('/*FONT*/', font).replace('/*JS*/', () => js);
fs.writeFileSync(d + 'dist/index.html', html);
console.log('built', (html.length / 1024).toFixed(0) + 'KB');
