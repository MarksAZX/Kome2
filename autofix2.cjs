const { execSync } = require('child_process');
const fs = require('fs');

let iterations = 0;
while (iterations < 10) {
  try {
    execSync('npx tsc --noEmit', { stdio: 'pipe' });
    console.log("Success!");
    break;
  } catch (err) {
    const output = err.stdout.toString() + err.stderr.toString();
    const lines = output.split('\n');
    let fixed = false;
    let fileContent = fs.readFileSync('src/components/tabs/StatsTab.tsx', 'utf-8').split('\n');
    
    // Find the first error line
    for (const line of lines) {
      const match = line.match(/StatsTab\.tsx\((\d+),\d+\): error TS1381/);
      if (match) {
        const lineNum = parseInt(match[1]);
        fileContent.splice(lineNum - 1, 0, '    </div>');
        fs.writeFileSync('src/components/tabs/StatsTab.tsx', fileContent.join('\n'));
        console.log(`Inserted </div> before line ${lineNum}`);
        fixed = true;
        break;
      }
      
      const match4 = line.match(/StatsTab\.tsx\((\d+),\d+\): error TS2657/);
      if (match4) {
         const lineNum = parseInt(match4[1]);
         if (fileContent[lineNum - 1].includes('return (')) {
            fileContent.splice(lineNum - 1, 0, '    </div>');
            fs.writeFileSync('src/components/tabs/StatsTab.tsx', fileContent.join('\n'));
            console.log(`Inserted </div> before line ${lineNum} for TS2657`);
            fixed = true;
            break;
         }
      }
    }
    
    if (!fixed) {
      console.log("Could not parse errors automatically.");
      console.log(output);
      break;
    }
  }
  iterations++;
}
