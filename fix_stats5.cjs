const fs = require('fs');
const lines = fs.readFileSync('src/components/tabs/StatsTab.tsx', 'utf-8').split('\n');

const lineNumbersToFix = [214, 267, 309, 354, 466, 522, 530, 560];

lineNumbersToFix.sort((a,b) => b - a).forEach(num => {
  const idx = num - 1; // around this index we should find `  );`
  // find the closest `  );` below or above this line
  let targetIdx = idx;
  for (let i = idx; i <= idx + 2; i++) {
    if (lines[i] && lines[i].trim() === ');') {
      targetIdx = i;
      break;
    }
  }
  for (let i = idx; i >= idx - 2; i--) {
    if (lines[i] && lines[i].trim() === ');') {
      targetIdx = i;
      break;
    }
  }
  
  if (lines[targetIdx].trim() === ');') {
    lines.splice(targetIdx, 0, '    </div>');
  } else {
    console.log("Could not find ');' around line " + num);
  }
});

fs.writeFileSync('src/components/tabs/StatsTab.tsx', lines.join('\n'));
