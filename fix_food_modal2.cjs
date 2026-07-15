const fs = require('fs');
let content = fs.readFileSync('src/components/tabs/AddFoodModal.tsx', 'utf8');

content = content.replace(/, unitName: 'KCAL'/g, '');
content = content.replace(/, unitName: 'G'/g, '');

fs.writeFileSync('src/components/tabs/AddFoodModal.tsx', content);
console.log("Fixed unitName in AddFoodModal");
