const fs = require('fs');
let content = fs.readFileSync('src/store.ts', 'utf8');

content = content.replace(
  "setActiveTab: (tab: 'home' | 'food' | 'stats' | 'settings' | 'workout') => void;",
  "setActiveTab: (tab: 'home' | 'food' | 'stats' | 'settings' | 'workout') => void;\n  isLoadingAPI: boolean;\n  setIsLoadingAPI: (val: boolean) => void;\n  isLoadingDB: boolean;\n  setIsLoadingDB: (val: boolean) => void;"
);

content = content.replace(
  "setActiveTab: (tab) => set({ activeTab: tab }),",
  "setActiveTab: (tab) => set({ activeTab: tab }),\n      isLoadingAPI: false,\n      setIsLoadingAPI: (val) => set({ isLoadingAPI: val }),\n      isLoadingDB: false,\n      setIsLoadingDB: (val) => set({ isLoadingDB: val }),"
);

fs.writeFileSync('src/store.ts', content);
console.log("Patched store with loading states");
