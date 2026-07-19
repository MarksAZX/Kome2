const fs = require('fs');
let code = fs.readFileSync('src/components/tabs/StatsTab.tsx', 'utf-8');

// First, replace ALL occurrences of "</div>" followed by ");" (ignoring whitespace) with ");"
code = code.replace(/<\/div>\s*\n\s*\);/g, '\n  );');
code = code.replace(/<\/div>\s*\n\s*\);/g, '\n  );'); // twice just in case of double </div>
code = code.replace(/<\/div>\s*\n\s*\);/g, '\n  );');

fs.writeFileSync('src/components/tabs/StatsTab.tsx', code);
