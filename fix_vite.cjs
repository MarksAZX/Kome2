const fs = require('fs');
let content = fs.readFileSync('vite.config.ts', 'utf8');

content = content.replace(/workbox: \{\n        maximumFileSizeToCacheInBytes: 4000000\n      \},/, '');
content = content.replace(/workbox: \{/, 'workbox: {\n        maximumFileSizeToCacheInBytes: 4194304,');

fs.writeFileSync('vite.config.ts', content);
console.log("Fixed vite.config.ts");
