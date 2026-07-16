const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  '        <div id="portal-root" className="absolute inset-0 pointer-events-none z-[100] [&>*]:pointer-events-auto"></div>',
  '        <ToastProvider />'
);

content = content.replace(
  "import { MainApp } from './components/MainApp';",
  "import { MainApp } from './components/MainApp';\nimport { ToastProvider } from './components/ui/ToastProvider';"
);

fs.writeFileSync('src/App.tsx', content);
console.log("Patched App.tsx for ToastProvider");
