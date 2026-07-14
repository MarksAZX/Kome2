const fs = require('fs');
let code = fs.readFileSync('src/components/tabs/AddWorkoutTemplateModal.tsx', 'utf-8');

if (!code.includes('EXERCISE_CATEGORIES')) {
    code = code.replace("import { db } from '../../db';", "import { db } from '../../db';\nimport { EXERCISE_CATEGORIES } from '../../lib/exercises';");
}

code = code.replace(/<input type="text" placeholder="Nome do Exercício" value=\{ex.name\} onChange=\{e => handleUpdateExercise\(index, 'name', e.target.value\)\} className="w-full bg-m3-surface-container-highest px-3 py-2 rounded-xl outline-none font-bold text-sm text-m3-on-surface" \/>/,
`<input type="text" list="exercise-suggestions-modal" placeholder="Nome do Exercício" value={ex.name} onChange={e => handleUpdateExercise(index, 'name', e.target.value)} className="w-full bg-m3-surface-container-highest px-3 py-2 rounded-xl outline-none font-bold text-sm text-m3-on-surface" />
                    <datalist id="exercise-suggestions-modal">
                      {EXERCISE_CATEGORIES.flatMap(c => c.exercises).map(exName => (
                        <option key={exName} value={exName} />
                      ))}
                    </datalist>`);

fs.writeFileSync('src/components/tabs/AddWorkoutTemplateModal.tsx', code);
