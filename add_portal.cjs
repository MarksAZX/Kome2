const fs = require('fs');
let content = fs.readFileSync('index.html', 'utf8');

content = content.replace(
  '<div id="root">',
  '<div id="portal-root"></div>\n    <div id="root">'
);

fs.writeFileSync('index.html', content);
console.log("Added portal-root to index.html");
