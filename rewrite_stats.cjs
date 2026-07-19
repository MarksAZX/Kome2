const fs = require('fs');

let content = fs.readFileSync('src/components/tabs/StatsTab.tsx', 'utf-8');

// First, let's remove ALL `    </div>` that are right before `  );` to start fresh, 
// and also any rogue ones between functions.
// Actually, it's easier to use a regex to match each Widget component and replace its body with the correct closing tags.

// 1. WidgetSummary
content = content.replace(/(const WidgetSummary = \(\) => \([\s\S]*?)(?=\n\s*\);\n\s*const WidgetAchievements)/, (match) => {
    // ensure it ends with two </div>s
    let body = match.replace(/\s*<\/div>\s*<\/div>\s*$/, '');
    return body + '\n        </div>\n      </div>';
});

// 2. WidgetAchievements
content = content.replace(/(const WidgetAchievements = \(\) => \([\s\S]*?)(?=\n\s*\);\n\s*const WidgetActivity)/, (match) => {
    let body = match.replace(/\n\s*<\/div>\n\s*<div/, '\n      <div'); // remove rogue </div>
    return body.replace(/\s*<\/div>\s*<\/div>\s*$/, '') + '\n        </div>\n      </div>';
});

// 3. WidgetActivity
content = content.replace(/(const WidgetActivity = \(\) => \([\s\S]*?)(?=\n\s*\);\n\s*const getWorkoutChartData)/, (match) => {
    let body = match.replace(/\n\s*<\/div>\n\s*<div/, '\n      <div'); // remove rogue </div>
    return body.replace(/\s*<\/div>\s*<\/div>\s*$/, '') + '\n        </div>\n      </div>';
});

// 4. WidgetWorkoutStats
// This one is a `=> { ... return (...) }`
// The return closes at 468: `  );\n  };`
// Let's just fix the render method.
content = content.replace(/(return \(\n\s*<div className="bg-m3-surface-container[\s\S]*?)(?=\n\s*\);\n\s*\};)/, (match) => {
    return match.replace(/\s*<\/div>\s*<\/div>\s*$/, '') + '\n        </div>\n      </div>';
});

// 5. WidgetHistory
// Also a `=> { ... return (...) }`
// wait, `WidgetHistory = () => (` ... no, wait, what is WidgetHistory?
// Let's see: `const WidgetHistory = () => (` 
content = content.replace(/(const WidgetHistory = \(\) => \([\s\S]*?)(?=\n\s*\);\n\s*const WidgetProfile)/, (match) => {
    let body = match.replace(/\n\s*<\/div>\n\s*<div/, '\n      <div');
    return body.replace(/\s*<\/div>\s*<\/div>\s*$/, '') + '\n        </div>\n      </div>';
});

// 6. WidgetProfile
content = content.replace(/(const WidgetProfile = \(\) => \([\s\S]*?)(?=\n\s*\);\n\s*return \()/, (match) => {
    let body = match.replace(/\n\s*<\/div>\n\s*<div/, '\n      <div');
    return body.replace(/\s*<\/div>\s*$/, '') + '\n      </div>';
});

// 7. StatsTab root
content = content.replace(/(return \(\n\s*<div className="p-5 space-y-5 pb-12 min-h-full"[\s\S]*?)(?=\n\s*\);\n\})/, (match) => {
    return match.replace(/\s*<\/div>\s*$/, '') + '\n    </div>';
});

// Remove rogue </div> inside map functions for custom tooltips
content = content.replace(/<\/div>\s*\n\s*\);\n\s*}\n\s*return null;/g, '\n                      </div>\n                    );\n                  }\n                  return null;');


fs.writeFileSync('src/components/tabs/StatsTab.tsx', content);
