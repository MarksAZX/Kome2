const fs = require('fs');

let content = fs.readFileSync('src/components/tabs/SettingsTab.tsx', 'utf8');

// Remove the ModFoco button block
const btnStart = content.indexOf('<motion.button');
const btnEnd = content.indexOf('</motion.button>') + '</motion.button>'.length;
if(btnStart !== -1 && content.substring(btnStart, btnEnd).includes('Modo Foco')) {
    content = content.substring(0, btnStart) + content.substring(btnEnd);
}

// Remove Focus state and input
content = content.replace(/const \[goalFocusMinutes, setGoalFocusMinutes\].*?\n/g, '');
content = content.replace(/goalFocusMinutes: goalFocusMinutes \? Number\(goalFocusMinutes\) : undefined,\n/g, '');
content = content.replace(/<div[^>]*>\s*<label[^>]*>Foco \(min\).*?<\/label>\s*<input.*?goalFocusMinutes.*?<\/div>/gs, '');

fs.writeFileSync('src/components/tabs/SettingsTab.tsx', content);
console.log("Patched SettingsTab");
