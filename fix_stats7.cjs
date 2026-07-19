const fs = require('fs');

let lines = fs.readFileSync('src/components/tabs/StatsTab.tsx', 'utf-8').split('\n');

const missingDivLines = [213, 265, 306, 462, 517, 524, 553, 654];
// Sort descending so insertions don't affect previous indices
missingDivLines.sort((a,b) => b - a).forEach(num => {
  lines.splice(num - 1, 0, '    </div>');
});

fs.writeFileSync('src/components/tabs/StatsTab.tsx', lines.join('\n'));
