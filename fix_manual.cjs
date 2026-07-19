const fs = require('fs');
let lines = fs.readFileSync('src/components/tabs/StatsTab.tsx', 'utf-8').split('\n');

// The file is messed up because `  );` lines were preceded by missing `</div>` or we removed `</div>` incorrectly.
// Let's print out the lines around the errors.
const errors = [
  161, 162, 212, 264, 301, 306, 313, 322, 338, 345, 358, 362, 366, 436, 457, 467, 498, 520, 528, 533, 613, 623, 633, 636, 642, 648, 654, 746
];
let out = '';
for (let num of errors) {
  out += `\n--- Error around line ${num} ---\n`;
  for (let i = num - 3; i <= num + 3; i++) {
    if (lines[i]) out += `${i+1}: ${lines[i]}\n`;
  }
}
fs.writeFileSync('errors_context.txt', out);
