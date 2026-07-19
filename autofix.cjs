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
        // Usually missing a </div> above the closing `);`
        // Let's insert `    </div>` right before the lineNum
        fileContent.splice(lineNum - 1, 0, '    </div>');
        fs.writeFileSync('src/components/tabs/StatsTab.tsx', fileContent.join('\n'));
        console.log(`Inserted </div> before line ${lineNum}`);
        fixed = true;
        break;
      }
      
      const match2 = line.match(/StatsTab\.tsx\((\d+),\d+\): error TS1005: '\)' expected/);
      if (match2) {
        const lineNum = parseInt(match2[1]);
        // maybe there's a rogue </div> inside a JS expression, let's delete it if it is `    </div>`
        if (fileContent[lineNum - 2].includes('</div>')) {
          fileContent.splice(lineNum - 2, 1);
          fs.writeFileSync('src/components/tabs/StatsTab.tsx', fileContent.join('\n'));
          console.log(`Removed </div> at line ${lineNum - 1}`);
          fixed = true;
          break;
        }
      }
      const match3 = line.match(/StatsTab\.tsx\((\d+),\d+\): error TS1109: Expression expected/);
      if (match3) {
        const lineNum = parseInt(match3[1]);
        // check if previous line is `</div>` inside a JS expression
        if (fileContent[lineNum - 2].includes('</div>')) {
          fileContent.splice(lineNum - 2, 1);
          fs.writeFileSync('src/components/tabs/StatsTab.tsx', fileContent.join('\n'));
          console.log(`Removed </div> at line ${lineNum - 1} due to expression expected`);
          fixed = true;
          break;
        }
      }
      
      const match4 = line.match(/StatsTab\.tsx\((\d+),\d+\): error TS2657: JSX expressions must have one parent element/);
      if (match4) {
         const lineNum = parseInt(match4[1]);
         // usually a missing </div> above?
         if (fileContent[lineNum - 1].includes('return (')) {
            // we probably need a </div> above the return
            fileContent.splice(lineNum - 1, 0, '    </div>');
            fs.writeFileSync('src/components/tabs/StatsTab.tsx', fileContent.join('\n'));
            console.log(`Inserted </div> before line ${lineNum} for parent element`);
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
