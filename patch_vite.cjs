const fs = require('fs');
let content = fs.readFileSync('vite.config.ts', 'utf8');

const oldPwa = 'VitePWA({';
const newPwa = 'VitePWA({\n      workbox: {\n        maximumFileSizeToCacheInBytes: 4000000\n      },';

content = content.replace(oldPwa, newPwa);
fs.writeFileSync('vite.config.ts', content);
console.log("Patched vite.config.ts");
