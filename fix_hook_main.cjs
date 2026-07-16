const fs = require('fs');
let content = fs.readFileSync('src/components/MainApp.tsx', 'utf8');

const loaderHtmlOld = `{useAppStore(s => s.isLoadingAPI || s.isLoadingDB) && (`;
const loaderHtmlNew = `{isLoadingAny && (`;

content = content.replace(loaderHtmlOld, loaderHtmlNew);
content = content.replace("const { activeTab, setActiveTab } = useAppStore();", "const { activeTab, setActiveTab } = useAppStore();\n  const isLoadingAny = useAppStore(s => s.isLoadingAPI || s.isLoadingDB);");

fs.writeFileSync('src/components/MainApp.tsx', content);
console.log("Fixed hook rules in MainApp.tsx");
