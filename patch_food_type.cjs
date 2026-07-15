const fs = require('fs');
let content = fs.readFileSync('src/lib/foods.ts', 'utf8');

content = content.replace(
  '    nutrientName: string;\n    value: number;\n  }[];',
  '    nutrientName: string;\n    value: number;\n    unitName?: string;\n  }[];'
);

fs.writeFileSync('src/lib/foods.ts', content);
console.log("Patched USDAFood type in foods.ts");
