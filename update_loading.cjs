const fs = require('fs');
let content = fs.readFileSync('src/components/tabs/AddFoodModal.tsx', 'utf8');

content = content.replace(/setIsLoading\(true\);/g, 'setIsLoading(true); setIsLoadingAPI(true);');
content = content.replace(/setIsLoading\(false\);/g, 'setIsLoading(false); setIsLoadingAPI(false);');

fs.writeFileSync('src/components/tabs/AddFoodModal.tsx', content);
console.log("Updated loading in AddFoodModal.tsx");
