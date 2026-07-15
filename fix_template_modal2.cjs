const fs = require('fs');
let content = fs.readFileSync('src/components/tabs/AddWorkoutTemplateModal.tsx', 'utf8');

content = content.replace(
  "exercises: data.exercises",
  "exercises: data.exercises,\n      timestamp: Date.now()"
);

fs.writeFileSync('src/components/tabs/AddWorkoutTemplateModal.tsx', content);
console.log("Fixed missing timestamp in AddWorkoutTemplateModal");
