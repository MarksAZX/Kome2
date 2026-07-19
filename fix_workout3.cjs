const fs = require('fs');
let code = fs.readFileSync('src/components/tabs/WorkoutTab.tsx', 'utf-8');

code = code.replace(/      <AnimatePresence>\s*\{isAddingTemplate && \(\s*<AddWorkoutTemplateModal isOpen=\{isAddingTemplate\} profileId=\{profile\.id!\}\s*onClose=\{\(\) => setIsAddingTemplate\(false\)\}\s*\/>\s*\)\}\s*<ConfirmDialog/, `      <AnimatePresence>
        {isAddingTemplate && (
          <AddWorkoutTemplateModal isOpen={isAddingTemplate} profileId={profile.id!}
              onClose={() => setIsAddingTemplate(false)} 
          />
        )}
      </AnimatePresence>
      <ConfirmDialog`);

fs.writeFileSync('src/components/tabs/WorkoutTab.tsx', code);
