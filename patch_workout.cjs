const fs = require('fs');
let code = fs.readFileSync('src/components/tabs/WorkoutTab.tsx', 'utf-8');

const restoreLogic = `
  const handleRestorePredefined = async () => {
    if (!profile.id) return;
    for (const p of PREDEFINED_WORKOUTS) {
      const exists = customTemplates?.find(t => t.name === p.name);
      if (!exists) {
        await db.workoutTemplates.add({
          ...p,
          profileId: profile.id,
          timestamp: Date.now()
        });
      }
    }
  };
`;

// Insert the handler
code = code.replace(/const handleCopyWorkout = /g, restoreLogic + '\n  const handleCopyWorkout = ');

// Insert the button
const buttonCode = `          <button onClick={() => setIsAddingTemplate(true)} className="p-1.5 bg-m3-primary/10 text-m3-primary rounded-full hover:bg-m3-primary/20">
            <Plus size={16} weight="bold" />
          </button>
        </div>
        <div className="flex gap-2 mb-2 px-1">
          <button onClick={handleRestorePredefined} className="px-3 py-1.5 bg-m3-surface-container-highest text-m3-on-surface-variant font-bold text-xs rounded-full hover:bg-m3-primary/10 hover:text-m3-primary transition-colors">
            Restaurar Treinos Padrão
          </button>
        </div>`;

code = code.replace(/          <button onClick=\{\(\) => setIsAddingTemplate\(true\)\}[\s\S]*?<\/div>/m, buttonCode);

fs.writeFileSync('src/components/tabs/WorkoutTab.tsx', code);
