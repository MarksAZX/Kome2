const fs = require('fs');
const lines = fs.readFileSync('src/components/tabs/StatsTab.tsx', 'utf-8').split('\n');

const lineNumbersToFix = [215, 268, 310, 355, 467, 523, 531, 561];

// we need to insert `    </div>` before the line that has `  );`
// Actually, let's just insert it before those line indices (0-indexed).
for (let num of lineNumbersToFix.sort((a, b) => b - a)) {
  const index = num - 1; // 0-indexed
  if (lines[index].trim() === ');') {
    lines.splice(index, 0, '    </div>');
  } else {
    console.log("Line " + num + " is not ');': " + lines[index]);
  }
}

fs.writeFileSync('src/components/tabs/StatsTab.tsx', lines.join('\n'));
