const fs = require('fs');
let content = fs.readFileSync('src/schema.ts', 'utf8');

content = content.replace(/z\.record\(z\.enum\(\["small", "large"\]\)\)/g, 'z.record(z.string(), z.enum(["small", "large"]))');

fs.writeFileSync('src/schema.ts', content);
