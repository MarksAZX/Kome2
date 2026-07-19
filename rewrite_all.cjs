const fs = require('fs');

let lines = fs.readFileSync('src/components/tabs/StatsTab.tsx', 'utf-8').split('\n');

// We know the functions: WidgetSummary, WidgetAchievements, WidgetActivity, WidgetWorkoutStats, WidgetHistory, WidgetProfile, WidgetMeasurements.
// We will go through the lines and maintain a stack of JSX tags to find where closing tags are missing!
// Actually, doing a full parse is hard.

// Let's just fix the missing </div>s at the end of each component block.
const fixes = [
  { after: 'todayFat}g</span>', offset: 3, insert: '        </div>\n      </div>' },
  { after: 'mb-1"} />', offset: 42, insert: '        </div>\n      </div>' }, // wait, where is WidgetAchievements end?
];

